import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

let appUrl = process.env.APP_URL;
const executablePath =
  process.env.BROWSER_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const screenshotDir = path.resolve('artifacts', 'visual-qa');
const distDir = path.resolve('dist');

const viewports = [
  { name: 'desktop', width: 1440, height: 950 },
  { name: 'mobile', width: 390, height: 844, isMobile: true },
];

await mkdir(screenshotDir, { recursive: true });

const server = appUrl ? null : await serveDist();
if (!appUrl && server) {
  const address = server.address();
  appUrl = `http://127.0.0.1:${address.port}`;
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-webgl'],
});

const results = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

for (const viewport of viewports) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: Boolean(viewport.isMobile),
    deviceScaleFactor: 1,
  });

  await page.goto(appUrl, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__ableNestScene?.frameCount > 12, null, {
    timeout: 10000,
  });

  const before = await page.evaluate(sampleScene);
  await page.waitForTimeout(650);
  const after = await page.evaluate(sampleScene);

  const screenshotPath = path.join(screenshotDir, `${viewport.name}.png`);
  await page.screenshot({ path: screenshotPath, fullPage: true });
  await page.close();

  assert(before.canvas.width >= viewport.width - 1, `${viewport.name}: canvas width is too small`);
  assert(before.canvas.height >= viewport.height - 1, `${viewport.name}: canvas height is too small`);
  assert(before.nonTransparentSamples > 4, `${viewport.name}: 3D canvas appears blank`);
  assert(after.frameCount > before.frameCount, `${viewport.name}: render loop is not advancing`);
  assert(after.pixelHash !== before.pixelHash, `${viewport.name}: 3D canvas pixels are not changing`);
  assert(before.hasHero, `${viewport.name}: hero headline is missing`);
  assert(before.noHorizontalOverflow, `${viewport.name}: layout has horizontal overflow`);

  results.push({
    viewport: viewport.name,
    screenshot: screenshotPath,
    canvas: before.canvas,
    nonTransparentSamples: before.nonTransparentSamples,
    pixelHashBefore: before.pixelHash,
    pixelHashAfter: after.pixelHash,
    framesAdvanced: after.frameCount - before.frameCount,
    noHorizontalOverflow: before.noHorizontalOverflow,
  });
}

await browser.close();
server?.close();
console.log(JSON.stringify(results, null, 2));

async function serveDist() {
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  };

  const localServer = createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(requestUrl.pathname);
      if (pathname === '/') pathname = '/index.html';
      const filePath = path.resolve(distDir, `.${pathname}`);
      if (!filePath.startsWith(distDir)) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }
      const file = await readFile(filePath);
      response.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(filePath)] ?? 'application/octet-stream',
      });
      response.end(file);
    } catch {
      const fallback = await readFile(path.join(distDir, 'index.html'));
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(fallback);
    }
  });

  await new Promise((resolve) => localServer.listen(0, '127.0.0.1', resolve));
  return localServer;
}

function sampleScene() {
  const canvas = document.querySelector('#scene-root canvas');
  const hero = document.querySelector('h1');
  const state = window.__ableNestScene ?? {};
  const rect = canvas?.getBoundingClientRect();
  const pixels = state.sampleCanvasPixels?.() ?? {
    nonTransparentSamples: 0,
    pixelHash: 0,
  };

  return {
    canvas: {
      width: Math.round(rect?.width ?? 0),
      height: Math.round(rect?.height ?? 0),
    },
    frameCount: state.frameCount ?? 0,
    rotationY: state.rotationY ?? 0,
    pixelHash: pixels.pixelHash,
    nonTransparentSamples: pixels.nonTransparentSamples,
    hasHero: hero?.textContent?.includes('Daily support') ?? false,
    noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2,
  };
}
