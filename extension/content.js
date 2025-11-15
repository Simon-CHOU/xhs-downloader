const waitForInteract = () => new Promise((resolve) => {
  const found = document.querySelector('.interact-container .buttons, .interact-container');
  if (found) return resolve(found);
  const obs = new MutationObserver(() => {
    const el = document.querySelector('.interact-container .buttons, .interact-container');
    if (el) {
      obs.disconnect();
      resolve(el);
    }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
});

const createButton = () => {
  const btn = document.createElement('span');
  btn.className = 'xhs-downloader-btn';
  btn.style.display = 'inline-flex';
  btn.style.alignItems = 'center';
  btn.style.gap = '6px';
  btn.style.cursor = 'pointer';
  btn.style.userSelect = 'none';
  btn.style.padding = '0 6px';
  btn.style.borderRadius = '12px';
  btn.style.height = '24px';
  btn.style.lineHeight = '24px';
  btn.style.fontSize = '14px';
  btn.style.color = 'var(--color-text, #333)';
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('width', '24');
  icon.setAttribute('height', '24');
  icon.innerHTML = '<path d="M5 20h14v-2H5v2zm7-18v12l4-4 1.41 1.41L12 18l-5.41-5.59L8 11l4 4V2h0z" fill="currentColor" />';
  const text = document.createElement('span');
  text.textContent = '下载';
  btn.appendChild(icon);
  btn.appendChild(text);
  return btn;
};

const absolutize = (u) => {
  try { return new URL(u, location.href).href; } catch { return null; }
};

const collectFromImgs = () => Array.from(document.querySelectorAll('img'))
  .map((e) => e.getAttribute('src') || e.getAttribute('data-src') || e.currentSrc)
  .filter(Boolean)
  .map(absolutize);

const collectFromVideos = () => {
  const urls = [];
  const vids = Array.from(document.querySelectorAll('video'));
  vids.forEach((v) => {
    [v.currentSrc, v.getAttribute('src')].filter(Boolean).forEach((u) => urls.push(u));
    Array.from(v.querySelectorAll('source')).forEach((s) => {
      const u = s.getAttribute('src');
      if (u) urls.push(u);
    });
  });
  return urls.map(absolutize);
};

const collectFromBackgrounds = () => {
  const urls = [];
  const els = Array.from(document.querySelectorAll('*'));
  for (let i = 0; i < els.length; i++) {
    const s = getComputedStyle(els[i]).backgroundImage;
    if (!s || s === 'none') continue;
    const m = s.match(/url\(("|')?(.*?)("|')?\)/g);
    if (m) {
      m.forEach((seg) => {
        const u = seg.replace(/url\(("|')?/, '').replace(/("|')?\)/, '');
        if (u) urls.push(u);
      });
    }
  }
  return urls.map(absolutize);
};

const collectFromScripts = () => {
  const urls = [];
  const scripts = Array.from(document.scripts);
  scripts.forEach((s) => {
    const t = s.textContent || '';
    const re = /(https?:\/\/[^\s"'<>]+?\.(?:jpg|jpeg|png|webp|gif|mp4|mov))(\?[^\s"'<>]*)?/gi;
    let m;
    while ((m = re.exec(t)) !== null) urls.push(m[1] + (m[2] || ''));
  });
  return urls.map(absolutize);
};

const normalizeAndFilter = (urls) => {
  const u = urls.filter(Boolean).map((x) => x.split('#')[0]);
  const allowHost = (h) => /xiaohongshu\.com|xhscdn\.com/.test(h);
  const extOk = (x) => /(\.(jpg|jpeg|png|webp|gif|mp4|mov)($|\?))/.test(x) || /webp_\d+(\?|$)/.test(x);
  const set = new Set();
  u.forEach((x) => {
    try {
      const url = new URL(x);
      if (!allowHost(url.hostname)) return;
      if (!extOk(url.pathname + url.search)) return;
      set.add(url.href);
    } catch {}
  });
  return Array.from(set);
};

const collectAll = () => {
  const urls = [
    ...collectFromImgs(),
    ...collectFromVideos(),
    ...collectFromBackgrounds(),
    ...collectFromScripts()
  ];
  return normalizeAndFilter(urls);
};

const inject = async () => {
  const container = await waitForInteract();
  const left = container.querySelector('.left') || container;
  const btn = createButton();
  left.appendChild(btn);
  btn.addEventListener('click', async () => {
    const urls = collectAll();
    const api = typeof chrome !== 'undefined' ? chrome : typeof browser !== 'undefined' ? browser : null;
    if (api && api.runtime && api.runtime.sendMessage) api.runtime.sendMessage({ type: 'DOWNLOAD_MEDIA', urls });
  });
};

inject();