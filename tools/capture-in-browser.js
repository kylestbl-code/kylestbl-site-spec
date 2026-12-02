// Captures the published kylestbl.com site into capture.json.
//
// Manual use: open https://www.kylestbl.com in desktop Chrome, open DevTools ->
// Console, paste this whole file, and press Enter. Each page is loaded in a
// 1440px-wide iframe that covers the window, and capture.json downloads at the end.
//
// tools/run-capture.mjs runs this same file in headless Chrome. It sets
// window.__CAPTURE_RETURN = true to get the JSON back instead of a download.
(async () => {
  const VIEWPORT = { width: 1440, height: 900 };
  const SETTLE_MS = 3000; // Home covers finish fading at about 1.2s.
  const SCROLL_STEP_MS = 120;
  // Published pages that are not in the sitemap. Pages hidden from search
  // (/dawgs, /page, /style) are left out of it, so list them here.
  const EXTRA_PATHS = ["/dawgs", "/page", "/page2", "/style"];

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const round = (n) => Math.round(n * 100) / 100;

  async function listPaths() {
    const xml = await (await fetch("/sitemap.xml")).text();
    const fromSitemap = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1]).pathname
    );
    return { sitemap: fromSitemap, all: [...new Set([...fromSitemap, ...EXTRA_PATHS])] };
  }

  function loadFrame(path) {
    return new Promise((resolve, reject) => {
      const frame = document.createElement("iframe");
      frame.style.cssText =
        `position:fixed;left:0;top:0;width:${VIEWPORT.width}px;height:${VIEWPORT.height}px;` +
        "border:0;z-index:2147483647;background:#fff";
      const timer = setTimeout(() => reject(new Error(`Timed out loading ${path}`)), 45000);
      frame.onload = () => {
        clearTimeout(timer);
        resolve(frame);
      };
      frame.src = path;
      document.body.appendChild(frame);
    });
  }

  async function scrollThrough(win, doc) {
    const height = () => doc.documentElement.scrollHeight;
    for (let y = 0; y < height(); y += VIEWPORT.height * 0.75) {
      win.scrollTo(0, y);
      await sleep(SCROLL_STEP_MS);
    }
    win.scrollTo(0, 0);
    await sleep(400);
  }

  const TEXT_TAGS = new Set(["H1", "H2", "H3", "H4", "H5", "H6", "P", "LI", "BLOCKQUOTE"]);
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "LINK", "META"]);

  function isLottieSvg(el) {
    if (el.tagName.toLowerCase() !== "svg") return false;
    return !!el.style.contentVisibility || /translate3d/.test(el.style.transform || "");
  }

  function walk(el, win, media) {
    if (SKIP_TAGS.has(el.tagName)) return null;
    const cs = win.getComputedStyle(el);
    if (cs.display === "none") return null;
    const rect = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const node = {
      tag,
      name: el.getAttribute("data-framer-name") || undefined,
      w: round(rect.width),
      h: round(rect.height),
      x: round(rect.left + win.scrollX),
      y: round(rect.top + win.scrollY),
    };

    if (cs.display.includes("flex")) {
      node.dir = cs.flexDirection.startsWith("column") ? "col" : "row";
      if (cs.gap && cs.gap !== "normal" && cs.gap !== "0px") node.gap = cs.gap;
    } else if (cs.display.includes("grid")) {
      node.dir = "grid";
      if (cs.gap && cs.gap !== "normal" && cs.gap !== "0px") node.gap = cs.gap;
      node.columns = cs.gridTemplateColumns;
    }
    if (cs.padding && cs.padding !== "0px") node.pad = cs.padding;
    if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") node.bg = cs.backgroundColor;
    if (cs.borderRadius && cs.borderRadius !== "0px") node.radius = cs.borderRadius;
    if (cs.opacity !== "1") node.op = cs.opacity;
    if (el.hasAttribute("data-framer-appear-id")) node.appear = true;
    if (tag === "a" && el.getAttribute("href")) node.href = el.getAttribute("href");

    const addMedia = (type, url, extra = {}) => {
      if (!url || url.startsWith("data:")) return;
      media.push({ type, url, layer: node.name || "", w: node.w, h: node.h, ...extra });
    };

    if (cs.backgroundImage && cs.backgroundImage.includes("url(")) {
      for (const m of cs.backgroundImage.matchAll(/url\("?([^")]+)"?\)/g)) addMedia("background-image", m[1]);
    }
    if (tag === "img") {
      node.src = el.getAttribute("src") || el.currentSrc;
      node.alt = el.getAttribute("alt") || "";
      addMedia("image", node.src, { alt: node.alt, natural: `${el.naturalWidth}x${el.naturalHeight}` });
      return node;
    }
    if (tag === "video") {
      node.src = el.currentSrc || el.getAttribute("src") || "";
      node.poster = el.getAttribute("poster") || "";
      node.video = {
        muted: el.muted,
        loop: el.loop,
        autoplay: el.autoplay,
        controls: el.controls,
        preload: el.preload,
      };
      addMedia("video", node.src, { poster: node.poster });
      return node;
    }
    if (tag === "iframe") {
      node.src = el.getAttribute("src") || "";
      addMedia("iframe", node.src);
      return node;
    }
    if (tag === "svg") {
      if (isLottieSvg(el)) node.lottie = true;
      return node;
    }

    const elementChildren = [...el.children].filter((c) => !SKIP_TAGS.has(c.tagName));
    const ownText = [...el.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join("")
      .trim();

    if (TEXT_TAGS.has(el.tagName) || (ownText && elementChildren.length === 0)) {
      const text = (el.innerText || el.textContent || "").trim();
      if (text) {
        node.text = text;
        node.font = {
          family: cs.fontFamily,
          size: cs.fontSize,
          weight: cs.fontWeight,
          lineHeight: cs.lineHeight,
          letterSpacing: cs.letterSpacing,
          color: cs.color,
          transform: cs.textTransform,
          align: cs.textAlign,
        };
        const anchor = el.querySelector("a[href]");
        if (anchor) node.href = anchor.getAttribute("href");
        return node;
      }
    }

    const children = [];
    for (const child of elementChildren) {
      const result = walk(child, win, media);
      if (result) children.push(result);
    }
    if (children.length) node.children = children;
    return node;
  }

  function readHead(doc) {
    const metas = [...doc.head.querySelectorAll("meta")]
      .map((m) => ({
        name: m.getAttribute("name") || m.getAttribute("property") || "",
        content: m.getAttribute("content") || "",
      }))
      .filter((m) => m.name);
    const links = [...doc.head.querySelectorAll("link")].map((l) => ({
      rel: l.getAttribute("rel") || "",
      href: l.getAttribute("href") || "",
      as: l.getAttribute("as") || undefined,
    }));
    const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent);
    return {
      title: doc.title,
      lang: doc.documentElement.lang,
      metas,
      links: links.filter((l) => !["modulepreload", "preload", "dns-prefetch", "preconnect"].includes(l.rel)),
      jsonLd,
    };
  }

  function readStyles(doc) {
    let css = "";
    for (const s of doc.querySelectorAll("style")) css += s.textContent + "\n";
    const fontFaces = [...new Set(css.match(/@font-face\s*\{[^}]*\}/g) || [])];
    const tokens = {};
    for (const m of css.matchAll(/var\((--token-[0-9a-f-]+),\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))/g)) {
      tokens[m[1]] ||= { fallback: m[2], uses: 0 };
      tokens[m[1]].uses++;
    }
    return { fontFaces, tokens };
  }

  const { sitemap, all } = await listPaths();
  const homeHtml = await (await fetch("/")).text();
  const site = {
    origin: location.origin,
    capturedAt: new Date().toISOString(),
    viewport: VIEWPORT,
    userAgent: navigator.userAgent,
    sitemap,
    htmlComments: [...new Set([...homeHtml.matchAll(/<!--([\s\S]{1,300}?)-->/g)].map((m) => m[1].trim()))]
      .filter((c) => c && !c.startsWith("$") && c !== "/$"),
    pages: [],
    skipped: [],
    fontFaces: [],
    tokens: {},
    searchIndex: null,
  };

  const faces = new Set();
  for (const path of all) {
    const status = (await fetch(path, { redirect: "manual" })).status;
    if (status !== 200) {
      site.skipped.push({ path, status });
      continue;
    }
    console.log(`Capturing ${path}`);
    const frame = await loadFrame(path);
    try {
      const win = frame.contentWindow;
      const doc = frame.contentDocument;
      // A classic scrollbar would shrink the layout to about 1425px wide.
      const noScrollbar = doc.createElement("style");
      noScrollbar.textContent = "html{scrollbar-width:none}";
      doc.head.appendChild(noScrollbar);
      await sleep(SETTLE_MS);
      await scrollThrough(win, doc);
      const media = [];
      const head = readHead(doc);
      const tree = walk(doc.body, win, media);
      const styles = readStyles(doc);
      styles.fontFaces.forEach((f) => faces.add(f));
      for (const [k, v] of Object.entries(styles.tokens)) {
        site.tokens[k] ||= { fallback: v.fallback, uses: 0 };
        site.tokens[k].uses += v.uses;
      }
      site.pages.push({
        path,
        inSitemap: sitemap.includes(path),
        status,
        pageHeight: doc.documentElement.scrollHeight,
        bodyBackground: win.getComputedStyle(doc.body).backgroundColor,
        head,
        media,
        tree,
      });
      if (path === "/") {
        const url = head.metas.find((m) => m.name === "framer-search-index")?.content;
        if (url) site.searchIndex = { url, data: await (await fetch(url)).json() };
      }
    } finally {
      frame.remove();
    }
  }
  site.fontFaces = [...faces];

  const json = JSON.stringify(site, null, 1);
  if (window.__CAPTURE_RETURN === true) return json;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  link.download = "capture.json";
  link.click();
  console.log(`Captured ${site.pages.length} pages. Downloaded capture.json.`);
  return `Captured ${site.pages.length} pages.`;
})();
