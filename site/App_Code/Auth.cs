using System;
using System.Data.SqlClient;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web;

/// <summary>The logged-in user of a request.</summary>
public class User
{
    public int Id;
    public string Username;   // null until the (migrated) owner has chosen one
    public bool IsOwner;
    public int SessionId;
}

/// <summary>
/// Accounts (PLAN section 15): a random token in a long-lived cookie identifies a session; only its SHA-256 hash
/// is stored. PINs are stored as salted PBKDF2 hashes.
/// </summary>
public static class Auth
{
    public static string Sha256Hex(string s)
    {
        using (SHA256 sha = SHA256.Create())
        {
            byte[] h = sha.ComputeHash(Encoding.UTF8.GetBytes(s));
            StringBuilder sb = new StringBuilder(64);
            foreach (byte b in h) sb.Append(b.ToString("x2", CultureInfo.InvariantCulture));
            return sb.ToString();
        }
    }

    public static string NewToken()
    {
        byte[] bytes = new byte[32];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider()) rng.GetBytes(bytes);
        StringBuilder sb = new StringBuilder(64);
        foreach (byte b in bytes) sb.Append(b.ToString("x2", CultureInfo.InvariantCulture));
        return sb.ToString();
    }

    /// <summary>Compares two strings in time that does not depend on where they differ.</summary>
    public static bool SameString(string a, string b)
    {
        if (a == null || b == null) return false;
        byte[] x = Encoding.UTF8.GetBytes(a), y = Encoding.UTF8.GetBytes(b);
        int diff = x.Length ^ y.Length;
        for (int i = 0; i < Math.Max(x.Length, y.Length); i++)
        {
            byte bx = i < x.Length ? x[i] : (byte)0;
            byte by = i < y.Length ? y[i] : (byte)0;
            diff |= bx ^ by;
        }
        return diff == 0;
    }

    // ---- PIN -------------------------------------------------------------------------------

    const int PinIterations = 100000;

    public static bool ValidPin(string pin) { return pin != null && Regex.IsMatch(pin, "^[0-9]{4}$"); }

    public static string HashPin(string pin)
    {
        byte[] salt = new byte[16];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider()) rng.GetBytes(salt);
        using (Rfc2898DeriveBytes kdf = new Rfc2898DeriveBytes(pin, salt, PinIterations))
            return string.Format(CultureInfo.InvariantCulture, "pbkdf2${0}${1}${2}", PinIterations, Convert.ToBase64String(salt), Convert.ToBase64String(kdf.GetBytes(32)));
    }

    public static bool VerifyPin(string pin, string stored)
    {
        if (pin == null || string.IsNullOrEmpty(stored)) return false;
        string[] p = stored.Split('$');
        if (p.Length != 4 || p[0] != "pbkdf2") return false;
        int iter;
        if (!int.TryParse(p[1], NumberStyles.Integer, CultureInfo.InvariantCulture, out iter)) return false;
        byte[] salt = Convert.FromBase64String(p[2]);
        byte[] want = Convert.FromBase64String(p[3]);
        using (Rfc2898DeriveBytes kdf = new Rfc2898DeriveBytes(pin, salt, iter))
        {
            byte[] got = kdf.GetBytes(want.Length);
            int diff = 0;
            for (int i = 0; i < want.Length; i++) diff |= got[i] ^ want[i];
            return diff == 0;
        }
    }

    /// <summary>Minutes a username is locked after this many wrong PINs in a row (0 = not locked).</summary>
    public static int LockMinutes(int failedCount)
    {
        if (failedCount < 5 || failedCount % 5 != 0) return 0;
        if (failedCount == 5) return 15;
        if (failedCount == 10) return 60;
        return 24 * 60;
    }

    // ---- Username --------------------------------------------------------------------------

    /// <summary>3-24 characters: letters (any language), digits, dot, underscore, hyphen.</summary>
    public static bool ValidUsername(string u)
    {
        return u != null && Regex.IsMatch(u, @"^[\p{L}\p{N}._-]{3,24}$");
    }

    // ---- Cookie and sessions ---------------------------------------------------------------

    /// <summary>
    /// Writes the session cookie by hand so SameSite works on every .NET 4.x patch level.
    /// Lax (not Strict) so opening the site from a link in another app still sends it;
    /// writes are protected separately (POST + JSON + X-Gym header).
    /// </summary>
    public static void SetCookie(HttpContext ctx, string token)
    {
        string expires = DateTime.UtcNow.AddDays(Settings.CookieDays).ToString("R", CultureInfo.InvariantCulture);
        ctx.Response.AppendHeader("Set-Cookie", string.Format(
            "{0}={1}; Expires={2}; Path=/; Secure; HttpOnly; SameSite=Lax", Settings.CookieName, token, expires));
    }

    public static void ClearCookie(HttpContext ctx)
    {
        ctx.Response.AppendHeader("Set-Cookie", string.Format(
            "{0}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; Secure; HttpOnly; SameSite=Lax", Settings.CookieName));
    }

    public static string TokenFromRequest(HttpContext ctx)
    {
        HttpCookie c = ctx.Request.Cookies[Settings.CookieName];
        if (c == null || string.IsNullOrEmpty(c.Value) || c.Value.Length != 64) return null;
        return c.Value;
    }

    /// <summary>The logged-in user, or null. With renew=true the cookie's expiry is pushed forward.</summary>
    public static User Current(HttpContext ctx, SqlConnection c, bool renew)
    {
        string token = TokenFromRequest(ctx);
        if (token == null) return null;
        var rows = Db.Rows(c, null, @"SELECT s.id AS sid, s.last_seen_at, u.id, u.username, u.is_owner
            FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = @h", Db.P("@h", Sha256Hex(token)));
        if (rows.Count == 0) return null;
        var r = rows[0];
        User user = new User();
        user.Id = Convert.ToInt32(r["id"]);
        user.Username = r["username"] as string;
        user.IsOwner = Convert.ToBoolean(r["is_owner"]);
        user.SessionId = Convert.ToInt32(r["sid"]);
        DateTime now = DateTime.UtcNow;
        if (r["last_seen_at"] == null || (DateTime)r["last_seen_at"] < now.AddMinutes(-5))
            Db.Exec(c, null, "UPDATE sessions SET last_seen_at = @now WHERE id = @id", Db.P("@now", now), Db.P("@id", user.SessionId));
        if (renew) SetCookie(ctx, token);
        return user;
    }

    /// <summary>Creates a session for the user and sets the cookie.</summary>
    public static void StartSession(HttpContext ctx, SqlConnection c, SqlTransaction t, int userId)
    {
        string token = NewToken();
        DateTime now = DateTime.UtcNow;
        Db.Exec(c, t, "INSERT INTO sessions (user_id, token_hash, label, created_at, last_seen_at) VALUES (@u, @h, @l, @now, @now)",
            Db.P("@u", userId), Db.P("@h", Sha256Hex(token)), Db.P("@l", DeviceLabel(ctx.Request.UserAgent)), Db.P("@now", now));
        SetCookie(ctx, token);
    }

    /// <summary>A short human name for a browser, e.g. "iPhone - Safari" (with a middle dot).</summary>
    public static string DeviceLabel(string ua)
    {
        ua = ua ?? "";
        string device = ua.Contains("iPhone") ? "iPhone" : ua.Contains("iPad") ? "iPad" : ua.Contains("Android") ? "Android"
            : ua.Contains("Macintosh") ? "Mac" : ua.Contains("Windows") ? "Windows" : ua.Contains("Linux") ? "Linux" : "Browser";
        string browser = ua.Contains("Edg/") ? "Edge" : ua.Contains("OPR/") ? "Opera" : ua.Contains("Firefox/") || ua.Contains("FxiOS") ? "Firefox"
            : ua.Contains("CriOS") || ua.Contains("Chrome/") ? "Chrome" : ua.Contains("Safari/") ? "Safari" : "";
        return browser.Length > 0 ? device + " \u00B7 " + browser : device;
    }
}
