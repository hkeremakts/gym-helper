using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Web;

/// <summary>Account routes (PLAN section 15): login, invites, device links, sessions, owner tools.</summary>
public static partial class Api
{
    const string WrongLogin = "Username or PIN is wrong.";

    static Dictionary<string, object> UserDict(int id, string username, bool isOwner)
    {
        var d = D();
        d["id"] = id;
        d["username"] = username;
        d["isOwner"] = isOwner;
        d["needsSetup"] = username == null;
        return d;
    }

    static string CleanUsername(string u)
    {
        u = (u ?? "").Trim();
        if (!Auth.ValidUsername(u)) throw new ApiException("A username has 3\u201324 characters: letters, digits, dot, underscore or hyphen.");
        return u;
    }

    static string CheckedPin(Dictionary<string, object> b)
    {
        string pin = Http.Str(b, "pin", 10);
        if (!Auth.ValidPin(pin)) throw new ApiException("The PIN must be exactly 4 digits.");
        return pin;
    }

    /// <summary>A valid, unused, unexpired invite row for the token, or null.</summary>
    static Dictionary<string, object> FindInvite(SqlConnection c, SqlTransaction t, string token)
    {
        if (string.IsNullOrEmpty(token) || token.Length != 64) return null;
        var rows = Db.Rows(c, t, @"SELECT i.id, i.kind, i.user_id, u.username FROM invites i LEFT JOIN users u ON u.id = i.user_id
            WHERE i.token_hash = @h AND i.used_at IS NULL AND i.expires_at > @now",
            Db.P("@h", Auth.Sha256Hex(token)), Db.P("@now", DateTime.UtcNow));
        return rows.Count == 0 ? null : rows[0];
    }

    static Dictionary<string, object> NewInvite(Req q, int kind, object forUser, TimeSpan valid)
    {
        string token = Auth.NewToken();
        DateTime now = DateTime.UtcNow;
        Db.Exec(q.C, null, @"INSERT INTO invites (token_hash, kind, user_id, created_by, created_at, expires_at)
            VALUES (@h, @k, @u, @by, @now, @exp)",
            Db.P("@h", Auth.Sha256Hex(token)), Db.P("@k", kind), Db.P("@u", forUser), Db.P("@by", q.U), Db.P("@now", now), Db.P("@exp", now.Add(valid)));
        var d = D();
        d["token"] = token;
        d["expiresAt"] = Http.UtcStr(now.Add(valid));
        return d;
    }

    // ===== Public =============================================================================

    /// <summary>Who is logged in (renews the cookie). 401 when nobody.</summary>
    static object Me(Req q)
    {
        if (q.User == null) throw new ApiException(401, "Not logged in.");
        var d = D();
        d["user"] = UserDict(q.User.Id, q.User.Username, q.User.IsOwner);
        return d;
    }

    static object InviteCheck(Req q)
    {
        var inv = FindInvite(q.C, null, Http.Q(q.Ctx, "t"));
        if (inv == null) throw new ApiException(404, "This link is not valid any more.");
        var d = D();
        d["kind"] = Convert.ToInt32(inv["kind"]) == 0 ? "new" : "device";
        d["username"] = inv["username"];
        if (Http.Q(q.Ctx, "u") != null)  // live username check on the sign-up screen
        {
            string u = Http.Q(q.Ctx, "u");
            d["usernameValid"] = Auth.ValidUsername(u);
            d["usernameFree"] = Db.Scalar(q.C, null, "SELECT 1 FROM users WHERE username = @n", Db.P("@n", u)) == null;
        }
        return d;
    }

    static object Login(Req q)
    {
        string username = (Http.Str(q.Body, "username", 40) ?? "").Trim();
        string pin = Http.Str(q.Body, "pin", 10) ?? "";
        var rows = Db.Rows(q.C, null, "SELECT id, username, pin_hash, is_owner, failed_count, locked_until FROM users WHERE username = @n", Db.P("@n", username));
        if (rows.Count == 0 || rows[0]["pin_hash"] == null)
        {
            System.Threading.Thread.Sleep(400);
            throw new ApiException(401, WrongLogin);
        }
        var u = rows[0];
        int id = Convert.ToInt32(u["id"]);
        DateTime now = DateTime.UtcNow;
        if (u["locked_until"] != null && (DateTime)u["locked_until"] > now)
        {
            int mins = (int)Math.Ceiling(((DateTime)u["locked_until"] - now).TotalMinutes);
            throw new ApiException(429, string.Format("Too many wrong PINs. Try again in {0} minutes.", mins));
        }
        if (!Auth.VerifyPin(pin, (string)u["pin_hash"]))
        {
            int failed = Convert.ToInt32(u["failed_count"]) + 1;
            int lockMins = Auth.LockMinutes(failed);
            Db.Exec(q.C, null, "UPDATE users SET failed_count = @f, locked_until = @l WHERE id = @id",
                Db.P("@f", failed), Db.P("@l", lockMins > 0 ? (object)now.AddMinutes(lockMins) : null), Db.P("@id", id));
            if (lockMins > 0) throw new ApiException(429, string.Format("Too many wrong PINs. Try again in {0} minutes.", lockMins));
            throw new ApiException(401, WrongLogin);
        }
        Db.Exec(q.C, null, "UPDATE users SET failed_count = 0, locked_until = NULL WHERE id = @id", Db.P("@id", id));
        Auth.StartSession(q.Ctx, q.C, null, id);
        var d = D();
        d["user"] = UserDict(id, (string)u["username"], Convert.ToBoolean(u["is_owner"]));
        return d;
    }

    /// <summary>First visit through an invite: create the account and log this browser in.</summary>
    static object Register(Req q)
    {
        string token = Http.Str(q.Body, "token", 64);
        string username = CleanUsername(Http.Str(q.Body, "username", 40));
        string pin = CheckedPin(q.Body);
        using (SqlTransaction t = q.C.BeginTransaction())
        {
            var inv = FindInvite(q.C, t, token);
            if (inv == null || Convert.ToInt32(inv["kind"]) != 0) throw new ApiException(404, "This link is not valid any more.");
            if (Db.Scalar(q.C, t, "SELECT 1 FROM users WHERE username = @n", Db.P("@n", username)) != null)
                throw new ApiException(409, "That username is taken.");
            int id = Db.Insert(q.C, t, "INSERT INTO users (username, pin_hash, is_owner, created_at) VALUES (@n, @p, 0, @now)",
                Db.P("@n", username), Db.P("@p", Auth.HashPin(pin)), Db.P("@now", DateTime.UtcNow));
            Db.Exec(q.C, t, "UPDATE invites SET used_at = @now, used_by = @u WHERE id = @id",
                Db.P("@now", DateTime.UtcNow), Db.P("@u", id), Db.P("@id", inv["id"]));
            Auth.StartSession(q.Ctx, q.C, t, id);
            t.Commit();
            var d = D();
            d["user"] = UserDict(id, username, false);
            return d;
        }
    }

    /// <summary>A device link: log this browser into the account the link belongs to.</summary>
    static object Redeem(Req q)
    {
        string token = Http.Str(q.Body, "token", 64);
        using (SqlTransaction t = q.C.BeginTransaction())
        {
            var inv = FindInvite(q.C, t, token);
            if (inv == null || Convert.ToInt32(inv["kind"]) != 1 || inv["user_id"] == null) throw new ApiException(404, "This link is not valid any more.");
            int uid = Convert.ToInt32(inv["user_id"]);
            Db.Exec(q.C, t, "UPDATE invites SET used_at = @now, used_by = @u WHERE id = @id",
                Db.P("@now", DateTime.UtcNow), Db.P("@u", uid), Db.P("@id", inv["id"]));
            Db.Exec(q.C, t, "UPDATE users SET failed_count = 0, locked_until = NULL WHERE id = @u", Db.P("@u", uid));
            Auth.StartSession(q.Ctx, q.C, t, uid);
            var u = Db.Rows(q.C, t, "SELECT username, is_owner FROM users WHERE id = @u", Db.P("@u", uid))[0];
            t.Commit();
            var d = D();
            d["user"] = UserDict(uid, u["username"] as string, Convert.ToBoolean(u["is_owner"]));
            return d;
        }
    }

    // ===== Logged in ==========================================================================

    /// <summary>The (migrated) owner chooses a username and PIN once.</summary>
    static object Onboard(Req q)
    {
        if (q.User.Username != null) throw new ApiException(400, "The username is already set.");
        string username = CleanUsername(Http.Str(q.Body, "username", 40));
        string pin = CheckedPin(q.Body);
        if (Db.Scalar(q.C, null, "SELECT 1 FROM users WHERE username = @n", Db.P("@n", username)) != null)
            throw new ApiException(409, "That username is taken.");
        Db.Exec(q.C, null, "UPDATE users SET username = @n, pin_hash = @p WHERE id = @id",
            Db.P("@n", username), Db.P("@p", Auth.HashPin(pin)), Db.P("@id", q.U));
        var d = D();
        d["user"] = UserDict(q.U, username, q.User.IsOwner);
        return d;
    }

    static object Logout(Req q)
    {
        Db.Exec(q.C, null, "DELETE FROM sessions WHERE id = @id", Db.P("@id", q.User.SessionId));
        Auth.ClearCookie(q.Ctx);
        var d = D(); d["ok"] = true; return d;
    }

    static object LogoutAll(Req q)
    {
        Db.Exec(q.C, null, "DELETE FROM sessions WHERE user_id = @u", PU(q));
        Auth.ClearCookie(q.Ctx);
        var d = D(); d["ok"] = true; return d;
    }

    static object Account(Req q)
    {
        var list = new List<object>();
        foreach (var r in Db.Rows(q.C, null, "SELECT id, label, created_at, last_seen_at FROM sessions WHERE user_id = @u ORDER BY last_seen_at DESC", PU(q)))
        {
            var e = D();
            e["id"] = Convert.ToInt32(r["id"]);
            e["label"] = r["label"];
            e["createdAt"] = Http.UtcStr(r["created_at"]);
            e["lastSeenAt"] = Http.UtcStr(r["last_seen_at"]);
            e["current"] = Convert.ToInt32(r["id"]) == q.User.SessionId;
            list.Add(e);
        }
        var d = D();
        d["user"] = UserDict(q.U, q.User.Username, q.User.IsOwner);
        d["sessions"] = list;
        return d;
    }

    static object PinChange(Req q)
    {
        string pin = CheckedPin(q.Body);
        Db.Exec(q.C, null, "UPDATE users SET pin_hash = @p, failed_count = 0, locked_until = NULL WHERE id = @id", Db.P("@p", Auth.HashPin(pin)), Db.P("@id", q.U));
        var d = D(); d["ok"] = true; return d;
    }

    /// <summary>One-time link (24 h) that logs another device into this account.</summary>
    static object DeviceLink(Req q) { return NewInvite(q, 1, q.U, TimeSpan.FromHours(24)); }

    static object SessionDelete(Req q)
    {
        int id = IdFromBody(q);
        Db.Exec(q.C, null, "DELETE FROM sessions WHERE id = @id AND user_id = @u", Db.P("@id", id), PU(q));
        if (id == q.User.SessionId) Auth.ClearCookie(q.Ctx);
        var d = D(); d["ok"] = true; return d;
    }

    // ===== Owner ==============================================================================

    static object Users(Req q)
    {
        var users = new List<object>();
        foreach (var r in Db.Rows(q.C, null, @"SELECT u.id, u.username, u.is_owner, u.created_at, u.failed_count, u.locked_until,
                (SELECT MAX(s.last_seen_at) FROM sessions s WHERE s.user_id = u.id) AS last_seen,
                (SELECT COUNT(*) FROM workouts w WHERE w.user_id = u.id) AS workouts
            FROM users u ORDER BY u.id"))
        {
            var e = D();
            e["id"] = Convert.ToInt32(r["id"]);
            e["username"] = r["username"];
            e["isOwner"] = Convert.ToBoolean(r["is_owner"]);
            e["createdAt"] = Http.UtcStr(r["created_at"]);
            e["lastSeenAt"] = Http.UtcStr(r["last_seen"]);
            e["workouts"] = Convert.ToInt32(r["workouts"]);
            e["failedCount"] = Convert.ToInt32(r["failed_count"]);
            e["lockedUntil"] = r["locked_until"] != null && (DateTime)r["locked_until"] > DateTime.UtcNow ? Http.UtcStr(r["locked_until"]) : null;
            e["warning"] = Convert.ToInt32(r["failed_count"]) >= 15;
            users.Add(e);
        }
        var invites = new List<object>();
        foreach (var r in Db.Rows(q.C, null, "SELECT id, created_at, expires_at FROM invites WHERE kind = 0 AND used_at IS NULL AND expires_at > @now ORDER BY id",
            Db.P("@now", DateTime.UtcNow)))
        {
            var e = D();
            e["id"] = Convert.ToInt32(r["id"]);
            e["createdAt"] = Http.UtcStr(r["created_at"]);
            e["expiresAt"] = Http.UtcStr(r["expires_at"]);
            invites.Add(e);
        }
        var d = D();
        d["users"] = users;
        d["invites"] = invites;
        return d;
    }

    /// <summary>One-time invite link for a new account, valid 7 days.</summary>
    static object InviteCreate(Req q) { return NewInvite(q, 0, null, TimeSpan.FromDays(7)); }

    static object InviteRevoke(Req q)
    {
        Db.Exec(q.C, null, "DELETE FROM invites WHERE id = @id AND kind = 0 AND used_at IS NULL", Db.P("@id", IdFromBody(q)));
        var d = D(); d["ok"] = true; return d;
    }

    /// <summary>Recovery: a one-time device link for another user's account, valid 7 days.</summary>
    static object UserRecovery(Req q)
    {
        int id = IdFromBody(q);
        if (Db.Scalar(q.C, null, "SELECT 1 FROM users WHERE id = @id", Db.P("@id", id)) == null) throw new ApiException(404, "User not found.");
        return NewInvite(q, 1, id, TimeSpan.FromDays(7));
    }

    static object UserUnlock(Req q)
    {
        Db.Exec(q.C, null, "UPDATE users SET failed_count = 0, locked_until = NULL WHERE id = @id", Db.P("@id", IdFromBody(q)));
        var d = D(); d["ok"] = true; return d;
    }
}
