# LumiLauncher changelog

<!-- Add new releases above the previous one. Use the same title and body on GitHub.
Pick a playful Vx.y.z — Title tied to the update. Open with one casual line.
Use relevant sections like Security, New, Fixed and Updated. Bold feature names,
explain what users experienced and what changed, and include a concrete example when useful. -->

## V1.2.2 — Is It Running or Is My Phone Lying?

A proper PowerShell tab + a little less guesswork when you're checking on Lumiverse from bed!

### New

- **PowerShell tab** — to the person who asked how to run Git commands after first-time setup, this one's for you! Open PowerShell on your PC and you're already in your Lumiverse folder. Try `git status` even with the server stopped. Switch tabs and your session stays open.
- **Server health checks** — LumiLauncher now checks whether Lumiverse responds on port 7860 every five seconds while it's running. If the process is still there but the web server stops answering, you'll see “Lumiverse is not responding.”

### Fixed

- **The dashboard could lie to you after a nap.** Locking your phone could leave you staring at an old green dot. When you come back, the dashboard reconnects and asks for a fresh status.
- **Lost connection?** You'll see “Status unknown” and the controls will stay disabled until your phone hears back from LumiLauncher. Now you can tell when it's the connection acting up.
- **Port 7860 already taken?** The launcher used to try to kill whatever was using it. Now it warns you and lets you decide what to close.

### Updated

- The terminal now comes bundled with LumiLauncher, so you can open it even when the internet's down. The original **Terminal** tab still handles setup and server prompts. The independent shell stays desktop-only.
- Bumped Electron to 43.10.1, electron-updater to 6.8.11 and ws to 8.23.4.
