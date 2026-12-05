import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = fileURLToPath(new URL('../../', import.meta.url));
const template = pathToFileURL(join(root, 'scripts/og/og.html')).href;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function hero(locale) {
  const text = readFileSync(join(root, `src/content/pages/home-${locale}.yml`), 'utf8');
  const block = text.split(/^hero:\s*$/m)[1] ?? '';
  const read = (key) => (block.match(new RegExp(`^  ${key}: (.*)$`, 'm'))?.[1] ?? '').trim().replace(/^['"]|['"]$/g, '');
  return { title: read('title'), highlight: read('highlight') };
}

const profile = mkdtempSync(join(tmpdir(), 'og-chrome-'));
const proc = spawn(chrome, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--remote-debugging-port=9334', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
await sleep(1500);
const targets = await (await fetch('http://127.0.0.1:9334/json')).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve) => ws.addEventListener('open', resolve));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const n = ++id;
    pending.set(n, resolve);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
for (const locale of ['de', 'en']) {
  const { title, highlight } = hero(locale);
  const url = `${template}?title=${encodeURIComponent(title)}&highlight=${encodeURIComponent(highlight)}`;
  await send('Page.navigate', { url });
  await sleep(1200);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(root, `public/og/og-${locale}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`public/og/og-${locale}.png`);
}
ws.close();
proc.kill();
await sleep(800);
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
