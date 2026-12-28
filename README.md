# LumiLauncher

<img src="https://i.imgur.com/ZrNcLTc.png" alt="F.A.Y.E.">

A simple launcher for [Lumiverse](https://lumiverse.chat) — no terminal required!

Instead of opening PowerShell every time, just double-click LumiLauncher. It handles starting, stopping, and updating Lumiverse for you, and shows plain-English messages instead of raw error codes.

---

## Download

Grab the latest installer from the [Releases](https://github.com/bumyann/LumiLauncher/releases) page. Install it, open it, done.

---

## Requirements
- [Lumiverse](https://lumiverse.chat/guides/getting-started/installation/) already cloned/installed on your machine
- [Git for Windows](https://git-scm.com/download/win) — only needed if you want to pull Lumiverse updates from inside the launcher

---

## First-time setup

If you've never run Lumiverse before, LumiLauncher will automatically open a terminal tab when you click Launch. Just follow the prompts — type your password, create your account, and let it finish. After that, every launch is one click.

If Lumiverse is already set up, it'll just start normally.

---

## Features

- **One-click launch** — starts Lumiverse and warns if port 7860 is already occupied
- **Human-readable errors** — tells you what went wrong and how to fix it, in plain English
- **Built-in terminal** — handles first-time setup wizard, passwords, and interactive prompts
- **Lumiverse updates** — pull the latest commits (main or staging branch) from the Updates tab
- **Auto-updating** — the launcher updates itself silently in the background
- **System tray** — minimise to tray to keep Lumiverse running without a window open
- **Open in browser** button once Lumiverse is running

---

## First launch

1. Install LumiLauncher from the `.exe` installer
2. Open it and go to **⚙ Settings**
3. Set your Lumiverse folder path (e.g. `C:\Users\you\Lumiverse`)
4. Click **Launch**

---

## Running commands

Open **PowerShell** on the desktop to run commands such as `git status` in your configured Lumiverse folder. You can do this even when Lumiverse is stopped. Switching tabs keeps your session alive. Type `exit` and select the tab again to start a fresh session after changing folders. The **Terminal** tab stays connected to Lumiverse for setup and prompts. Remote clients cannot use the desktop shell.

## Remote status

With remote access enabled, the dashboard reports on the Lumiverse process started by this launcher. The host checks for an HTTP response on port 7860 every five seconds. **Unresponsive** means the process is present but the web check failed. During first-time setup, check the Terminal for pending prompts. **Disconnected** means the phone lost contact with LumiLauncher and the server state is unknown. Returning to the tab requests a fresh status.

Keep the remote link private. Use a trusted network such as Tailscale. If Tailscale is unavailable, the launcher can listen on all interfaces. Avoid exposing the dashboard to the public internet.

## Error messages explained

| What you see | What it means |
|---|---|
| Port 7860 is occupied | Check for another instance or service using that port. Close it yourself if appropriate, then retry. |
| Select a Lumiverse folder | Choose the folder containing `start.ps1` in Settings. |
| 💥 Lumiverse crashed | An extension or config error caused a crash. Check any extensions you recently changed. |
| 🔔 Update available — N commits behind | There's a Lumiverse update ready. Go to the Updates tab to pull it. |
| ❌ Git not found | Install [Git for Windows](https://git-scm.com/download/win) to use the update feature. |

---

## License

MIT — made by [bumyann](https://github.com/bumyann)
