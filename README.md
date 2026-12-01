# 🧹 SenderSweep — One-Click Gmail Cleanup

**Stop deleting the same sender one email at a time.** Open any email, click the icon, and every message from that sender is archived or trashed. Inbox zero, minus the busywork.

## Why you'll love it
- ⚡ **One click.** No searching, no selecting, no menus.
- 🎯 **Precise.** Sweeps only the sender you're looking at.
- 🛡️ **Safe by default.** Archive is the default; Delete moves to Trash (recoverable for 30 days).
- 🔒 **Private by design.** Runs 100% in your browser. No servers, no tracking. See [PRIVACY.md](PRIVACY.md).
- 🪶 **Featherweight.** Two permissions. Zero dependencies.

## How it works
1. Open an email in Gmail (or tick one in your list).
2. Click the SenderSweep icon. The icon is greyed out anywhere else.
3. SenderSweep searches `from:<sender>`, selects every match, and archives or deletes them — then returns you to your inbox.

Choose Archive or Delete in the extension's options (right-click icon → Options).

## Install (developer mode)
1. `chrome://extensions` → enable **Developer mode**.
2. **Load unpacked** → select this folder.
3. Pin the icon, open Gmail, sweep.

## Notes & limitations
- Works with the standard Gmail web UI in English; Gmail's DOM can change, so selectors live in one place (`src/content.js`).
- Matching is by exact sender address.
- Delete sends to Trash; it does not permanently erase.

## Roadmap
Undo toast · allow-list of senders to never sweep · multi-language Gmail · domain-wide sweep

## License
MIT
