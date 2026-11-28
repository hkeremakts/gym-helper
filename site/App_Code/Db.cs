using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

/// <summary>All database access. Every statement is parameterised. Tables are created on first use.</summary>
public static class Db
{
    static readonly object SchemaLock = new object();
    static bool schemaReady;

    public static SqlConnection Open()
    {
        if (!Settings.IsConfigured) throw new ApiException(500, "The site is not configured yet (App_Data\\settings.config is missing or incomplete).");
        SqlConnection c = new SqlConnection(Settings.ConnectionString);
        c.Open();
        EnsureSchema(c);
        return c;
    }

    public static SqlParameter P(string name, object value)
    {
        return new SqlParameter(name, value ?? DBNull.Value);
    }

    static SqlCommand Cmd(SqlConnection c, SqlTransaction t, string sql, SqlParameter[] ps)
    {
        SqlCommand cmd = new SqlCommand(sql, c, t);
        cmd.CommandTimeout = 30;
        if (ps != null) foreach (SqlParameter p in ps) cmd.Parameters.Add(p);
        return cmd;
    }

    public static int Exec(SqlConnection c, SqlTransaction t, string sql, params SqlParameter[] ps)
    {
        using (SqlCommand cmd = Cmd(c, t, sql, ps)) return cmd.ExecuteNonQuery();
    }

    public static object Scalar(SqlConnection c, SqlTransaction t, string sql, params SqlParameter[] ps)
    {
        using (SqlCommand cmd = Cmd(c, t, sql, ps))
        {
            object o = cmd.ExecuteScalar();
            return (o is DBNull) ? null : o;
        }
    }

    /// <summary>Runs an INSERT and returns the new identity value.</summary>
    public static int Insert(SqlConnection c, SqlTransaction t, string sql, params SqlParameter[] ps)
    {
        return Convert.ToInt32(Scalar(c, t, sql + "; SELECT CAST(SCOPE_IDENTITY() AS INT);", ps));
    }

    public static List<Dictionary<string, object>> Rows(SqlConnection c, SqlTransaction t, string sql, params SqlParameter[] ps)
    {
        List<Dictionary<string, object>> list = new List<Dictionary<string, object>>();
        using (SqlCommand cmd = Cmd(c, t, sql, ps))
        using (SqlDataReader r = cmd.ExecuteReader())
        {
            while (r.Read())
            {
                Dictionary<string, object> row = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
                for (int i = 0; i < r.FieldCount; i++) row[r.GetName(i)] = r.IsDBNull(i) ? null : r.GetValue(i);
                list.Add(row);
            }
        }
        return list;
    }

    /// <summary>Comma-separated list of integers for an IN (...) clause. Only ever built from ints.</summary>
    public static string IdList(IEnumerable<int> ids)
    {
        List<string> parts = new List<string>();
        foreach (int id in ids) parts.Add(id.ToString(System.Globalization.CultureInfo.InvariantCulture));
        return parts.Count == 0 ? "0" : string.Join(",", parts.ToArray());
    }

    static void EnsureSchema(SqlConnection c)
    {
        if (schemaReady) return;
        lock (SchemaLock)
        {
            if (schemaReady) return;
            foreach (string sql in Schema) Exec(c, null, sql);
            schemaReady = true;
        }
    }

    // SQL Server 2014 syntax only (no DROP IF EXISTS, no CREATE OR ALTER).
    static readonly string[] Schema = new string[]
    {
        @"IF OBJECT_ID('dbo.devices') IS NULL CREATE TABLE dbo.devices (
            id INT IDENTITY PRIMARY KEY,
            label NVARCHAR(50) NOT NULL,
            token_hash CHAR(64) NOT NULL UNIQUE,
            created_at DATETIME2 NOT NULL,
            last_seen_at DATETIME2 NULL)",

        @"IF OBJECT_ID('dbo.exercises') IS NULL CREATE TABLE dbo.exercises (
            id INT IDENTITY PRIMARY KEY,
            name NVARCHAR(100) NOT NULL UNIQUE,
            kind TINYINT NOT NULL DEFAULT 0,
            archived BIT NOT NULL DEFAULT 0)",

        @"IF OBJECT_ID('dbo.exercise_aliases') IS NULL CREATE TABLE dbo.exercise_aliases (
            id INT IDENTITY PRIMARY KEY,
            exercise_id INT NOT NULL REFERENCES dbo.exercises(id) ON DELETE CASCADE,
            alias NVARCHAR(100) NOT NULL UNIQUE)",

        @"IF OBJECT_ID('dbo.templates') IS NULL CREATE TABLE dbo.templates (
            id INT IDENTITY PRIMARY KEY,
            name NVARCHAR(50) NOT NULL UNIQUE,
            position INT NOT NULL DEFAULT 0,
            archived BIT NOT NULL DEFAULT 0)",

        @"IF OBJECT_ID('dbo.template_exercises') IS NULL CREATE TABLE dbo.template_exercises (
            id INT IDENTITY PRIMARY KEY,
            template_id INT NOT NULL REFERENCES dbo.templates(id) ON DELETE CASCADE,
            exercise_id INT NOT NULL REFERENCES dbo.exercises(id),
            position INT NOT NULL)",

        @"IF OBJECT_ID('dbo.workouts') IS NULL CREATE TABLE dbo.workouts (
            id INT IDENTITY PRIMARY KEY,
            [date] DATE NOT NULL,
            template_id INT NULL REFERENCES dbo.templates(id),
            comment NVARCHAR(MAX) NULL,
            body_weight_kg DECIMAL(5,2) NULL,
            started_at DATETIME2 NULL,
            ended_at DATETIME2 NULL,
            client_id CHAR(36) NULL,
            created_at DATETIME2 NOT NULL,
            updated_at DATETIME2 NOT NULL)",

        // (The former global unique indexes on workouts.client_id and exercises.catalog_id were replaced by
        //  per-user ones in the accounts migration below; they must not be re-created here.)

        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ix_workouts_date')
            CREATE INDEX ix_workouts_date ON dbo.workouts([date])",

        @"IF OBJECT_ID('dbo.workout_exercises') IS NULL CREATE TABLE dbo.workout_exercises (
            id INT IDENTITY PRIMARY KEY,
            workout_id INT NOT NULL REFERENCES dbo.workouts(id) ON DELETE CASCADE,
            exercise_id INT NOT NULL REFERENCES dbo.exercises(id),
            position INT NOT NULL,
            comment NVARCHAR(MAX) NULL,
            next_target NVARCHAR(200) NULL)",

        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ix_we_exercise')
            CREATE INDEX ix_we_exercise ON dbo.workout_exercises(exercise_id)",

        @"IF OBJECT_ID('dbo.sets') IS NULL CREATE TABLE dbo.sets (
            id INT IDENTITY PRIMARY KEY,
            workout_exercise_id INT NOT NULL REFERENCES dbo.workout_exercises(id) ON DELETE CASCADE,
            position INT NOT NULL,
            weight_kg DECIMAL(6,2) NULL,
            reps DECIMAL(4,1) NULL,
            duration_sec INT NULL,
            note NVARCHAR(200) NULL,
            rest_sec INT NULL,
            form_broke BIT NOT NULL DEFAULT 0)",

        @"IF OBJECT_ID('dbo.app_state') IS NULL CREATE TABLE dbo.app_state (
            [key] NVARCHAR(50) PRIMARY KEY,
            [value] NVARCHAR(200) NOT NULL)",

        // Link to the built-in catalog (assets/exercises.js); one user exercise per catalog entry.
        @"IF COL_LENGTH('dbo.exercises', 'catalog_id') IS NULL ALTER TABLE dbo.exercises ADD catalog_id NVARCHAR(60) NULL",

        // Body weight history: one value per day, kept separately from workouts.
        @"IF OBJECT_ID('dbo.body_weights') IS NULL CREATE TABLE dbo.body_weights (
            id INT IDENTITY PRIMARY KEY,
            [date] DATE NOT NULL UNIQUE,
            weight_kg DECIMAL(5,2) NOT NULL,
            updated_at DATETIME2 NOT NULL)",

        // One-time copy of body weights that were saved on workouts before the history table existed.
        @"IF NOT EXISTS (SELECT 1 FROM dbo.app_state WHERE [key] = 'bw_backfilled')
          BEGIN
            INSERT INTO dbo.body_weights ([date], weight_kg, updated_at)
              SELECT w.[date], MAX(w.body_weight_kg), SYSUTCDATETIME() FROM dbo.workouts w
              WHERE w.body_weight_kg IS NOT NULL
                AND NOT EXISTS (SELECT 1 FROM dbo.body_weights b WHERE b.[date] = w.[date])
              GROUP BY w.[date];
            INSERT INTO dbo.app_state ([key], [value]) VALUES ('bw_backfilled', '1');
          END",

        // ===== Accounts (PLAN section 15). Each statement is its own batch, so a column added in one
        // step can be used by the next. Every step is guarded and safe to run again.
        @"IF OBJECT_ID('dbo.users') IS NULL CREATE TABLE dbo.users (
            id INT IDENTITY PRIMARY KEY,
            username NVARCHAR(24) NULL,
            pin_hash NVARCHAR(200) NULL,
            is_owner BIT NOT NULL DEFAULT 0,
            failed_count INT NOT NULL DEFAULT 0,
            locked_until DATETIME2 NULL,
            created_at DATETIME2 NOT NULL)",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_users_username')
            CREATE UNIQUE INDEX ux_users_username ON dbo.users(username) WHERE username IS NOT NULL",

        @"IF OBJECT_ID('dbo.sessions') IS NULL CREATE TABLE dbo.sessions (
            id INT IDENTITY PRIMARY KEY,
            user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
            token_hash CHAR(64) NOT NULL UNIQUE,
            label NVARCHAR(80) NULL,
            created_at DATETIME2 NOT NULL,
            last_seen_at DATETIME2 NULL)",

        // kind 0 = invite for a new account, 1 = link that logs a new device into an existing account
        @"IF OBJECT_ID('dbo.invites') IS NULL CREATE TABLE dbo.invites (
            id INT IDENTITY PRIMARY KEY,
            token_hash CHAR(64) NOT NULL UNIQUE,
            kind TINYINT NOT NULL,
            user_id INT NULL REFERENCES dbo.users(id),
            created_by INT NULL,
            created_at DATETIME2 NOT NULL,
            expires_at DATETIME2 NOT NULL,
            used_at DATETIME2 NULL,
            used_by INT NULL)",

        @"IF OBJECT_ID('dbo.user_state') IS NULL CREATE TABLE dbo.user_state (
            user_id INT NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
            [key] NVARCHAR(50) NOT NULL,
            [value] NVARCHAR(200) NOT NULL,
            PRIMARY KEY (user_id, [key]))",

        @"IF COL_LENGTH('dbo.exercises', 'user_id') IS NULL ALTER TABLE dbo.exercises ADD user_id INT NULL",
        @"IF COL_LENGTH('dbo.exercise_aliases', 'user_id') IS NULL ALTER TABLE dbo.exercise_aliases ADD user_id INT NULL",
        @"IF COL_LENGTH('dbo.templates', 'user_id') IS NULL ALTER TABLE dbo.templates ADD user_id INT NULL",
        @"IF COL_LENGTH('dbo.workouts', 'user_id') IS NULL ALTER TABLE dbo.workouts ADD user_id INT NULL",
        @"IF COL_LENGTH('dbo.body_weights', 'user_id') IS NULL ALTER TABLE dbo.body_weights ADD user_id INT NULL",

        // Existing data (from before accounts) belongs to an owner account; it chooses its username + PIN on the next visit.
        @"IF NOT EXISTS (SELECT 1 FROM dbo.users)
            AND (EXISTS (SELECT 1 FROM dbo.devices) OR EXISTS (SELECT 1 FROM dbo.exercises) OR EXISTS (SELECT 1 FROM dbo.workouts))
            INSERT INTO dbo.users (username, pin_hash, is_owner, created_at) VALUES (NULL, NULL, 1, SYSUTCDATETIME())",
        @"DECLARE @o INT = (SELECT TOP 1 id FROM dbo.users WHERE is_owner = 1 ORDER BY id);
          IF @o IS NOT NULL
          BEGIN
            UPDATE dbo.exercises SET user_id = @o WHERE user_id IS NULL;
            UPDATE dbo.templates SET user_id = @o WHERE user_id IS NULL;
            UPDATE dbo.workouts SET user_id = @o WHERE user_id IS NULL;
            UPDATE dbo.body_weights SET user_id = @o WHERE user_id IS NULL;
          END",
        @"UPDATE a SET a.user_id = e.user_id FROM dbo.exercise_aliases a JOIN dbo.exercises e ON e.id = a.exercise_id WHERE a.user_id IS NULL",

        // Enrolled devices keep working: their cookies become sessions of the owner.
        @"IF NOT EXISTS (SELECT 1 FROM dbo.app_state WHERE [key] = 'devices_migrated')
          BEGIN
            DECLARE @o INT = (SELECT TOP 1 id FROM dbo.users WHERE is_owner = 1 ORDER BY id);
            IF @o IS NOT NULL
              INSERT INTO dbo.sessions (user_id, token_hash, label, created_at, last_seen_at)
                SELECT @o, d.token_hash, d.label, d.created_at, d.last_seen_at FROM dbo.devices d
                WHERE NOT EXISTS (SELECT 1 FROM dbo.sessions s WHERE s.token_hash = d.token_hash);
            IF @o IS NOT NULL
              INSERT INTO dbo.user_state (user_id, [key], [value])
                SELECT @o, [key], [value] FROM dbo.app_state WHERE [key] = 'last_export_at';
            INSERT INTO dbo.app_state ([key], [value]) VALUES ('devices_migrated', '1');
          END",

        // Uniqueness becomes per user: drop the old global UNIQUE constraints (their names were generated).
        @"IF NOT EXISTS (SELECT 1 FROM dbo.app_state WHERE [key] = 'accounts_unique_v1')
          BEGIN
            DECLARE @sql NVARCHAR(MAX) = N'';
            SELECT @sql = @sql + N'ALTER TABLE dbo.' + QUOTENAME(OBJECT_NAME(kc.parent_object_id)) + N' DROP CONSTRAINT ' + QUOTENAME(kc.name) + N';'
              FROM sys.key_constraints kc
              WHERE kc.type = 'UQ' AND kc.parent_object_id IN
                (OBJECT_ID('dbo.exercises'), OBJECT_ID('dbo.exercise_aliases'), OBJECT_ID('dbo.templates'), OBJECT_ID('dbo.body_weights'));
            IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_workouts_client_id') SET @sql = @sql + N'DROP INDEX ux_workouts_client_id ON dbo.workouts;';
            IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_exercises_catalog_id') SET @sql = @sql + N'DROP INDEX ux_exercises_catalog_id ON dbo.exercises;';
            EXEC sp_executesql @sql;
            INSERT INTO dbo.app_state ([key], [value]) VALUES ('accounts_unique_v1', '1');
          END",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_ex_user_name')
            CREATE UNIQUE INDEX ux_ex_user_name ON dbo.exercises(user_id, name) WHERE user_id IS NOT NULL",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_ex_user_catalog')
            CREATE UNIQUE INDEX ux_ex_user_catalog ON dbo.exercises(user_id, catalog_id) WHERE user_id IS NOT NULL AND catalog_id IS NOT NULL",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_alias_user')
            CREATE UNIQUE INDEX ux_alias_user ON dbo.exercise_aliases(user_id, alias) WHERE user_id IS NOT NULL",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_tpl_user_name')
            CREATE UNIQUE INDEX ux_tpl_user_name ON dbo.templates(user_id, name) WHERE user_id IS NOT NULL",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_bw_user_date')
            CREATE UNIQUE INDEX ux_bw_user_date ON dbo.body_weights(user_id, [date]) WHERE user_id IS NOT NULL",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ux_workouts_user_client')
            CREATE UNIQUE INDEX ux_workouts_user_client ON dbo.workouts(user_id, client_id) WHERE user_id IS NOT NULL AND client_id IS NOT NULL",
        @"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'ix_workouts_user_date')
            CREATE INDEX ix_workouts_user_date ON dbo.workouts(user_id, [date])",

        // Repair device names saved while Auth.cs had a raw middle dot (IIS read it as "\u00C2\u00B7").
        // Regular string on purpose: C# sources stay ASCII, because IIS compiles them with the Windows code page.
        "UPDATE dbo.sessions SET label = REPLACE(label, N'\u00C2\u00B7', N'\u00B7') WHERE label LIKE N'%\u00C2\u00B7%'"
    };
}
