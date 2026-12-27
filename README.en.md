> 🌐 [中文](README.md) | **English**

<div align="center">

![WeiRuan Quark Helper](assets/banner.webp)

# WeiRuan Quark Helper

An enhanced download helper for Quark Cloud Drive: resolve direct links, batch-export folders, and hand downloads to IDM / aria2 / cURL.

[![GitHub stars](https://img.shields.io/github/stars/weiruankeji2025/weiruan-quark?style=flat-square)](https://github.com/weiruankeji2025/weiruan-quark/stargazers)
[![License](https://img.shields.io/github/license/weiruankeji2025/weiruan-quark?style=flat-square)](LICENSE)
[![Website](https://img.shields.io/badge/Website-weiruan.org-blue?style=flat-square)](https://weiruan.org)
[![Install userscript](https://img.shields.io/badge/Install-Userscript-green?style=flat-square)](https://raw.githubusercontent.com/weiruankeji2025/weiruan-quark/main/weiruan-quark-helper.user.js)

</div>

## Features

- **Direct-link resolving** — get the real download URL for a file, for use with IDM, NDM and similar download tools
- **Folder downloads** — select a folder and recursively collect everything inside (up to 5 levels deep, 500 files per run)
- **Batch export** — copy all download links at once, preserving the folder structure
- **Multiple download tools** — aria2, cURL, IDM and more
- **One-click push to Aria2/AriaNg (v1.2.0)** — after configuring the RPC address/secret, push a single file or a whole batch straight to aria2, with filename, User-Agent, Cookie, Referer and split parameters included; tasks appear directly in AriaNg
- **Batch TXT export (v1.2.0)** — export direct links for multiple selected files as a TXT file (with filename comments), or export an aria2 input file usable with `aria2c -i`
- **File filtering** — quickly filter by video / audio / image / document / archive
- **Download history + "star map" history view** — automatically records and visualizes download history
- **Dark mode / bilingual UI / shortcuts** — `Ctrl+D` to download quickly, `Esc` to close the dialog

## Important: shared pages

Due to Quark Cloud Drive restrictions, **files on a shared page cannot be resolved to download links directly**. First click "Save to my drive" (保存到网盘) on the shared page, then go to "My Drive" (我的网盘), select the files, and use the download helper there.

## Installation

1. Install a userscript manager (any one of): [Tampermonkey](https://www.tampermonkey.net/) (recommended) / [Violentmonkey](https://violentmonkey.github.io/) / [Greasemonkey](https://www.greasespot.net/)
2. Click to install: [WeiRuan Quark Helper](https://raw.githubusercontent.com/weiruankeji2025/weiruan-quark/main/weiruan-quark-helper.user.js), then click "Install" on the page that opens
3. Visit [Quark Cloud Drive](https://pan.quark.cn/) to use it

## Usage

1. Log in to Quark Cloud Drive, open "My Drive", and select the files/folders to download
2. Click the floating "⚡ 下载助手" (Download Helper) button on the left
3. In the dialog, choose a download method: open in IDM / copy aria2 command / copy cURL command / copy all direct links

### IDM / NDM configuration

Configure a custom User-Agent in your download tool, otherwise direct links may return 403:

```
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) quark-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch
```

### One-click push to aria2 / AriaNg (v1.2.0, recommended)

1. Start aria2 with RPC enabled (AriaNg users just need the aria2 behind it running):
   ```bash
   aria2c --enable-rpc --rpc-listen-all=false --rpc-listen-port=6800 --rpc-allow-origin-all
   # If you set a secret, add: --rpc-secret=<your-secret>
   ```
2. After resolving links, open "⚙️ 设置" (Settings) in the dialog, fill in the RPC address (default `http://127.0.0.1:6800/jsonrpc`), secret (leave empty if none), download directory (optional) and split count, then click "保存" (Save) and "测试连接" (Test connection).
3. Back in the file list, click "📡 推送到 Aria2" (Push to Aria2) for the whole batch, or "📡 推送" (Push) next to a single file. The push automatically includes the filename (preserving subfolders), User-Agent, Cookie, Referer, and the `split` / `max-connection-per-server` parameters.
4. Configuration is stored only in local userscript storage and is not uploaded to any server. If the connection fails, the script says whether the problem is the address, the secret, or aria2 not running.
5. **Security note**: pushing sends your Quark Cookie to the RPC address you entered. Only use a local (`127.0.0.1`) or otherwise trusted RPC address; a remote RPC must use HTTPS with `--rpc-secret` set — never enter a plain-HTTP remote address.

### aria2 commands / input file

If you prefer not to use RPC, paste a command into a terminal for multi-connection downloading:

```bash
aria2c -c -x 16 -s 16 'download-url' -o 'filename' -U 'UA' --header='Cookie: xxx'
```

> The aria2 / cURL commands copied by the script use **POSIX shell (bash / zsh, etc.)** syntax with single-quote escaping. Windows CMD / PowerShell syntax differs and pasting is not guaranteed to work; Windows users should prefer the RPC one-click push or the aria2 input file above. Exported commands, TXT files and aria2 input files contain your Cookie — **do not share them**.

- `-c` resumes interrupted downloads, `-x 16` is the max connections per server, `-s 16` is the split count
- **Using the AriaNg GUI**: prefer the RPC one-click push above; tasks appear directly in AriaNg. Manual method: create a new task in AriaNg, paste the "direct link" copied by the script, set the User-Agent option to the string above, and add `Cookie: your-cookie` as a header. AriaNg is only a frontend for aria2, so speed is the same as the command line.
- **Batch export**: "📄 导出 TXT" (Export TXT) in the dialog downloads a direct-link list with filename comments; after exporting via "🧾 aria2 输入文件" (aria2 input file), run `aria2c -i weiruan-quark-aria2.txt` to download the whole batch.

## FAQ

### Q: Speed is still only a few hundred KB/s / 1 MB/s — does it not break the speed limit?

A: To be clear about how it works: this script **resolves direct links and hands them to a multi-connection tool**. The speed ceiling depends on Quark's rate-limit policy for your account; the script cannot change server-side limits. Non-member accounts are rate-limited under Quark's official policy; multi-connection downloading can get close to that ceiling but cannot guarantee breaking through it. Checklist: ① make sure IDM/aria2 has the User-Agent above configured (without it you may hit stricter limits or 403); ② aria2 connections `-x 16 -s 16` are already maxed out — more usually doesn't help; ③ try another time of day / network, as servers are slower at peak hours; ④ member accounts are noticeably faster — that is an official policy difference. Be skeptical of claims elsewhere that a tool "always breaks the speed limit".

### Q: Network is fine but it says "network request failed"?

A: Older versions reported every request error (expired login, rate limiting, server 5xx) as a network failure, which was misleading. Since v1.1.0 the messages are distinguished: 401/403 usually means an expired login or rate limiting — refresh and log in again; 429 means too many requests — wait a minute; timeouts are reported separately and retried once automatically. If it still fails, open an Issue with a screenshot of the `[威软夸克助手]` errors in the browser console.

### Q: The shared page says "save to my drive first"?

A: That is a platform restriction — save the files to your own drive first, then use the helper (see the note above).

### Q: The resolved link won't download / returns 403?

A: The download tool has no User-Agent configured, or the Cookie has expired. Configure the User-Agent as above and resolve the direct link again (links expire).

### Q: Only some files are visible?

A: With many files, scroll the page to load them all before selecting. Folder recursion is capped at 5 levels and 500 files per run.

## Changelog

### v1.2.1
- Security fix: filenames/paths/history are HTML-escaped before being inserted into the dialog; direct links are restricted to http/https with `rel="noopener noreferrer"`, so special characters in filenames no longer break the dialog
- Security fix: exported aria2 / cURL commands (batch and single-file) use POSIX shell single-quote escaping, so filenames containing quotes, `$()` or backticks no longer execute when pasted; commands use bash/zsh syntax and are not guaranteed on Windows CMD/PowerShell
- Security fix: aria2 input file and TXT export strip newlines and other control characters from filenames to prevent option injection / forged lines; abnormal filenames (e.g. `..`) fall back to the default name `download`
- Privacy fix: console logging is behind a debug switch; by default file IDs, filenames and API responses (including direct links) are no longer printed, so feedback screenshots are less likely to leak them
- Stability fix: styles/shortcuts are no longer re-injected on in-site navigation, resolving has a re-entry lock, `Ctrl+D` no longer double-fires, and `Ctrl+D` is not hijacked while typing in search/rename inputs
- Added the LICENSE file (MIT, matching the README badge); README now documents the RPC-address and exported-file Cookie warnings, and the aria2 example includes `--rpc-listen-all=false`

### v1.2.0
- Added Aria2/AriaNg RPC one-click push: configure RPC address/secret/download directory/splits in settings, push single files or whole batches with filename, User-Agent, Cookie and Referer; connection failures and wrong secrets get clear messages
- Added batch TXT export (direct-link list with filename comments) and aria2 input file export
- Split parameters are adjustable (split up to 32, max-connection-per-server up to 16, the aria2 limits); the dialog explains that the speed ceiling is set by Quark's account policy and breaking the limit is not promised

### v1.1.0
- Finer-grained request error messages: expired login / rate limiting / timeout / server errors are distinguished instead of all being reported as "network request failed"
- 15-second request timeout; 429/5xx/timeout retried once automatically

### v1.0.9
- Added folder downloads: recursive fetching, preserved directory structure, live progress

### v1.0.8
- Added the "star map" history view

### v1.0.7
- Fixed dialog scrolling and incomplete file detection

### v1.0.6
- Improved shared-page handling and file-selection detection; added debug mode

### v1.0.0
- Initial release: direct-link resolving, batch export, multi-tool support

## License

MIT License

## Disclaimer

This script is for learning and personal use only. Please only download content you have the right to download. The author is not responsible for any issues arising from use of this script.

## Credits

- Thanks to [夸克网盘直链下载助手](https://greasyfork.org/scripts/558825) for the technical reference

---

**WeiRuan Tech** © 2026 · Website [weiruan.org](https://weiruan.org)
