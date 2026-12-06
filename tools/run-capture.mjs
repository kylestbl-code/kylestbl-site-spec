// Runs tools/capture-in-browser.js in headless Chrome and saves raw/capture.json.
// Needs Node 22+ and Chrome or Edge. No npm packages.
//
//   node tools/run-capture.mjs
//
// Set CHROME_PATH if your browser isn't in a standard location.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.kylestbl.com/";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findBrowser() {
  const env = process.env;
  const candidates = [
    env.CHROME_PATH,
    env.ProgramFiles && join(env.ProgramFiles, "Google/Chrome/Application/chrome.exe"),
    env["ProgramFiles(x86)"] && join(env["ProgramFiles(x86)"], "Google/Chrome/Application/chrome.exe"),
    env.LOCALAPPDATA && join(env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
    env["ProgramFiles(x86)"] && join(env["ProgramFiles(x86)"], "Microsoft/Edge/Application/msedge.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  const found = candidates.find((p) => p && existsSync(p));
  if (!found) throw new Error("Chrome not found. Set CHROME_PATH.");
  return found;
}

const profile = mkdtempSync(join(tmpdir(), "kylestbl-capture-"));
const browser = spawn(
  findBrowser(),
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--window-size=1500,1000",
    "--no-first-run",
    "--no-default-browser-check",
    "--mute-audio",
    "about:blank",
  ],
  { stdio: "ignore" }
);

try {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(200);
  if (!existsSync(portFile)) throw new Error("Chrome did not start.");
  const port = readFileSync(portFile, "utf8").split("\n")[0].trim();

  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error("Could not connect to Chrome."));
  });

  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  // A Windows contrast theme makes Chrome override every colour on the page
  // (forced colors). Switch that off so the capture records the site's own colours.
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "forced-colors", value: "none" },
      { name: "prefers-color-scheme", value: "light" },
    ],
  });
  await send("Page.navigate", { url: SITE });
  await sleep(4000);
  await send("Runtime.evaluate", { expression: "window.__CAPTURE_RETURN = true" });

  console.log("Capturing pages. This takes a minute or two.");
  const script = readFileSync(join(ROOT, "tools/capture-in-browser.js"), "utf8");
  const result = await send("Runtime.evaluate", {
    expression: script,
    awaitPromise: true,
    returnByValue: true,
    timeout: 480000,
  });
  if (result.exceptionDetails) {
    const d = result.exceptionDetails;
    throw new Error(d.exception?.description || d.text);
  }

  mkdirSync(join(ROOT, "raw"), { recursive: true });
  writeFileSync(join(ROOT, "raw/capture.json"), result.result.value + "\n", "utf8");
  const site = JSON.parse(result.result.value);
  console.log(`Saved raw/capture.json: ${site.pages.length} pages, skipped ${JSON.stringify(site.skipped)}`);
  ws.close();
} finally {
  browser.kill();
  await sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    // Chrome can hold profile files briefly. It's only a temp folder.
  }
}
