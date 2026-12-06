# FORM — Personal workout journal

A free, installable workout tracker. Log weights and reps, generate editable workout plans, and see your progress over time. No app account, subscriptions, or backend.

## Install on your phone

1. Open the published GitHub Pages address in Safari on iPhone.
2. Tap Share → Add to Home Screen. Leave Open as Web App enabled when shown.
3. Open FORM from its Home Screen icon while online once.
4. In Settings, wait for **Ready for offline workouts**. You can then use it without a connection.

On Android, use your browser's Install app or Add to Home screen option.

## Your data

The public app starts with an empty journal and exercise templates with zero-weight placeholders. Set your own starting weights or restore a FORM backup from Settings. Only completed sets appear in history and charts.

Workouts and unfinished sessions are stored in localStorage on the device, scoped to this app's address. They are not uploaded to GitHub or a server. There is no cross-device sync. Clearing website data or removing the app may erase your journal. Export backups regularly, before moving phones, and before changing the app's address.

A personal backup is intentionally not included in this repository. Import files through Settings → Restore backup. The importer validates the data and asks before replacing the journal. If moving from a browser tab to the installed app, export from the original and restore in the installed app if your history does not appear.

## Features

- Quick weight/rep entry, completed-set checks, rest timer, and session notes.
- Pull, lower-body, full-body, and custom sessions.
- Targets based on the latest completed sets, with optional extra-rep targets.
- Standalone runs, plus optional runs attached to strength workouts; distance, time, and pace.
- Validated weekly local safety copy with recovery if the primary save is corrupted.
- Weight, rep, and volume charts; session history and repeat workouts.
- Pound/kilogram conversion and backup export/restore.
- Offline app shell and local system fonts, with no third-party scripts or analytics.

Rest timers keep their deadline when the app is suspended; there are no background notifications. Plans are editable log-based targets, not an AI coaching service.

## GitHub Pages setup

In this repository, choose **Settings → Pages → Deploy from a branch → main → /(root) → Save**. The app uses relative asset paths and works at a project URL. There is no build step or dependency installation. Keep `.nojekyll` in the root.

Updates are cached as a complete release. Close all FORM windows and reopen while connected to activate a waiting version. When changing app files, increment the cache version in `sw.js`.
