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

const collectFromImgs = () => {
  // 只收集主要内容区域的图片
  const contentSelectors = [
    '.swiper-slide:not(.swiper-slide-duplicate) img',
    '.note-content img',
    '.main-content img',
    '.detail-content img',
    '[data-testid="note-content"] img',
    '.note-images img',
    '.photo-detail__images img'
  ];

  const urls = [];
  contentSelectors.forEach(selector => {
    const imgs = document.querySelectorAll(selector);
    imgs.forEach((e) => {
      const src = e.getAttribute('src') || e.getAttribute('data-src') || e.currentSrc;
      if (src) urls.push(src);
    });
  });

  return urls.map(absolutize);
};

const collectFromVideos = () => {
  // 只收集主要内容区域的视频
  const contentSelectors = [
    '.swiper-slide:not(.swiper-slide-duplicate) video',
    '.note-content video',
    '.main-content video',
    '.detail-content video',
    '[data-testid="note-content"] video',
    '.note-images video',
    '.photo-detail__images video'
  ];

  const urls = [];
  contentSelectors.forEach(selector => {
    const vids = document.querySelectorAll(selector);
    vids.forEach((v) => {
      [v.currentSrc, v.getAttribute('src')].filter(Boolean).forEach((u) => urls.push(u));
      Array.from(v.querySelectorAll('source')).forEach((s) => {
        const u = s.getAttribute('src');
        if (u) urls.push(u);
      });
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

  // 只保留高质量的内容：
  // 1. webp格式的图片（特别是webp_3等高质量格式）
  // 2. 视频文件（mp4, mov）
  // 3. LivePhoto（通常以特定格式标识）
  const extOk = (x) => {
    // 高质量webp图片 - 优先保留webp_3格式
    if (/webp_[23]/.test(x)) return true;
    if (/\.webp(\?|$)/.test(x) && x.includes('xhscdn')) return true;

    // 视频文件
    if (/\.(mp4|mov)(\?|$)/.test(x)) return true;

    // LivePhoto相关（LivePhoto通常是图片序列或特殊格式）
    if (/livephoto|live[_-]?photo/i.test(x)) return true;

    // 排除小图标、头像等
    if (/(avatar|icon|logo|badge|favicon)/i.test(x)) return false;
    if (/_\d+x\d+/.test(x)) return false; // 排除带尺寸的小图
    if (/webp_[01456789]/.test(x)) return false; // 排除低质量webp
    if (/safari-note-webp/.test(x) && !/webp_[23]/.test(x)) return false; // 排除低质量safari webp

    return false;
  };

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
    // ...collectFromBackgrounds(),  // 不收集背景图片，避免下载装饰性图片
    // ...collectFromScripts()        // 不收集脚本中的图片，避免下载小图标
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