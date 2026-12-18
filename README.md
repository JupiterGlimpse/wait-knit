# Wait Knit

The project site is available at [Agents at Work](https://jupiterglimpse.github.io/wait-knit/). GitHub Pages deploys the root `index.html` after each push to `main`.

Wait Knit is the browser extension featured as Waiting Scenes on [Agents at Work](index.html). Use the site to preview the scenes, download the free ZIP, or copy a setup prompt for your agent.

A tiny animation that runs while ChatGPT, Gemini or Claude is answering in your browser. When the stop button disappears, the animation goes with it.

| Scene | What happens while you wait |
| --- | --- |
| Unwind | Two needles stitch your chosen yarn into a growing fabric. |
| Spark | A volcano throws sparks into a trail of blue smoke. |
| Bloom | Three friends chat as wildflowers open around them. |

## Install in Chrome or Edge

1. Get **wait-knit-1.1.0.zip** from [Releases](https://github.com/JupiterGlimpse/wait-knit/releases) and unzip it into a folder you plan to keep. For a source checkout, use the `extension/` folder.
2. Open `chrome://extensions` or `edge://extensions`, enable Developer mode and choose **Load unpacked**. Select the folder containing `manifest.json`.
3. Refresh [ChatGPT](https://chatgpt.com/), [Gemini](https://gemini.google.com/) or [Claude](https://claude.ai/). Open Wait Knit from the extensions menu.

Choose **Preview scenes** to try the offline chat mockup without sending a prompt. On a supported site, select a scene to play it for 12 seconds. **Move** lets you drag it into place. **Reset** restores the default position for that site.

To update, replace the unpacked files, reload the extension and refresh your chat tabs. To uninstall, remove Wait Knit from the extensions page.

## Privacy and limitations

Wait Knit checks the site's stop control and measures the input area. It cannot tell whether a request succeeded, was canceled or used a tool. Changes to a site's interface may affect detection. No account, analytics or external service is required by the extension. [Privacy policy](PRIVACY.md).

## Testing

Run `node --test test.mjs gallery.test.mjs placement.test.mjs site.test.mjs` with Node.js 22+. These tests need no dependencies.

[GitHub Actions](https://github.com/JupiterGlimpse/wait-knit/actions/workflows/check.yml) also loads the packaged extension into Chromium. It uses simulated sites, checks start and stop behavior, verifies an unrelated page stays clear and captures the offline preview. No chat service is contacted. Use **Run workflow** on main to repeat the checks. Confirm compatibility on the live sites before a store submission.

[Report issues](https://github.com/JupiterGlimpse/wait-knit/issues) with browser version, site, interface language, scene and expected behavior. Leave out chat content, credentials and session links.

## Credits

The knitting idea was spotted in [a post by waterrr](https://www.xiaohongshu.com/explore/6b1d5b480000000026013809). Original authorship is unconfirmed. Artwork and motion are generated locally in code. See [motion notes](MOTION.md). Code is licensed under MIT.
