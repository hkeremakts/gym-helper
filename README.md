# gym-helper

A small, invite-only workout tracker for your phone. People join through a one-time invite link,
choose a username and a 4-digit PIN, and stay logged in on that device for about a year. The PIN is
only needed on a new device. Everyone's data is separate.

Built for ASP.NET (.NET Framework 4.8) on IIS — for example a Plesk for Windows hosting plan — with
SQL Server. No build step: IIS compiles the C# files on the first request, so deploying is just
copying files (or pushing to a Git repo that the hosting pulls from).

## Features

- Log workouts with one row per set (weight × reps, reps only, or time), prefilled from last time
- Built-in catalog of ~230 gym and calisthenics exercises (English + Turkish) with forgiving search:
  abbreviations (`lat`, `db`, `ohp`, `rdl`), Turkish letters typed either way, one-letter typos.
  Each exercise exists once; your own exercises are linked to their catalog entry
- Optional templates (e.g. A / B); without one it is a "custom workout"
- Last time's sets, comment and your "next time" target under each exercise
- "Form broke" mark per set, a small ↑ when a set beats last time
- Workout duration and optional body weight
- Works with bad signal: saves are queued on the phone and sent later
- History, per-exercise history, and a few plain statistics
- **Copy for Claude:** formats the chosen workouts and your question as text to paste into a chat
- Turkish and English, switchable at the top
- JSON backup download
- **Import your old notes:** copy a ready-made prompt, paste it and your notes into any AI chatbot,
  paste the answer back, check the preview and import
- Starting programs for new accounts (full body, upper/lower, push/pull/legs, beginner calisthenics)

## Accounts

- **Invite:** the owner creates a one-time link (valid 7 days) under **Tools → Users**.
- **Another device:** **Tools → Account → Add another device** makes a one-time link (24 hours), or
  log in with username + PIN.
- **Forgotten PIN:** the owner makes a recovery link for that user; it logs one device in, and the
  PIN can then be changed under **Tools → Account**.
- **Wrong PINs:** 5 wrong tries lock the account for 15 minutes, 10 for an hour, every 5 more for a
  day. The owner sees a warning and can unlock.
- Logins are cookies (`HttpOnly`, `Secure`, `SameSite=Lax`); PINs are stored as PBKDF2 hashes.
## Setup

1. **Database:** create an empty SQL Server database and a user for it. The tables are created
   automatically on first use.
2. **Files:** deploy the repo and point the site's document root at the `site/` folder.
3. **Settings:** on the server, copy `site/App_Data/settings.example.config` to
   `site/App_Data/settings.config` and fill in:
   - `ConnectionString` — your database connection string
   - `EnrollKey` — a long random secret (64 hex characters)
   This file is in `.gitignore` and must never be committed.
4. **Owner account:** open `https://your-site/enroll.ashx?key=YOUR_ENROLL_KEY` once. It creates the
   owner account (or logs this browser into it) and asks for a username and PIN.
5. **Close the owner link:** set `EnrollOpen` to `false`. Invite everyone else from **Tools → Users**.

A login belongs to one browser: Safari and Chrome on the same phone are two devices, and private
windows forget the login when closed. Remove lost devices under **Tools → Account**.

Before using it for real, set `customErrors mode="On"` in `site/web.config`.

## Try the interface without a server

```
python3 tools/serve-local.py
```

Then open <http://localhost:8080>. On localhost the page uses `site/assets/mock.js`, an in-memory fake
API with made-up data (user `demo`, PIN `1234`). Add `?reset` to the URL to start over,
`?reset=loggedout` to start at the login screen, or `?reset=migrated` to see the first visit of an
existing owner without a username.

## Layout

```
site/
  Default.aspx      app page (login screens are part of the app)
  api.ashx          JSON API: api.ashx?r=<route>
  enroll.ashx       owner link (?key=EnrollKey)
  App_Code/         C# (compiled by IIS): Api, ApiAccount, Auth, Db, Http, Settings
  App_Data/         settings.config lives here on the server (never in git)
  assets/           app.js, app.css, mock.js (demo mode only)
tools/serve-local.py
```

## License

MIT
