# Green Plate

A local food-waste tracking application with a responsive interface, a Node.js HTTP backend and persistent SQLite storage. The initial demo workspace contains the supplied weekly menu and synthetic measurements, feedback and attendance.

## Run locally

Install Node.js 24 or newer. From this directory run

    node server.js

Open http://localhost:3000. No package installation is required. Stop the process with Ctrl+C.

To run the automated checks

    node --test test.js

## Configuration

Environment variables are read by the server process.

- PORT defaults to 3000.
- DATA_DIR defaults to the data directory beside server.js.
- DEMO_SEED defaults to 1. Set it to 0 to skip demo initialization on a new database.

For example, in PowerShell

    $env:PORT = '3000'
    $env:DATA_DIR = './data'
    $env:DEMO_SEED = '1'
    node server.js

The database is created on first start. Demo initialization runs only when there are no facilities. A new facility created in Settings receives the supplied menu and starts with no measurements. Existing data remains on disk across restarts.

## Available workflows

- Dashboard with date and meal filters, measured totals, trend grouping and meal breakdown.
- Daily menu with weekly editing, creation and deletion.
- Food measurement entry, reconciliation checks, corrections and revision history in SQLite.
- Feedback, participant-reference duplicate prevention and QR link downloads.
- Attendance intentions and portion preferences.
- Analytics, rule-based recommendations, goals, threshold alerts and improvement logs.
- Weekly and monthly reports with CSV, PDF and print output.
- Dark mode and PWA manifest, icons and application-shell caching.

QR codes encode the current origin, facility, date and meal. A localhost URL is only reachable on the computer running the server. Phone scanning requires a reachable hosted origin. PWA installation depends on browser support and a secure origin such as HTTPS or localhost. Saving records requires a connection to the server.

## Measurement definitions

Prepared = served + kitchen leftovers. Plate waste is included in served food. Kitchen leftovers + plate waste = recovered + disposed + composted. Consumed = served minus plate waste. Waste generated = disposed + composted. Recovery is excluded from waste. Waste percentage = waste generated / prepared times 100. The cost estimate uses the per-kilogram cost entered with each measurement. Headcounts are recorded separately from preferences.

## Deploy online

1. Put this folder in a GitHub repository.
2. On a host that runs Dockerfiles (Render, Railway, Fly.io), create a service from the repository.
3. Attach a persistent disk or volume mounted at /data. Without it, records are lost on redeploy.
4. Set STAFF_PASSWORD (10+ characters). Set DEMO_SEED=0 to start without sample data, then sign in and create your facility in Settings.
5. Open the HTTPS address the host gives you. Run a single instance only.

Students can view the menu and submit feedback and attendance. Everything else needs the staff password.

Limits: staff share one password; participant references are not verified, so people can submit under made-up references; there is no rate limit on student submissions. Sessions end when the server restarts.

## Backup

Stop the server and copy the SQLite database in DATA_DIR to a separate backup location. Restore the copy to the same location while the server is stopped. Keep backups according to your institution's retention requirements.

## Files

- server.js and schema.sql contain the HTTP backend and relational schema.
- seed.js contains the menu and synthetic demo data.
- app.js and style.css contain the browser interface.
- qr.js generates QR graphics locally.
- manifest.webmanifest, sw.js and icons support the installable application shell.
- test.js exercises data workflows, calculations and view rendering using a temporary database.
