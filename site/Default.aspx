<%@ Page Language="C#" AutoEventWireup="false" EnableViewState="false" EnableSessionState="false" %>
<script runat="server">
    // The page is the same for everyone; the app shows the login screen when the API says nobody is logged in.
    protected override void OnInit(EventArgs e)
    {
        base.OnInit(e);
        Http.NoCache(Response);
    }

    // Cache-busting version for assets: the file's last change time.
    protected string V(string path)
    {
        string full = Server.MapPath("~/" + path);
        return System.IO.File.Exists(full) ? System.IO.File.GetLastWriteTimeUtc(full).Ticks.ToString() : "0";
    }
</script>
<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f6f6f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151614" media="(prefers-color-scheme: dark)">
<title>Gym</title>
<link rel="icon" href="/favicon.ico?v=<%= V("favicon.ico") %>" sizes="48x48">
<link rel="icon" href="/assets/logo.svg?v=<%= V("assets/logo.svg") %>" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=<%= V("apple-touch-icon.png") %>">
<meta name="apple-mobile-web-app-title" content="Gym">
<link rel="stylesheet" href="/assets/app.css?v=<%= V("assets/app.css") %>">
</head>
<body>
<div id="app" class="app">
  <div class="head">
    <header class="topbar">
      <div class="brand">
        <img class="brand-logo" src="/assets/logo.svg?v=<%= V("assets/logo.svg") %>" width="28" height="28" alt="">
        <h1 id="view-title" class="topbar-title">Gym</h1>
      </div>
      <div class="lang" role="group" aria-label="Language">
        <button type="button" data-lang="tr">TR</button>
        <button type="button" data-lang="en">EN</button>
      </div>
    </header>
    <nav class="tabbar" aria-label="Sections">
      <button type="button" data-tab="log"></button>
      <button type="button" data-tab="history"></button>
      <button type="button" data-tab="stats"></button>
      <button type="button" data-tab="export"></button>
    </nav>
  </div>
  <div id="banner" class="banner" hidden></div>
  <main id="main" class="main" tabindex="-1"></main>
</div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script src="/assets/exercises.js?v=<%= V("assets/exercises.js") %>"></script>
<script src="/assets/app.js?v=<%= V("assets/app.js") %>"></script>
</body>
</html>
