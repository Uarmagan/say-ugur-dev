import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const fontPath = new URL("../public/fonts/hero-serif-600.woff2", import.meta.url);
const outputPath = new URL("../public/og.png", import.meta.url);
const font = await readFile(fontPath);

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});

await page.setContent(`
  <!doctype html>
  <html>
    <head>
      <style>
        @font-face {
          font-family: "Hero Serif";
          font-style: normal;
          font-weight: 600;
          src: url("data:font/woff2;base64,${font.toString("base64")}") format("woff2");
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          width: 1200px;
          height: 630px;
          margin: 0;
        }

        body {
          background: #1a1a19;
          color: #ecebe6;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }

        main {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .site {
          position: absolute;
          top: 72px;
          left: 88px;
          color: #8f8d86;
          font-size: 22px;
          letter-spacing: 0.005em;
        }

        h1 {
          position: absolute;
          top: 112px;
          left: 78px;
          margin: 0;
          font-family: "Hero Serif", serif;
          font-size: 372px;
          font-weight: 600;
          line-height: 0.94;
          letter-spacing: -0.025em;
        }

        .description {
          position: absolute;
          bottom: 64px;
          left: 88px;
          color: #9db8c6;
          font-size: 28px;
          letter-spacing: -0.01em;
        }
      </style>
    </head>
    <body>
      <main>
        <div class="site">say.ugur.dev</div>
        <h1>Uğur</h1>
        <div class="description">Hear Uğur in English and Turkish</div>
      </main>
    </body>
  </html>
`);

await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: fileURLToPath(outputPath) });
await browser.close();

console.log("Wrote public/og.png");
