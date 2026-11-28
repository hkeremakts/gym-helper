using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Web;

/// <summary>JSON API behind api.ashx. Routes: api.ashx?r=name. See PLAN.md sections 9 and 15.
/// Every data route works only on the logged-in user's rows (q.U) and checks ownership of every id it receives.</summary>
public static partial class Api
{
    public class Req
    {
        public HttpContext Ctx;
        public SqlConnection C;
        public User User;   // null when not logged in (public routes only)
        public int U;       // user id shorthand
        public Dictionary<string, object> Body;
    }

    delegate object Route(Req q);

    // Access levels: 0 public, 1 logged in (username may still be missing), 2 user, 3 owner
    class R
    {
        public Route Fn; public int Level;
        public R(Route fn, int level) { Fn = fn; Level = level; }
    }

    static readonly Dictionary<string, R> Gets = new Dictionary<string, R>(StringComparer.Ordinal)
    {
        { "me", new R(Me, 0) },
        { "invite-check", new R(InviteCheck, 0) },
        { "start", new R(Start, 2) },
        { "exercises", new R(Exercises, 2) },
        { "template-start", new R(TemplateStart, 2) },
        { "exercise-last", new R(ExerciseLast, 2) },
        { "exercise-history", new R(ExerciseHistory, 2) },
        { "workouts", new R(Workouts, 2) },
        { "workout", new R(Workout, 2) },
        { "export", new R(Export, 2) },
        { "stats", new R(Stats, 2) },
        { "backup", new R(Backup, 2) },
        { "account", new R(Account, 2) },
        { "users", new R(Users, 3) }
    };

    static readonly Dictionary<string, R> Posts = new Dictionary<string, R>(StringComparer.Ordinal)
    {
        { "login", new R(Login, 0) },
        { "register", new R(Register, 0) },
        { "redeem", new R(Redeem, 0) },
        { "onboard", new R(Onboard, 1) },
        { "logout", new R(Logout, 1) },
        { "logout-all", new R(LogoutAll, 2) },
        { "pin-change", new R(PinChange, 2) },
        { "device-link", new R(DeviceLink, 2) },
        { "session-delete", new R(SessionDelete, 2) },
        { "invite-create", new R(InviteCreate, 3) },
        { "invite-revoke", new R(InviteRevoke, 3) },
        { "user-recovery", new R(UserRecovery, 3) },
        { "user-unlock", new R(UserUnlock, 3) },
        { "workout-save", new R(WorkoutSave, 2) },
        { "workout-delete", new R(WorkoutDelete, 2) },
        { "exercise-save", new R(ExerciseSave, 2) },
        { "template-save", new R(TemplateSave, 2) },
        { "exercise-link", new R(ExerciseLink, 2) },
        { "template-delete", new R(TemplateDelete, 2) },
        { "export-mark", new R(ExportMark, 2) },
        { "bodyweight-save", new R(BodyWeightSave, 2) },
        { "bodyweight-delete", new R(BodyWeightDelete, 2) },
        { "import", new R(Import, 2) }
    };

    public static void Handle(HttpContext ctx)
    {
        try
        {
            string method = ctx.Request.HttpMethod;
            bool post = method == "POST";
            if (!post && method != "GET") { Http.Error(ctx, 405, "Method not allowed."); return; }

            string name = Http.Q(ctx, "r") ?? "";
            R route;
            if (!(post ? Posts : Gets).TryGetValue(name, out route)) { Http.Error(ctx, 404, "Unknown route."); return; }

            Req q = new Req();
            q.Ctx = ctx;
            if (post)
            {
                string ct = ctx.Request.ContentType ?? "";
                if (!ct.StartsWith("application/json", StringComparison.OrdinalIgnoreCase) || ctx.Request.Headers["X-Gym"] != "1")
                {
                    Http.Error(ctx, 400, "Writes must be JSON with the X-Gym header.");
                    return;
                }
                q.Body = Http.ReadBody(ctx);
            }

            using (SqlConnection c = Db.Open())
            {
                q.C = c;
                q.User = Auth.Current(ctx, c, name == "me");
                if (route.Level >= 1 && q.User == null) { Http.Error(ctx, 401, "Not logged in."); return; }
                if (route.Level >= 2 && q.User.Username == null) { Http.Error(ctx, 403, "Choose a username first."); return; }
                if (route.Level >= 3 && !q.User.IsOwner) { Http.Error(ctx, 403, "Only the owner can do this."); return; }
                q.U = q.User != null ? q.User.Id : 0;
                object result = route.Fn(q);
                Http.Json(ctx, result);
            }
        }
        catch (ApiException e) { Http.Error(ctx, e.Status, e.Message); }
        catch (SqlException e)
        {
            if (e.Number == 2627 || e.Number == 2601) { Http.Error(ctx, 409, "That name is already in use."); return; }
            Log(e);
            Http.Error(ctx, 500, "Database error: " + e.Message);
        }
        catch (Exception e)
        {
            Log(e);
            Http.Error(ctx, 500, "Server error: " + e.Message);
        }
    }

    public static void Log(Exception e)
    {
        try
        {
            string path = Path.Combine(HttpRuntime.AppDomainAppPath, "App_Data", "errors.log");
            File.AppendAllText(path, string.Format(CultureInfo.InvariantCulture, "{0:o}  {1}{2}{2}", DateTime.UtcNow, e, Environment.NewLine));
        }
        catch (Exception) { }
    }

    static Dictionary<string, object> D() { return new Dictionary<string, object>(); }

    static SqlParameter PU(Req q) { return Db.P("@u", q.U); }

    /// <summary>Throws 404 unless every id is one of this user's exercises.</summary>
    static void CheckOwnExercises(Req q, SqlTransaction t, IEnumerable<int> ids)
    {
        var list = ids.Distinct().ToList();
        if (list.Count == 0) return;
        int n = Convert.ToInt32(Db.Scalar(q.C, t, "SELECT COUNT(*) FROM exercises WHERE user_id = @u AND id IN (" + Db.IdList(list) + ")", PU(q)));
        if (n != list.Count) throw new ApiException(404, "Exercise not found.");
    }

    static int IdFromQuery(Req q)
    {
        int id = Http.QInt(q.Ctx, "id", 0, 0, int.MaxValue);
        if (id <= 0) throw new ApiException("Missing id.");
        return id;
    }

    static int IdFromBody(Req q)
    {
        int? id = Http.Int(q.Body, "id");
        if (id == null || id.Value <= 0) throw new ApiException("Missing id.");
        return id.Value;
    }

    // ===== Exercises and templates ===========================================================

    static List<Dictionary<string, object>> ExerciseList(SqlConnection c, int u)
    {
        var rows = Db.Rows(c, null, "SELECT id, name, kind, archived, catalog_id FROM exercises WHERE user_id = @u ORDER BY name", Db.P("@u", u));
        var aliases = Db.Rows(c, null, "SELECT exercise_id, alias FROM exercise_aliases WHERE user_id = @u ORDER BY alias", Db.P("@u", u));
        var list = new List<Dictionary<string, object>>();
        foreach (var r in rows)
        {
            int id = Convert.ToInt32(r["id"]);
            var d = D();
            d["id"] = id;
            d["name"] = r["name"];
            d["kind"] = Convert.ToInt32(r["kind"]);
            d["archived"] = Convert.ToBoolean(r["archived"]);
            d["catalogId"] = r["catalog_id"];
            d["aliases"] = aliases.Where(a => Convert.ToInt32(a["exercise_id"]) == id).Select(a => (object)a["alias"]).ToList();
            list.Add(d);
        }
        return list;
    }

    static List<Dictionary<string, object>> TemplateList(SqlConnection c, int u)
    {
        var rows = Db.Rows(c, null, @"SELECT t.id, t.name, t.position,
            (SELECT MAX(w.[date]) FROM workouts w WHERE w.template_id = t.id AND w.user_id = @u) AS last_date
            FROM templates t WHERE t.archived = 0 AND t.user_id = @u ORDER BY t.position, t.name", Db.P("@u", u));
        var links = Db.Rows(c, null, @"SELECT te.template_id, te.exercise_id FROM template_exercises te
            JOIN templates t ON t.id = te.template_id WHERE t.user_id = @u ORDER BY te.template_id, te.position", Db.P("@u", u));
        var list = new List<Dictionary<string, object>>();
        foreach (var r in rows)
        {
            int id = Convert.ToInt32(r["id"]);
            var d = D();
            d["id"] = id;
            d["name"] = r["name"];
            d["lastDate"] = Http.DateStr(r["last_date"]);
            d["exerciseIds"] = links.Where(l => Convert.ToInt32(l["template_id"]) == id).Select(l => (object)Convert.ToInt32(l["exercise_id"])).ToList();
            list.Add(d);
        }
        return list;
    }

    static object Exercises(Req q) { var d = D(); d["exercises"] = ExerciseList(q.C, q.U); return d; }

    static object Start(Req q)
    {
        var d = D();
        d["exercises"] = ExerciseList(q.C, q.U);
        d["templates"] = TemplateList(q.C, q.U);

        var last = Db.Rows(q.C, null, @"SELECT TOP 1 w.[date], w.template_id, t.name AS template_name
            FROM workouts w LEFT JOIN templates t ON t.id = w.template_id WHERE w.user_id = @u ORDER BY w.[date] DESC, w.id DESC", PU(q));
        if (last.Count > 0)
        {
            var lw = D();
            lw["date"] = Http.DateStr(last[0]["date"]);
            lw["templateId"] = last[0]["template_id"];
            lw["templateName"] = last[0]["template_name"];
            d["lastWorkout"] = lw;
        }
        else d["lastWorkout"] = null;

        d["lastTemplateId"] = Db.Scalar(q.C, null,
            "SELECT TOP 1 template_id FROM workouts WHERE template_id IS NOT NULL AND user_id = @u ORDER BY [date] DESC, id DESC", PU(q));
        d["lastBodyWeightKg"] = Db.Scalar(q.C, null, "SELECT TOP 1 weight_kg FROM body_weights WHERE user_id = @u ORDER BY [date] DESC", PU(q));
        d["workoutCount"] = Db.Scalar(q.C, null, "SELECT COUNT(*) FROM workouts WHERE user_id = @u", PU(q));
        return d;
    }

    static object ExerciseSave(Req q)
    {
        var b = q.Body;
        int? id = Http.Int(b, "id");
        string name = Http.Str(b, "name", 100);
        if (name == null) throw new ApiException("The exercise needs a name.");
        int kind = Http.Int(b, "kind") ?? 0;
        if (kind < 0 || kind > 2) throw new ApiException("Unknown exercise kind.");
        bool archived = Http.Bool(b, "archived");
        string catalogId = Http.Str(b, "catalogId", 60);

        // Creating from the catalog when that entry (or the same name) already exists returns the existing exercise.
        if ((id == null || id.Value <= 0) && Http.Raw(b, "aliases") == null)
        {
            object existing = catalogId == null ? null : Db.Scalar(q.C, null, "SELECT id FROM exercises WHERE catalog_id = @c AND user_id = @u", Db.P("@c", catalogId), PU(q));
            if (existing == null) existing = Db.Scalar(q.C, null, "SELECT id FROM exercises WHERE name = @n AND user_id = @u", Db.P("@n", name), PU(q));
            if (existing == null) existing = Db.Scalar(q.C, null, "SELECT exercise_id FROM exercise_aliases WHERE alias = @n AND user_id = @u", Db.P("@n", name), PU(q));
            if (existing != null)
            {
                int exId0 = Convert.ToInt32(existing);
                if (catalogId != null)
                    Db.Exec(q.C, null, @"UPDATE exercises SET catalog_id = @c WHERE id = @id AND user_id = @u AND catalog_id IS NULL
                        AND NOT EXISTS (SELECT 1 FROM exercises WHERE catalog_id = @c AND user_id = @u)", Db.P("@c", catalogId), Db.P("@id", exId0), PU(q));
                Db.Exec(q.C, null, "UPDATE exercises SET archived = 0 WHERE id = @id AND user_id = @u", Db.P("@id", exId0), PU(q));
                var d0 = D(); d0["id"] = exId0; return d0;
            }
        }

        var aliases = new List<string>();
        foreach (object a in Http.List(b, "aliases"))
        {
            string s = a == null ? "" : Convert.ToString(a, CultureInfo.InvariantCulture).Trim();
            if (s.Length == 0) continue;
            if (s.Length > 100) throw new ApiException("An alias is longer than 100 characters.");
            if (string.Equals(s, name, StringComparison.OrdinalIgnoreCase)) continue;
            if (aliases.Any(x => string.Equals(x, s, StringComparison.OrdinalIgnoreCase))) continue;
            aliases.Add(s);
        }

        using (SqlTransaction t = q.C.BeginTransaction())
        {
            int exId;
            if (id != null && id.Value > 0)
            {
                int n = Db.Exec(q.C, t, "UPDATE exercises SET name = @n, kind = @k, archived = @a, catalog_id = COALESCE(@c, catalog_id) WHERE id = @id AND user_id = @u",
                    Db.P("@n", name), Db.P("@k", kind), Db.P("@a", archived), Db.P("@c", catalogId), Db.P("@id", id.Value), PU(q));
                if (n == 0) throw new ApiException(404, "Exercise not found.");
                exId = id.Value;
                Db.Exec(q.C, t, "DELETE FROM exercise_aliases WHERE exercise_id = @id", Db.P("@id", exId));
            }
            else
            {
                exId = Db.Insert(q.C, t, "INSERT INTO exercises (name, kind, archived, catalog_id, user_id) VALUES (@n, @k, @a, @c, @u)",
                    Db.P("@n", name), Db.P("@k", kind), Db.P("@a", archived), Db.P("@c", catalogId), PU(q));
            }
            foreach (string a in aliases)
                Db.Exec(q.C, t, "INSERT INTO exercise_aliases (exercise_id, alias, user_id) VALUES (@e, @a, @u)", Db.P("@e", exId), Db.P("@a", a), PU(q));
            t.Commit();
            var d = D();
            d["id"] = exId;
            return d;
        }
    }

    /// <summary>Links existing exercises to catalog entries: { links: [{ id, catalogId }] }. Never overwrites a link.</summary>
    static object ExerciseLink(Req q)
    {
        int linked = 0;
        foreach (object o in Http.List(q.Body, "links"))
        {
            var l = Http.Obj(o, "link");
            int? id = Http.Int(l, "id");
            string cat = Http.Str(l, "catalogId", 60);
            if (id == null || cat == null) continue;
            linked += Db.Exec(q.C, null, @"UPDATE exercises SET catalog_id = @c WHERE id = @id AND user_id = @u AND catalog_id IS NULL
                AND NOT EXISTS (SELECT 1 FROM exercises WHERE catalog_id = @c AND user_id = @u)", Db.P("@c", cat), Db.P("@id", id.Value), PU(q));
        }
        var d = D(); d["linked"] = linked; return d;
    }

    static object TemplateSave(Req q)
    {
        var b = q.Body;
        int? id = Http.Int(b, "id");
        string name = Http.Str(b, "name", 50);
        if (name == null) throw new ApiException("The template needs a name.");
        var exIds = new List<int>();
        foreach (object o in Http.List(b, "exerciseIds"))
        {
            decimal? v = Http.Dec(o, "exerciseIds");
            if (v == null || v.Value <= 0) throw new ApiException("Bad exercise in template.");
            exIds.Add((int)v.Value);
        }

        using (SqlTransaction t = q.C.BeginTransaction())
        {
            CheckOwnExercises(q, t, exIds);
            if (Db.Scalar(q.C, t, "SELECT 1 FROM templates WHERE name = @n AND archived = 0 AND user_id = @u AND id <> @id",
                    Db.P("@n", name), PU(q), Db.P("@id", id ?? 0)) != null)
                throw new ApiException(409, "That name is already in use.");
            int tid;
            if (id != null && id.Value > 0)
            {
                int n = Db.Exec(q.C, t, "UPDATE templates SET name = @n, archived = 0 WHERE id = @id AND user_id = @u", Db.P("@n", name), Db.P("@id", id.Value), PU(q));
                if (n == 0) throw new ApiException(404, "Template not found.");
                tid = id.Value;
                Db.Exec(q.C, t, "DELETE FROM template_exercises WHERE template_id = @id", Db.P("@id", tid));
            }
            else
            {
                // Re-using the name of an archived template brings that template back.
                object old = Db.Scalar(q.C, t, "SELECT id FROM templates WHERE name = @n AND archived = 1 AND user_id = @u", Db.P("@n", name), PU(q));
                if (old != null)
                {
                    tid = Convert.ToInt32(old);
                    Db.Exec(q.C, t, "UPDATE templates SET archived = 0 WHERE id = @id", Db.P("@id", tid));
                    Db.Exec(q.C, t, "DELETE FROM template_exercises WHERE template_id = @id", Db.P("@id", tid));
                }
                else
                {
                    int pos = Convert.ToInt32(Db.Scalar(q.C, t, "SELECT ISNULL(MAX(position), 0) + 1 FROM templates WHERE user_id = @u", PU(q)));
                    tid = Db.Insert(q.C, t, "INSERT INTO templates (name, position, archived, user_id) VALUES (@n, @p, 0, @u)", Db.P("@n", name), Db.P("@p", pos), PU(q));
                }
            }
            for (int i = 0; i < exIds.Count; i++)
                Db.Exec(q.C, t, "INSERT INTO template_exercises (template_id, exercise_id, position) VALUES (@t, @e, @p)",
                    Db.P("@t", tid), Db.P("@e", exIds[i]), Db.P("@p", i));
            t.Commit();
            var d = D();
            d["id"] = tid;
            return d;
        }
    }

    static object TemplateDelete(Req q)
    {
        Db.Exec(q.C, null, "UPDATE templates SET archived = 1 WHERE id = @id AND user_id = @u", Db.P("@id", IdFromBody(q)), PU(q));
        var d = D(); d["ok"] = true; return d;
    }

    // ===== Reading workouts =================================================================

    static Dictionary<string, object> SetDict(Dictionary<string, object> s)
    {
        var d = D();
        d["weightKg"] = s["weight_kg"];
        d["reps"] = s["reps"];
        d["durationSec"] = s["duration_sec"];
        d["restSec"] = s["rest_sec"];
        d["formBroke"] = Convert.ToBoolean(s["form_broke"]);
        d["note"] = s["note"];
        return d;
    }

    static Dictionary<int, List<object>> SetsByWorkoutExercise(SqlConnection c, IEnumerable<int> weIds)
    {
        var map = new Dictionary<int, List<object>>();
        string ids = Db.IdList(weIds);
        foreach (var s in Db.Rows(c, null, "SELECT * FROM sets WHERE workout_exercise_id IN (" + ids + ") ORDER BY workout_exercise_id, position"))
        {
            int we = Convert.ToInt32(s["workout_exercise_id"]);
            if (!map.ContainsKey(we)) map[we] = new List<object>();
            map[we].Add(SetDict(s));
        }
        return map;
    }

    /// <summary>Loads workouts (newest first) with their exercises and sets.</summary>
    static List<Dictionary<string, object>> LoadWorkouts(SqlConnection c, int u, string where, string tail, params SqlParameter[] ps)
    {
        var all = new List<SqlParameter>(ps);
        all.Add(Db.P("@u", u));
        var ws = Db.Rows(c, null, "SELECT w.*, t.name AS template_name FROM workouts w LEFT JOIN templates t ON t.id = w.template_id WHERE w.user_id = @u AND ("
            + where + ") ORDER BY w.[date] DESC, w.id DESC " + (tail ?? ""), all.ToArray());
        var result = new List<Dictionary<string, object>>();
        if (ws.Count == 0) return result;

        string wIds = Db.IdList(ws.Select(w => Convert.ToInt32(w["id"])));
        var wes = Db.Rows(c, null, @"SELECT we.*, e.name, e.kind FROM workout_exercises we JOIN exercises e ON e.id = we.exercise_id
            WHERE we.workout_id IN (" + wIds + ") ORDER BY we.workout_id, we.position");
        var sets = SetsByWorkoutExercise(c, wes.Select(x => Convert.ToInt32(x["id"])));

        foreach (var w in ws)
        {
            int wid = Convert.ToInt32(w["id"]);
            var d = D();
            d["id"] = wid;
            d["date"] = Http.DateStr(w["date"]);
            d["templateId"] = w["template_id"];
            d["templateName"] = w["template_name"];
            d["comment"] = w["comment"];
            d["bodyWeightKg"] = w["body_weight_kg"];
            d["startedAt"] = Http.UtcStr(w["started_at"]);
            d["endedAt"] = Http.UtcStr(w["ended_at"]);
            d["clientId"] = w["client_id"];
            d["updatedAt"] = Http.UtcStr(w["updated_at"]);
            object dur = null;
            if (w["started_at"] != null && w["ended_at"] != null)
            {
                double min = ((DateTime)w["ended_at"] - (DateTime)w["started_at"]).TotalMinutes;
                if (min >= 1 && min <= 600) dur = (int)Math.Round(min);
            }
            d["durationMin"] = dur;

            var exList = new List<object>();
            foreach (var we in wes.Where(x => Convert.ToInt32(x["workout_id"]) == wid))
            {
                int weId = Convert.ToInt32(we["id"]);
                var e = D();
                e["exerciseId"] = Convert.ToInt32(we["exercise_id"]);
                e["name"] = we["name"];
                e["kind"] = Convert.ToInt32(we["kind"]);
                e["comment"] = we["comment"];
                e["nextTarget"] = we["next_target"];
                e["sets"] = sets.ContainsKey(weId) ? sets[weId] : new List<object>();
                exList.Add(e);
            }
            d["exercises"] = exList;
            result.Add(d);
        }
        return result;
    }

    /// <summary>The most recent time an exercise was done (any template), optionally skipping one workout.</summary>
    static Dictionary<string, object> LastPerformance(SqlConnection c, int u, int exerciseId, int excludeWorkoutId)
    {
        var rows = Db.Rows(c, null, @"SELECT TOP 1 we.id, we.comment, we.next_target, w.[date]
            FROM workout_exercises we JOIN workouts w ON w.id = we.workout_id
            WHERE we.exercise_id = @e AND w.id <> @x AND w.user_id = @u
            ORDER BY w.[date] DESC, w.id DESC, we.position DESC",
            Db.P("@e", exerciseId), Db.P("@x", excludeWorkoutId), Db.P("@u", u));
        if (rows.Count == 0) return null;
        int weId = Convert.ToInt32(rows[0]["id"]);
        var sets = SetsByWorkoutExercise(c, new[] { weId });
        var d = D();
        d["date"] = Http.DateStr(rows[0]["date"]);
        d["comment"] = rows[0]["comment"];
        d["nextTarget"] = rows[0]["next_target"];
        d["sets"] = sets.ContainsKey(weId) ? sets[weId] : new List<object>();
        return d;
    }

    static object TemplateStart(Req q)
    {
        int id = IdFromQuery(q);
        int exclude = Http.QInt(q.Ctx, "exclude", 0, 0, int.MaxValue);
        if (Db.Scalar(q.C, null, "SELECT 1 FROM templates WHERE id = @t AND user_id = @u", Db.P("@t", id), PU(q)) == null)
            throw new ApiException(404, "Template not found.");
        var rows = Db.Rows(q.C, null, @"SELECT te.exercise_id, e.name, e.kind FROM template_exercises te
            JOIN exercises e ON e.id = te.exercise_id WHERE te.template_id = @t ORDER BY te.position", Db.P("@t", id));
        var list = new List<object>();
        foreach (var r in rows)
        {
            int exId = Convert.ToInt32(r["exercise_id"]);
            var e = D();
            e["exerciseId"] = exId;
            e["name"] = r["name"];
            e["kind"] = Convert.ToInt32(r["kind"]);
            e["last"] = LastPerformance(q.C, q.U, exId, exclude);
            list.Add(e);
        }
        var d = D();
        d["templateId"] = id;
        d["exercises"] = list;
        return d;
    }

    static object ExerciseLast(Req q)
    {
        var d = D();
        d["last"] = LastPerformance(q.C, q.U, IdFromQuery(q), Http.QInt(q.Ctx, "exclude", 0, 0, int.MaxValue));
        return d;
    }

    static object ExerciseHistory(Req q)
    {
        int id = IdFromQuery(q);
        int offset = Http.QInt(q.Ctx, "offset", 0, 0, 100000);
        int limit = Http.QInt(q.Ctx, "limit", 20, 1, 100);
        var rows = Db.Rows(q.C, null, @"SELECT we.id, we.comment, we.next_target, w.[date], w.id AS workout_id, t.name AS template_name
            FROM workout_exercises we JOIN workouts w ON w.id = we.workout_id LEFT JOIN templates t ON t.id = w.template_id
            WHERE we.exercise_id = @e AND w.user_id = @u ORDER BY w.[date] DESC, w.id DESC
            OFFSET @o ROWS FETCH NEXT @l ROWS ONLY",
            Db.P("@e", id), Db.P("@o", offset), Db.P("@l", limit + 1), PU(q));
        bool more = rows.Count > limit;
        if (more) rows.RemoveAt(rows.Count - 1);
        var sets = SetsByWorkoutExercise(q.C, rows.Select(r => Convert.ToInt32(r["id"])));
        var list = new List<object>();
        foreach (var r in rows)
        {
            int weId = Convert.ToInt32(r["id"]);
            var e = D();
            e["workoutId"] = r["workout_id"];
            e["date"] = Http.DateStr(r["date"]);
            e["templateName"] = r["template_name"];
            e["comment"] = r["comment"];
            e["nextTarget"] = r["next_target"];
            e["sets"] = sets.ContainsKey(weId) ? sets[weId] : new List<object>();
            list.Add(e);
        }
        var name = Db.Scalar(q.C, null, "SELECT name FROM exercises WHERE id = @id AND user_id = @u", Db.P("@id", id), PU(q));
        if (name == null) throw new ApiException(404, "Exercise not found.");
        var d = D();
        d["exerciseId"] = id;
        d["name"] = name;
        d["entries"] = list;
        d["hasMore"] = more;
        return d;
    }

    static object Workouts(Req q)
    {
        int offset = Http.QInt(q.Ctx, "offset", 0, 0, 100000);
        int limit = Http.QInt(q.Ctx, "limit", 20, 1, 100);
        var list = LoadWorkouts(q.C, q.U, "1 = 1", "OFFSET @o ROWS FETCH NEXT @l ROWS ONLY", Db.P("@o", offset), Db.P("@l", limit + 1));
        bool more = list.Count > limit;
        if (more) list.RemoveAt(list.Count - 1);
        var d = D();
        d["workouts"] = list;
        d["hasMore"] = more;
        return d;
    }

    static object Workout(Req q)
    {
        var list = LoadWorkouts(q.C, q.U, "w.id = @id", null, Db.P("@id", IdFromQuery(q)));
        if (list.Count == 0) throw new ApiException(404, "Workout not found.");
        var d = D();
        d["workout"] = list[0];
        return d;
    }

    // ===== Saving workouts ==================================================================

    static int FindOrCreateExercise(SqlConnection c, SqlTransaction t, int u, string name, int kind, string catalogId)
    {
        if (catalogId != null)
        {
            object byCat = Db.Scalar(c, t, "SELECT id FROM exercises WHERE catalog_id = @c AND user_id = @u", Db.P("@c", catalogId), Db.P("@u", u));
            if (byCat != null) return Convert.ToInt32(byCat);
        }
        object id = Db.Scalar(c, t, "SELECT id FROM exercises WHERE name = @n AND user_id = @u", Db.P("@n", name), Db.P("@u", u));
        if (id == null) id = Db.Scalar(c, t, "SELECT exercise_id FROM exercise_aliases WHERE alias = @n AND user_id = @u", Db.P("@n", name), Db.P("@u", u));
        if (id != null)
        {
            if (catalogId != null)
                Db.Exec(c, t, @"UPDATE exercises SET catalog_id = @c WHERE id = @id AND catalog_id IS NULL
                    AND NOT EXISTS (SELECT 1 FROM exercises WHERE catalog_id = @c AND user_id = @u)", Db.P("@c", catalogId), Db.P("@id", id), Db.P("@u", u));
            return Convert.ToInt32(id);
        }
        return Db.Insert(c, t, "INSERT INTO exercises (name, kind, archived, catalog_id, user_id) VALUES (@n, @k, 0, @c, @u)",
            Db.P("@n", name), Db.P("@k", kind), Db.P("@c", catalogId), Db.P("@u", u));
    }

    static void CheckRange(decimal? v, decimal min, decimal max, string what)
    {
        if (v != null && (v.Value < min || v.Value > max))
            throw new ApiException(string.Format(CultureInfo.InvariantCulture, "{0} must be between {1} and {2}.", what, min, max));
    }

    static object WorkoutSave(Req q)
    {
        var b = q.Body;
        int? id = Http.Int(b, "id");
        string clientId = Http.Str(b, "clientId", 36);
        DateTime? date = Http.ParseDate(Http.Str(b, "date", 10), "date");
        if (date == null) throw new ApiException("The workout needs a date.");
        int? templateId = Http.Int(b, "templateId");
        if (templateId != null && templateId.Value <= 0) templateId = null;
        string comment = Http.Str(b, "comment", 4000);
        decimal? bw = Http.Dec(b, "bodyWeightKg");
        CheckRange(bw, 20, 300, "Body weight");
        DateTime? startedAt = Http.ParseUtc(Http.Str(b, "startedAt", 40), "startedAt");
        DateTime? endedAt = Http.ParseUtc(Http.Str(b, "endedAt", 40), "endedAt");

        // Validate everything before touching the database.
        var exercises = new List<Dictionary<string, object>>();
        foreach (object o in Http.List(b, "exercises"))
        {
            var e = Http.Obj(o, "exercise");
            int? exId = Http.Int(e, "exerciseId");
            string name = Http.Str(e, "name", 100);
            if ((exId == null || exId.Value <= 0) && name == null) throw new ApiException("An exercise has no name.");
            int kind = Http.Int(e, "kind") ?? 0;
            if (kind < 0 || kind > 2) kind = 0;
            Http.Str(e, "comment", 4000);
            Http.Str(e, "nextTarget", 200);
            foreach (object so in Http.List(e, "sets"))
            {
                var s = Http.Obj(so, "set");
                decimal? reps = Http.Dec(s, "reps");
                decimal? w = Http.Dec(s, "weightKg");
                int? dur = Http.Int(s, "durationSec");
                CheckRange(w, 0, 999, "Weight");
                CheckRange(reps, 0.5m, 999, "Reps");
                if (reps != null && reps.Value * 2 != decimal.Truncate(reps.Value * 2)) throw new ApiException("Reps can only be whole or half numbers.");
                CheckRange(dur, 1, 3600, "Duration (seconds)");
                CheckRange(Http.Int(s, "restSec"), 0, 3600, "Rest (seconds)");
                Http.Str(s, "note", 200);
                if (reps == null && dur == null) throw new ApiException("Every set needs reps or a duration.");
            }
            exercises.Add(e);
        }

        DateTime now = DateTime.UtcNow;
        using (SqlTransaction t = q.C.BeginTransaction())
        {
            if (templateId != null && Db.Scalar(q.C, t, "SELECT 1 FROM templates WHERE id = @t AND user_id = @u", Db.P("@t", templateId.Value), PU(q)) == null)
                templateId = null;
            var givenIds = new List<int>();
            foreach (var e in exercises) { int? x = Http.Int(e, "exerciseId"); if (x != null && x.Value > 0) givenIds.Add(x.Value); }
            CheckOwnExercises(q, t, givenIds);

            // An existing workout is found by id, or by the phone-made clientId (so a retried save never duplicates).
            object existing = null;
            if (id != null && id.Value > 0) existing = Db.Scalar(q.C, t, "SELECT id FROM workouts WHERE id = @id AND user_id = @u", Db.P("@id", id.Value), PU(q));
            if (existing == null && clientId != null) existing = Db.Scalar(q.C, t, "SELECT id FROM workouts WHERE client_id = @c AND user_id = @u", Db.P("@c", clientId), PU(q));

            int wid;
            if (existing != null)
            {
                wid = Convert.ToInt32(existing);
                Db.Exec(q.C, t, @"UPDATE workouts SET [date] = @d, template_id = @t, comment = @cm, body_weight_kg = @bw,
                    started_at = COALESCE(started_at, @s), ended_at = COALESCE(ended_at, @e), updated_at = @now WHERE id = @id",
                    Db.P("@d", date.Value), Db.P("@t", templateId), Db.P("@cm", comment), Db.P("@bw", bw),
                    Db.P("@s", startedAt), Db.P("@e", endedAt ?? now), Db.P("@now", now), Db.P("@id", wid));
                Db.Exec(q.C, t, "DELETE FROM workout_exercises WHERE workout_id = @id", Db.P("@id", wid));
            }
            else
            {
                wid = Db.Insert(q.C, t, @"INSERT INTO workouts ([date], template_id, comment, body_weight_kg, started_at, ended_at, client_id, created_at, updated_at, user_id)
                    VALUES (@d, @t, @cm, @bw, @s, @e, @c, @now, @now, @u)",
                    Db.P("@d", date.Value), Db.P("@t", templateId), Db.P("@cm", comment), Db.P("@bw", bw),
                    Db.P("@s", startedAt), Db.P("@e", endedAt ?? now), Db.P("@c", clientId), Db.P("@now", now), PU(q));
            }

            if (bw != null) UpsertBodyWeight(q.C, t, q.U, date.Value, bw.Value);

            for (int i = 0; i < exercises.Count; i++)
            {
                var e = exercises[i];
                int? exId = Http.Int(e, "exerciseId");
                int exerciseId = (exId != null && exId.Value > 0)
                    ? exId.Value
                    : FindOrCreateExercise(q.C, t, q.U, Http.Str(e, "name", 100), Http.Int(e, "kind") ?? 0, Http.Str(e, "catalogId", 60));
                int weId = Db.Insert(q.C, t, @"INSERT INTO workout_exercises (workout_id, exercise_id, position, comment, next_target)
                    VALUES (@w, @e, @p, @c, @n)",
                    Db.P("@w", wid), Db.P("@e", exerciseId), Db.P("@p", i), Db.P("@c", Http.Str(e, "comment", 4000)), Db.P("@n", Http.Str(e, "nextTarget", 200)));

                var sets = Http.List(e, "sets");
                for (int j = 0; j < sets.Count; j++)
                {
                    var s = Http.Obj(sets[j], "set");
                    int? rest = Http.Int(s, "restSec");
                    if (rest != null && rest.Value == 0) rest = null;
                    Db.Exec(q.C, t, @"INSERT INTO sets (workout_exercise_id, position, weight_kg, reps, duration_sec, note, rest_sec, form_broke)
                        VALUES (@we, @p, @w, @r, @d, @n, @rs, @f)",
                        Db.P("@we", weId), Db.P("@p", j), Db.P("@w", Http.Dec(s, "weightKg")), Db.P("@r", Http.Dec(s, "reps")),
                        Db.P("@d", Http.Int(s, "durationSec")), Db.P("@n", Http.Str(s, "note", 200)), Db.P("@rs", rest), Db.P("@f", Http.Bool(s, "formBroke")));
                }
            }
            t.Commit();
            var d = D();
            d["id"] = wid;
            return d;
        }
    }

    static object WorkoutDelete(Req q)
    {
        Db.Exec(q.C, null, "DELETE FROM workouts WHERE id = @id AND user_id = @u", Db.P("@id", IdFromBody(q)), PU(q));
        var d = D(); d["ok"] = true; return d;
    }

    // ===== Export, stats, backup ============================================================

    static string GetState(SqlConnection c, int u, string key)
    {
        object v = Db.Scalar(c, null, "SELECT [value] FROM user_state WHERE user_id = @u AND [key] = @k", Db.P("@u", u), Db.P("@k", key));
        return v == null ? null : (string)v;
    }

    static object Export(Req q)
    {
        string lastExport = GetState(q.C, q.U, "last_export_at");
        List<Dictionary<string, object>> list;
        if (Http.Q(q.Ctx, "since") == "last")
        {
            DateTime? since = Http.ParseUtc(lastExport, "last_export_at");
            list = since == null
                ? LoadWorkouts(q.C, q.U, "1 = 1", null)
                : LoadWorkouts(q.C, q.U, "w.updated_at > @s", null, Db.P("@s", since.Value));
        }
        else
        {
            DateTime? from = Http.ParseDate(Http.Q(q.Ctx, "from"), "from");
            DateTime? to = Http.ParseDate(Http.Q(q.Ctx, "to"), "to");
            if (from == null || to == null) throw new ApiException("Give both 'from' and 'to'.");
            list = LoadWorkouts(q.C, q.U, "w.[date] >= @f AND w.[date] <= @t", null, Db.P("@f", from.Value), Db.P("@t", to.Value));
        }
        var d = D();
        d["workouts"] = list;
        d["lastExportAt"] = lastExport;
        return d;
    }

    static object ExportMark(Req q)
    {
        string now = Http.UtcStr(DateTime.UtcNow);
        Db.Exec(q.C, null, @"IF EXISTS (SELECT 1 FROM user_state WHERE user_id = @u AND [key] = 'last_export_at')
                UPDATE user_state SET [value] = @v WHERE user_id = @u AND [key] = 'last_export_at'
            ELSE INSERT INTO user_state (user_id, [key], [value]) VALUES (@u, 'last_export_at', @v)", Db.P("@v", now), PU(q));
        var d = D(); d["lastExportAt"] = now; return d;
    }

    static object Stats(Req q)
    {
        DateTime today = Http.ParseDate(Http.Q(q.Ctx, "today"), "today") ?? DateTime.UtcNow.Date;
        DateTime weekStart = today.AddDays(-(((int)today.DayOfWeek + 6) % 7));

        var ws = Db.Rows(q.C, null, "SELECT id, [date], started_at, ended_at, body_weight_kg FROM workouts WHERE user_id = @u ORDER BY [date], id", PU(q));
        int week = 0, month = 0, last28 = 0;
        var durations = new List<double>();
        foreach (var w in ws)
        {
            DateTime d = (DateTime)w["date"];
            if (d >= weekStart && d <= today) week++;
            if (d.Year == today.Year && d.Month == today.Month && d <= today) month++;
            if (d > today.AddDays(-28) && d <= today) last28++;
            if (w["started_at"] != null && w["ended_at"] != null)
            {
                double min = ((DateTime)w["ended_at"] - (DateTime)w["started_at"]).TotalMinutes;
                if (min >= 1 && min <= 300) durations.Add(min);
            }
        }

        var totals = D();
        totals["thisWeek"] = week;
        totals["thisMonth"] = month;
        totals["allTime"] = ws.Count;
        totals["perWeekLast4"] = Math.Round(last28 / 4.0, 1);
        totals["avgDurationMin"] = durations.Count == 0 ? (object)null : (int)Math.Round(durations.Average());

        var bwRows = Db.Rows(q.C, null, "SELECT id, [date], weight_kg FROM body_weights WHERE user_id = @u ORDER BY [date]", PU(q));
        var body = D();
        var history = new List<object>();
        if (bwRows.Count > 0)
        {
            var latest = bwRows[bwRows.Count - 1];
            body["latestKg"] = latest["weight_kg"];
            body["latestDate"] = Http.DateStr(latest["date"]);
            var first30 = bwRows.FirstOrDefault(w => (DateTime)w["date"] >= today.AddDays(-30));
            body["change30Kg"] = (first30 != null && first30 != latest)
                ? (object)((decimal)latest["weight_kg"] - (decimal)first30["weight_kg"])
                : null;
            for (int i = bwRows.Count - 1; i >= 0; i--)
            {
                var h = D();
                h["id"] = Convert.ToInt32(bwRows[i]["id"]);
                h["date"] = Http.DateStr(bwRows[i]["date"]);
                h["weightKg"] = bwRows[i]["weight_kg"];
                history.Add(h);
            }
        }
        body["history"] = history;

        var sets = Db.Rows(q.C, null, @"SELECT e.id AS exercise_id, e.name, e.kind, w.id AS workout_id, w.[date], s.weight_kg, s.reps, s.duration_sec
            FROM sets s JOIN workout_exercises we ON we.id = s.workout_exercise_id
            JOIN exercises e ON e.id = we.exercise_id JOIN workouts w ON w.id = we.workout_id
            WHERE w.user_id = @u
            ORDER BY w.[date], w.id, we.position, s.position", PU(q));
        var perExercise = new List<object>();
        foreach (var g in sets.GroupBy(s => Convert.ToInt32(s["exercise_id"])))
        {
            var rows = g.ToList();
            int kind = Convert.ToInt32(rows[0]["kind"]);
            var sessions = rows.Select(r => Convert.ToInt32(r["workout_id"])).Distinct().ToList();
            Func<int, decimal?> maxWeightIn = wid => rows.Where(r => Convert.ToInt32(r["workout_id"]) == wid && r["weight_kg"] != null)
                .Select(r => (decimal?)r["weight_kg"]).DefaultIfEmpty(null).Max();

            var e = D();
            e["exerciseId"] = g.Key;
            e["name"] = rows[0]["name"];
            e["kind"] = kind;
            e["sessions"] = sessions.Count;
            e["firstWeightKg"] = maxWeightIn(sessions[0]);
            e["latestWeightKg"] = maxWeightIn(sessions[sessions.Count - 1]);
            e["lastDate"] = Http.DateStr(rows[rows.Count - 1]["date"]);

            var best = D();
            if (kind == 2)
            {
                best["durationSec"] = rows.Where(r => r["duration_sec"] != null).Select(r => (int?)Convert.ToInt32(r["duration_sec"])).DefaultIfEmpty(null).Max();
            }
            else
            {
                var weighted = rows.Where(r => r["weight_kg"] != null && r["reps"] != null).ToList();
                if (kind == 0 && weighted.Count > 0)
                {
                    decimal top = weighted.Max(r => (decimal)r["weight_kg"]);
                    best["weightKg"] = top;
                    best["reps"] = weighted.Where(r => (decimal)r["weight_kg"] == top).Max(r => (decimal)r["reps"]);
                }
                else
                {
                    best["reps"] = rows.Where(r => r["reps"] != null).Select(r => (decimal?)r["reps"]).DefaultIfEmpty(null).Max();
                }
            }
            e["best"] = best;
            perExercise.Add(e);
        }

        var d2 = D();
        d2["totals"] = totals;
        d2["bodyWeight"] = body;
        d2["exercises"] = perExercise.Cast<Dictionary<string, object>>().OrderBy(x => (string)x["name"], StringComparer.CurrentCultureIgnoreCase).ToList();
        return d2;
    }

    static object Backup(Req q)
    {
        var d = D();
        d["format"] = "gym-helper-backup-1";
        d["exportedAt"] = Http.UtcStr(DateTime.UtcNow);
        d["username"] = q.User.Username;
        // Only this user's rows; the queries are fixed text, never built from input.
        var queries = new Dictionary<string, string>
        {
            { "exercises", "SELECT * FROM exercises WHERE user_id = @u" },
            { "exercise_aliases", "SELECT * FROM exercise_aliases WHERE user_id = @u" },
            { "templates", "SELECT * FROM templates WHERE user_id = @u" },
            { "template_exercises", "SELECT te.* FROM template_exercises te JOIN templates t ON t.id = te.template_id WHERE t.user_id = @u" },
            { "workouts", "SELECT * FROM workouts WHERE user_id = @u" },
            { "workout_exercises", "SELECT we.* FROM workout_exercises we JOIN workouts w ON w.id = we.workout_id WHERE w.user_id = @u" },
            { "sets", "SELECT s.* FROM sets s JOIN workout_exercises we ON we.id = s.workout_exercise_id JOIN workouts w ON w.id = we.workout_id WHERE w.user_id = @u" },
            { "body_weights", "SELECT * FROM body_weights WHERE user_id = @u" },
            { "user_state", "SELECT * FROM user_state WHERE user_id = @u" }
        };
        foreach (var kv in queries)
        {
            string table = kv.Key;
            var rows = Db.Rows(q.C, null, kv.Value, PU(q));
            foreach (var r in rows)
                foreach (var k in r.Keys.ToList())
                    if (r[k] is DateTime) r[k] = k == "date" ? Http.DateStr(r[k]) : Http.UtcStr(r[k]);
            d[table] = rows;
        }
        q.Ctx.Response.AppendHeader("Content-Disposition",
            "attachment; filename=gym-backup-" + DateTime.UtcNow.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) + ".json");
        return d;
    }

    // ===== Body weight history ==============================================================

    static void UpsertBodyWeight(SqlConnection c, SqlTransaction t, int u, DateTime date, decimal kg)
    {
        Db.Exec(c, t, @"IF EXISTS (SELECT 1 FROM body_weights WHERE [date] = @d AND user_id = @u)
                UPDATE body_weights SET weight_kg = @w, updated_at = @now WHERE [date] = @d AND user_id = @u
            ELSE INSERT INTO body_weights ([date], weight_kg, updated_at, user_id) VALUES (@d, @w, @now, @u)",
            Db.P("@d", date), Db.P("@w", kg), Db.P("@now", DateTime.UtcNow), Db.P("@u", u));
    }

    static object BodyWeightSave(Req q)
    {
        DateTime? date = Http.ParseDate(Http.Str(q.Body, "date", 10), "date");
        if (date == null) throw new ApiException("A date is needed.");
        decimal? kg = Http.Dec(q.Body, "weightKg");
        if (kg == null) throw new ApiException("A weight is needed.");
        CheckRange(kg, 20, 300, "Body weight");
        UpsertBodyWeight(q.C, null, q.U, date.Value, kg.Value);
        var d = D(); d["ok"] = true; return d;
    }

    static object BodyWeightDelete(Req q)
    {
        Db.Exec(q.C, null, "DELETE FROM body_weights WHERE id = @id AND user_id = @u", Db.P("@id", IdFromBody(q)), PU(q));
        var d = D(); d["ok"] = true; return d;
    }

    // ===== Import ===========================================================================
    // Format "gym-helper-import-1":
    // { format, exercises: [{ name, kind, catalogId, aliases: [] }], templates: [{ name, exercises: [names] }],
    //   bodyWeights: [{ date, weightKg }],
    //   workouts: [{ clientId, date, template, comment, bodyWeightKg,
    //                exercises: [{ name, kind, comment, nextTarget, sets: [{ weightKg, reps, durationSec, restSec, formBroke, note }] }] }] }
    // Safe to run twice: exercises and templates are matched by name, workouts by clientId.

    static object Import(Req q)
    {
        var b = q.Body;
        if (Http.Str(b, "format", 50) != "gym-helper-import-1") throw new ApiException("This is not a gym-helper import file.");
        int exAdded = 0, aliasAdded = 0, tplAdded = 0, wAdded = 0, wSkipped = 0, setsAdded = 0, bwAdded = 0;

        using (SqlTransaction t = q.C.BeginTransaction())
        {
            foreach (object o in Http.List(b, "exercises"))
            {
                var e = Http.Obj(o, "exercise");
                string name = Http.Str(e, "name", 100);
                if (name == null) continue;
                int kind = Http.Int(e, "kind") ?? 0;
                if (kind < 0 || kind > 2) kind = 0;
                string cat = Http.Str(e, "catalogId", 60);
                object found = cat == null ? null : Db.Scalar(q.C, t, "SELECT id FROM exercises WHERE catalog_id = @c AND user_id = @u", Db.P("@c", cat), PU(q));
                if (found == null) found = Db.Scalar(q.C, t, "SELECT id FROM exercises WHERE name = @n AND user_id = @u", Db.P("@n", name), PU(q));
                if (found == null) found = Db.Scalar(q.C, t, "SELECT exercise_id FROM exercise_aliases WHERE alias = @n AND user_id = @u", Db.P("@n", name), PU(q));
                int id;
                if (found == null)
                {
                    id = Db.Insert(q.C, t, "INSERT INTO exercises (name, kind, archived, catalog_id, user_id) VALUES (@n, @k, 0, @c, @u)",
                        Db.P("@n", name), Db.P("@k", kind), Db.P("@c", cat), PU(q));
                    exAdded++;
                }
                else
                {
                    id = Convert.ToInt32(found);
                    if (cat != null)
                        Db.Exec(q.C, t, @"UPDATE exercises SET catalog_id = @c WHERE id = @id AND catalog_id IS NULL
                            AND NOT EXISTS (SELECT 1 FROM exercises WHERE catalog_id = @c AND user_id = @u)", Db.P("@c", cat), Db.P("@id", id), PU(q));
                }
                foreach (object a in Http.List(e, "aliases"))
                {
                    string alias = a == null ? null : Convert.ToString(a, CultureInfo.InvariantCulture).Trim();
                    if (string.IsNullOrEmpty(alias) || alias.Length > 100) continue;
                    bool taken = Db.Scalar(q.C, t, "SELECT 1 FROM exercises WHERE name = @a AND user_id = @u", Db.P("@a", alias), PU(q)) != null
                              || Db.Scalar(q.C, t, "SELECT 1 FROM exercise_aliases WHERE alias = @a AND user_id = @u", Db.P("@a", alias), PU(q)) != null;
                    if (taken) continue;
                    Db.Exec(q.C, t, "INSERT INTO exercise_aliases (exercise_id, alias, user_id) VALUES (@e, @a, @u)", Db.P("@e", id), Db.P("@a", alias), PU(q));
                    aliasAdded++;
                }
            }

            var tplIds = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            foreach (var r in Db.Rows(q.C, t, "SELECT id, name FROM templates WHERE user_id = @u", PU(q))) tplIds[(string)r["name"]] = Convert.ToInt32(r["id"]);
            foreach (object o in Http.List(b, "templates"))
            {
                var tp = Http.Obj(o, "template");
                string name = Http.Str(tp, "name", 50);
                if (name == null || tplIds.ContainsKey(name)) continue;
                int pos = Convert.ToInt32(Db.Scalar(q.C, t, "SELECT ISNULL(MAX(position), 0) + 1 FROM templates WHERE user_id = @u", PU(q)));
                int tid = Db.Insert(q.C, t, "INSERT INTO templates (name, position, archived, user_id) VALUES (@n, @p, 0, @u)", Db.P("@n", name), Db.P("@p", pos), PU(q));
                tplIds[name] = tid;
                tplAdded++;
                var names = Http.List(tp, "exercises");
                for (int i = 0; i < names.Count; i++)
                {
                    string en = Convert.ToString(names[i], CultureInfo.InvariantCulture);
                    int exId = FindOrCreateExercise(q.C, t, q.U, en, 0, null);
                    Db.Exec(q.C, t, "INSERT INTO template_exercises (template_id, exercise_id, position) VALUES (@t, @e, @p)",
                        Db.P("@t", tid), Db.P("@e", exId), Db.P("@p", i));
                }
            }

            foreach (object o in Http.List(b, "bodyWeights"))
            {
                var bwi = Http.Obj(o, "bodyWeight");
                DateTime? d = Http.ParseDate(Http.Str(bwi, "date", 10), "date");
                decimal? kg = Http.Dec(bwi, "weightKg");
                if (d == null || kg == null) continue;
                CheckRange(kg, 20, 300, "Body weight");
                UpsertBodyWeight(q.C, t, q.U, d.Value, kg.Value);
                bwAdded++;
            }

            DateTime now = DateTime.UtcNow;
            foreach (object o in Http.List(b, "workouts"))
            {
                var w = Http.Obj(o, "workout");
                string clientId = Http.Str(w, "clientId", 36);
                if (clientId != null && Db.Scalar(q.C, t, "SELECT 1 FROM workouts WHERE client_id = @c AND user_id = @u", Db.P("@c", clientId), PU(q)) != null) { wSkipped++; continue; }
                DateTime? date = Http.ParseDate(Http.Str(w, "date", 10), "date");
                if (date == null) throw new ApiException("A workout in the file has no date.");
                string tplName = Http.Str(w, "template", 50);
                object tplId = (tplName != null && tplIds.ContainsKey(tplName)) ? (object)tplIds[tplName] : null;
                decimal? bw = Http.Dec(w, "bodyWeightKg");
                int wid = Db.Insert(q.C, t, @"INSERT INTO workouts ([date], template_id, comment, body_weight_kg, client_id, created_at, updated_at, user_id)
                    VALUES (@d, @t, @c, @bw, @cid, @now, @now, @u)",
                    Db.P("@d", date.Value), Db.P("@t", tplId), Db.P("@c", Http.Str(w, "comment", 4000)), Db.P("@bw", bw),
                    Db.P("@cid", clientId), Db.P("@now", now), PU(q));
                if (bw != null) UpsertBodyWeight(q.C, t, q.U, date.Value, bw.Value);
                wAdded++;

                var exs = Http.List(w, "exercises");
                for (int i = 0; i < exs.Count; i++)
                {
                    var e = Http.Obj(exs[i], "exercise");
                    string name = Http.Str(e, "name", 100);
                    if (name == null) throw new ApiException("An exercise in the file has no name.");
                    int exId = FindOrCreateExercise(q.C, t, q.U, name, Http.Int(e, "kind") ?? 0, Http.Str(e, "catalogId", 60));
                    int weId = Db.Insert(q.C, t, @"INSERT INTO workout_exercises (workout_id, exercise_id, position, comment, next_target)
                        VALUES (@w, @e, @p, @c, @n)",
                        Db.P("@w", wid), Db.P("@e", exId), Db.P("@p", i), Db.P("@c", Http.Str(e, "comment", 4000)), Db.P("@n", Http.Str(e, "nextTarget", 200)));
                    var sets = Http.List(e, "sets");
                    for (int j = 0; j < sets.Count; j++)
                    {
                        var s = Http.Obj(sets[j], "set");
                        decimal? reps = Http.Dec(s, "reps");
                        int? dur = Http.Int(s, "durationSec");
                        if (reps == null && dur == null) continue;
                        Db.Exec(q.C, t, @"INSERT INTO sets (workout_exercise_id, position, weight_kg, reps, duration_sec, note, rest_sec, form_broke)
                            VALUES (@we, @p, @w, @r, @d, @n, @rs, @f)",
                            Db.P("@we", weId), Db.P("@p", j), Db.P("@w", Http.Dec(s, "weightKg")), Db.P("@r", reps), Db.P("@d", dur),
                            Db.P("@n", Http.Str(s, "note", 200)), Db.P("@rs", Http.Int(s, "restSec")), Db.P("@f", Http.Bool(s, "formBroke")));
                        setsAdded++;
                    }
                }
            }
            t.Commit();
        }

        var res = D();
        res["exercisesAdded"] = exAdded; res["aliasesAdded"] = aliasAdded; res["templatesAdded"] = tplAdded;
        res["workoutsAdded"] = wAdded; res["workoutsSkipped"] = wSkipped; res["setsAdded"] = setsAdded; res["bodyWeightsAdded"] = bwAdded;
        return res;
    }
}
