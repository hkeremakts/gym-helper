<%@ WebHandler Language="C#" Class="EnrollHandler" %>

using System;
using System.Web;

/// <summary>
/// Owner key link: /enroll.ashx?key=ENROLL_KEY
/// Logs this browser in as the owner. On a fresh install it creates the owner account first (the owner then
/// chooses a username and PIN in the app). It is also the owner's own recovery. Without the right key: 403.
/// </summary>
public class EnrollHandler : IHttpHandler
{
    public bool IsReusable { get { return true; } }

    public void ProcessRequest(HttpContext ctx)
    {
        if (!Settings.IsConfigured || !Settings.EnrollOpen) { Http.Forbidden(ctx); return; }

        string key = Http.Q(ctx, "key") ?? "";
        if (!Auth.SameString(key, Settings.EnrollKey))
        {
            System.Threading.Thread.Sleep(1000);
            Http.Forbidden(ctx);
            return;
        }

        try
        {
            using (var c = Db.Open())
            {
                object owner = Db.Scalar(c, null, "SELECT TOP 1 id FROM users WHERE is_owner = 1 ORDER BY id");
                if (owner == null)
                    owner = Db.Insert(c, null, "INSERT INTO users (username, pin_hash, is_owner, created_at) VALUES (NULL, NULL, 1, @now)",
                        Db.P("@now", DateTime.UtcNow));
                int id = Convert.ToInt32(owner);
                Db.Exec(c, null, "UPDATE users SET failed_count = 0, locked_until = NULL WHERE id = @id", Db.P("@id", id));
                Auth.StartSession(ctx, c, null, id);
            }
            HttpResponse r = ctx.Response;
            r.StatusCode = 200;
            r.ContentType = "text/html";
            r.ContentEncoding = System.Text.Encoding.UTF8;
            Http.NoCache(r);
            r.Write("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><title>Owner</title></head>"
                + "<body style=\"font:16px system-ui;padding:24px\"><p>Logged in as the owner.</p><p><a href=\"/\">Open the app</a></p>"
                + "<script>setTimeout(function(){location.replace('/')},800)</script></body></html>");
        }
        catch (Exception e)
        {
            Api.Log(e);
            Http.Text(ctx, 500, "Owner login failed: " + e.Message);
        }
    }
}
