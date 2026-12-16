# Wait Knit

Tiny scenes while ChatGPT and Gemini respond. A browser extension for Chrome and Edge, built in public.

等回答的时候，织一行毛线，看一艘帆船，或者和几个人一起跳舞。Wait Knit 在网页显示停止生成按钮时出现，按钮消失时收起。

| Scene | What moves |
| --- | --- |
| 慢慢想 · Knit | A strand winds around the spinner while stitches accumulate. |
| 灵光一闪 · Eruption | Sparks rise and drift. Drag the mountain to reposition it. |
| 一起摇摆 · Dance | Five dancers pass a kick down the line. |
| 草地闲聊 · Meadow | Three people take turns speaking under a tree. |
| 乘风出海 · Sail | A boat pitches with the waves. |

## Install

1. Download **wait-knit-1.0.0.zip** from [Releases](https://github.com/JupiterGlimpse/wait-knit/releases/latest) and unzip it. Keep that folder.
2. Open `chrome://extensions` or `edge://extensions`, enable Developer mode, then choose **Load unpacked**. Pick the folder containing `manifest.json`. From a source checkout, select `extension/`.
3. Refresh [ChatGPT](https://chatgpt.com/) or [Gemini](https://gemini.google.com/). Open Wait Knit from the extension menu and select a scene to preview it without sending a prompt.

Uninstall from the browser's extensions page. For updates, replace the unpacked files, reload the extension and refresh your chat tab.

## 安装与试用

1. 打开 [Releases](https://github.com/JupiterGlimpse/wait-knit/releases/latest)，下载附件 **wait-knit-1.0.0.zip**，解压到一个长期保留的文件夹。
2. 在 Chrome 打开 `chrome://extensions`，或在 Edge 打开 `edge://extensions`。启用开发者模式，点击「加载已解压的扩展程序」，选中直接包含 `manifest.json` 的目录。使用源码时选 `extension/`。
3. 刷新 ChatGPT 或 Gemini 网页。打开扩展菜单里的 Wait Knit，点一个场景即可试播 12 秒。「调整位置」支持拖放，按网站分别保存。按 Esc 结束试播。

## Privacy

The content script runs on chatgpt.com and gemini.google.com. It checks button attributes and input geometry. Scene, color and position preferences stay in browser-local storage. No account, API key, remote code, analytics or prompt collection. The animation indicates a visible generation control. It cannot distinguish success, cancellation or individual tool calls.

扩展只在上述两个站点检查按钮属性和输入框位置。偏好保存在浏览器本地。没有后台服务或统计上报，不采集对话。站点更新和界面语言可能影响按钮识别。

## Build in public

Run `node --test test.mjs` with Node.js 20+ from the repository root. Tests use simulated browser elements and drawing commands. Live-site compatibility depends on the current interface.

The SHA-256 digest for the v1.0.0 release ZIP is `87f7b3fe1efe8f9b6003f914d070e40d95ce61e3ffd79820286c99c62e9e5b53`.

Browser extension first. Next, explore Codex desktop integration. Detailed tool and approval states need explicit events from the host. Track changes in [commits](https://github.com/JupiterGlimpse/wait-knit/commits/main/).

Please [report issues](https://github.com/JupiterGlimpse/wait-knit/issues) with browser version, site, interface language, scene and expected behavior. Omit private chats, credentials and session links.

## Credits

The knitting idea was spotted in [a post by waterrr](https://www.xiaohongshu.com/explore/6b1d5b480000000026013809). Original authorship is unconfirmed. Artwork and motion are generated locally in code. See [motion notes](MOTION.md). Code is licensed under MIT.
