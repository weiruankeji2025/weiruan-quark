**[中文](README.md) | [English](README.en.md)**

<div align="center">

![威软夸克助手](assets/banner.webp)

# 威软夸克助手

夸克网盘增强下载助手：直链解析、文件夹批量导出，支持 IDM / aria2 / cURL。

[![GitHub stars](https://img.shields.io/github/stars/weiruankeji2025/weiruan-quark?style=flat-square)](https://github.com/weiruankeji2025/weiruan-quark/stargazers)
[![License](https://img.shields.io/github/license/weiruankeji2025/weiruan-quark?style=flat-square)](LICENSE)
[![官网](https://img.shields.io/badge/官网-weiruan.org-blue?style=flat-square)](https://weiruan.org)
[![安装脚本](https://img.shields.io/badge/一键安装-油猴脚本-green?style=flat-square)](https://raw.githubusercontent.com/weiruankeji2025/weiruan-quark/main/weiruan-quark-helper.user.js)

</div>

## 功能特色

- **直链解析** - 获取文件真实下载链接，支持 IDM、NDM 等下载工具
- **文件夹下载** - 选中文件夹，自动递归获取内部所有文件（最大 5 层、单次 500 个）
- **批量导出** - 一键复制全部下载链接，保留文件夹目录结构
- **多工具支持** - aria2、cURL、IDM 等多种下载方式
- **Aria2/AriaNg 一键推送（v1.2.0）** - 配置 RPC 地址/密钥后，单文件或整批直推 aria2，自动带文件名、UA、Cookie、Referer 和分片参数，任务直接出现在 AriaNg 里
- **批量导出 TXT（v1.2.0）** - 多选文件一键导出直链 txt（带文件名注释），也可导出 aria2 输入文件 `aria2c -i` 直接用
- **文件过滤** - 按视频/音频/图片/文档/压缩包快速筛选
- **下载历史 + 星际历史图** - 自动记录并可视化展示下载历史
- **深色模式 / 双语界面 / 快捷键** - `Ctrl+D` 快速下载，`Esc` 关闭弹窗

## 重要提示：分享页面

由于夸克网盘的限制，**分享页面的文件不能直接获取下载链接**。请先在分享页点击「保存到网盘」，再进入「我的网盘」勾选文件使用下载助手。

## 安装

1. 安装油猴扩展（任选其一）：[Tampermonkey](https://www.tampermonkey.net/)（推荐）/ [Violentmonkey](https://violentmonkey.github.io/) / [Greasemonkey](https://www.greasespot.net/)
2. 点击一键安装：[威软夸克助手](https://raw.githubusercontent.com/weiruankeji2025/weiruan-quark/main/weiruan-quark-helper.user.js)，在弹出页点「安装」
3. 访问 [夸克网盘](https://pan.quark.cn/) 即可使用

## 使用

1. 登录夸克网盘，进入「我的网盘」，勾选要下载的文件/文件夹
2. 点击左侧悬浮的「⚡ 下载助手」按钮
3. 在弹窗中选择下载方式：IDM 直开 / 复制 aria2 命令 / 复制 cURL 命令 / 复制全部直链

### IDM / NDM 配置

下载工具里请配置自定义 User-Agent，否则直链可能 403：

```
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) quark-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch
```

### aria2 / AriaNg 一键推送（v1.2.0，推荐）

1. 先启动 aria2 并开启 RPC（AriaNg 用户确认它背后的 aria2 在运行即可）：
   ```bash
   aria2c --enable-rpc --rpc-listen-all=false --rpc-listen-port=6800 --rpc-allow-origin-all
   # 设了密钥就加：--rpc-secret=你的密钥
   ```
2. 解析出直链后打开弹窗「⚙️ 设置」，填 RPC 地址（默认 `http://127.0.0.1:6800/jsonrpc`）、密钥（没设留空）、下载目录（可留空）和分片数，点「保存」再「测试连接」。
3. 回到文件列表点「📡 推送到 Aria2」整批推送，或每个文件右侧「📡 推送」单推。推送时自动带文件名（保留文件夹子目录）、UA、Cookie、Referer 与 `split` / `max-connection-per-server` 分片参数。
4. 配置只存在本机油猴存储里，不上传任何服务器。连不上时脚本会明确提示是地址、密钥还是 aria2 没启动的问题。
5. **安全提醒**：推送时会把夸克 Cookie 发给所填的 RPC 地址，RPC 只填本机（`127.0.0.1`）或可信地址；远程 RPC 必须用 https 并设置 `--rpc-secret`，不要填明文 http 的远程地址。

### aria2 命令 / 输入文件

不想开 RPC 也可以用命令方式，粘贴到终端即可多线程下载：

```bash
aria2c -c -x 16 -s 16 '下载链接' -o '文件名' -U 'UA' --header='Cookie: xxx'
```

> 脚本复制出的 aria2 / cURL 命令为 **POSIX shell（bash / zsh 等）** 语法，参数已做单引号转义；Windows CMD / PowerShell 语法不同，不保证可直接粘贴，Windows 用户请优先用上面的 RPC 一键推送或 aria2 输入文件。导出的命令、TXT 与 aria2 输入文件含 Cookie，**请勿外传**。

- `-c` 断点续传，`-x 16` 每服务器最大连接数，`-s 16` 分片数
- **用 AriaNg 图形界面**：优先用上面的 RPC 一键推送，任务会直接出现在 AriaNg 里。手动方式：在 AriaNg 里新建任务，把脚本复制的「直链」粘贴进去，并在任务选项里把 User-Agent 设为上面那串、Header 里加上 `Cookie: 你的Cookie`。AriaNg 本身只是 aria2 的前端，速度和命令行一致。
- **批量导出**：弹窗里「📄 导出 TXT」下载带文件名注释的直链清单；「🧾 aria2 输入文件」导出后运行 `aria2c -i weiruan-quark-aria2.txt` 即可整批下载。

## 常见问题

### Q: 下载速度还是只有几百 KB/s / 1MB/s，没突破限速？

A: 先说清原理：本脚本做的是**解析直链 + 交给多线程工具下载**，速度上限取决于夸克服务器对你账号的限速策略，脚本无法改变服务器端的限速。非会员账号在夸克官方策略下本身就有限速，多线程能尽量跑满这个上限，但不能保证突破。排查顺序：① 确认 IDM/aria2 已配置上面的 UA（没配会走更严的限制甚至 403）；② aria2 连接数 `-x 16 -s 16` 已开满，再加大通常无益；③ 换个时段/网络再试，晚高峰服务器更慢；④ 会员账号速度会明显更高，这是官方策略差异。网上宣传「必破限速」的说法请谨慎看待。

### Q: 网络正常却提示「网络请求失败」？

A: 旧版本把所有请求异常（登录失效、被限流、服务器 5xx）都统一报成网络失败，容易误判。v1.1.0 起已区分提示：401/403 多为登录失效或限流，刷新页面重新登录再试；429 是请求太频繁，等一分钟；超时会单独提示并自动重试一次。仍失败请到 Issues 附上浏览器控制台 `[威软夸克助手]` 的报错截图。

### Q: 分享页面提示「需要先保存到网盘」？

A: 平台限制，先保存到自己的网盘再用助手（见上方重要提示）。

### Q: 获取的链接无法下载 / 403？

A: 下载工具没配 UA 或 Cookie 过期。按上方配置 UA，并重新解析一次直链（直链有时效）。

### Q: 只能看到部分文件？

A: 文件较多时先滚动页面加载完再勾选；文件夹递归上限 5 层、单次 500 个文件。

## 更新日志

### v1.2.1
- 安全修复：文件名/路径/历史记录插入弹窗前统一 HTML 转义，直链只允许 http/https 并加 `rel="noopener noreferrer"`，特殊字符文件名不再破坏弹窗结构
- 安全修复：aria2 / cURL 导出命令（批量与单文件）做 POSIX shell 单引号转义，文件名含引号、`$()`、反引号时粘贴执行不再误执行；命令为 bash/zsh 语法，Windows CMD/PowerShell 不保证可用
- 安全修复：aria2 输入文件与 TXT 导出剥离文件名中的换行等控制字符，防止选项注入/伪造行；异常文件名（如 `..`）给默认名 `download` 兜底
- 隐私修复：控制台日志全部收敛到调试开关后，默认不再打印文件 fid、文件名与 API 返回（含直链），截图反馈不易泄漏
- 稳定性修复：站内跳转后不再重复注入样式/绑定快捷键，解析加防重入锁，Ctrl+D 不再重复触发；搜索框/重命名等输入框聚焦时 Ctrl+D 不再劫持
- 补齐 LICENSE 文件（MIT，与 README 徽章对应）；README 补充 RPC 地址与导出文件含 Cookie 的安全提醒，aria2 启动示例写明 `--rpc-listen-all=false`

### v1.2.0
- 新增 Aria2/AriaNg RPC 一键推送：设置页配置 RPC 地址/密钥/下载目录/分片，单文件或整批推送，自动带文件名、UA、Cookie、Referer，连接失败/密钥错误有明确提示
- 新增批量导出 TXT（带文件名注释的直链清单）和 aria2 输入文件导出
- 分片参数可调（split 最高 32、max-connection-per-server 最高 16，为 aria2 上限），弹窗内加限速说明：速度上限由夸克服务器账号策略决定，不承诺突破限速

### v1.1.0
- 请求失败提示细化：区分登录失效/限流/超时/服务器错误，不再统一误报「网络请求失败」
- 请求加 15 秒超时，429/5xx/超时自动重试一次

### v1.0.9
- 新增文件夹下载：递归获取、保留目录结构、实时进度

### v1.0.8
- 新增星际历史图

### v1.0.7
- 修复弹窗滚动和文件检测不全

### v1.0.6
- 优化分享页面处理、增强文件选择检测、添加调试模式

### v1.0.0
- 初始版本：直链解析、批量导出、多工具支持

## 许可证

MIT License

## 免责声明

本脚本仅供学习交流使用，请下载自己有权下载的内容。使用本脚本产生的任何问题与作者无关。

## 致谢

- 感谢 [夸克网盘直链下载助手](https://greasyfork.org/scripts/558825) 提供的技术参考

---

**威软科技** © 2026 · 官网 [weiruan.org](https://weiruan.org)
