<h1 align="center">🧹 SenderSweep</h1>
<p align="center"><b>Delete or archive every email from a sender in Gmail — in one click.</b><br>
The fastest way to bulk-clean your inbox by sender. Private by design. Free and open source.</p>

---

## Your inbox isn't messy. It's the same senders, over and over.

Newsletters. Promotions. Notifications. Receipts. You clear one email, and twenty more from the same sender are waiting.

**SenderSweep ends that.** Open any email, click the icon, and every message from that sender is archived or sent to Trash. No searching. No selecting. No wasted afternoon.

> **Open email → Click icon → Sender gone.**

## ✨ Features

| | |
|---|---|
| ⚡ **One-click bulk cleanup** | Removes all emails from a sender, not just the visible page |
| 🎯 **Sender-precise** | Targets only the address you're viewing |
| 🛡️ **Safe by default** | Archive is the default; Delete goes to Trash (recoverable for 30 days) |
| 🧠 **Context-aware** | Acts only on an opened or selected Gmail email, and tells you what to do otherwise |
| 🔒 **100% private** | Runs entirely in your browser. No servers, no analytics, no tracking |
| 🪶 **Lightweight** | Two permissions, zero dependencies, open source |

## 🚀 How it works

1. **Open** an email in Gmail (or tick one in your list).
2. **Click** the SenderSweep icon.
3. **Done.** SenderSweep finds every email from that sender, archives or deletes them, and returns you to your inbox.

Pick Archive or Delete any time: right-click the icon → **Options**.

## 📥 Install

**From source (developer mode):**
1. Download or clone this repo.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the project folder.
4. Pin the icon, open Gmail, sweep.

*Chrome Web Store listing: coming soon.*

## ❓ FAQ

**Can I undo a sweep?** Archived emails live in *All Mail*. Deleted emails sit in *Trash* for 30 days.

**Does it read my emails?** No. It reads only the sender address on the page you're viewing to run a Gmail search. Nothing is stored or sent anywhere. See [PRIVACY.md](PRIVACY.md).

**Nothing happened when I clicked?** Open or select an email in Gmail first; SenderSweep only acts on the sender you are viewing.

**Does it work with Google Workspace accounts?** It works with the standard Gmail web interface at `mail.google.com`.

## ⚠️ Limitations

Built for the standard Gmail web UI in English. Gmail can change its markup; selectors are isolated in `src/content.js` for quick fixes. Matching is by exact sender address.

## 🗺️ Roadmap

Undo toast · "never sweep" allow-list · domain-wide sweep · multi-language Gmail

## 🤝 Contributing

Issues and PRs welcome. If Gmail changes and something breaks, open an issue with your Chrome version.

## 📄 License

[MIT](LICENSE) — free to use, modify, and share.

<sub>Keywords: bulk delete Gmail emails by sender, delete all emails from sender, archive all emails from sender, Gmail cleaner, inbox cleanup, Chrome extension.</sub>
