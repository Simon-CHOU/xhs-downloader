// ==UserScript==
// @name         XHS Downloader
// @namespace    http://tampermonkey.net/
// @version      0.1.0
// @description  在小红书详情页添加下载按钮，一键下载当前投稿的所有图片和视频。
// @author       xhs-downloader
// @match        https://www.xiaohongshu.com/*
// @grant        GM_download
// @grant        GM_addStyle
// ==/UserScript==

(function() {
  const waitForInteract = () => new Promise((resolve) => {
    const found = document.querySelector('.interact-container .buttons, .interact-container');
    if (found) return resolve(found);
    const obs = new MutationObserver(() => {
      const el = document.querySelector('.interact-container .buttons, .interact-container');
      if (el) { obs.disconnect(); resolve(el); }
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
    const icon = document.createElement('span');
    icon.textContent = '⬇️';
    const text = document.createElement('span');
    text.textContent = '下载';
    btn.appendChild(icon);
    btn.appendChild(text);
    return btn;
  };

  const absolutize = (u) => { try { return new URL(u, location.href).href; } catch { return null; } };

  const collectFromImgs = () => Array.from(document.querySelectorAll('img'))
    .map((e) => e.getAttribute('src') || e.getAttribute('data-src') || e.currentSrc)
    .filter(Boolean).map(absolutize);

  const collectFromVideos = () => {
    const urls = [];
    const vids = Array.from(document.querySelectorAll('video'));
    vids.forEach((v) => {
      [v.currentSrc, v.getAttribute('src')].filter(Boolean).forEach((u) => urls.push(u));
      Array.from(v.querySelectorAll('source')).forEach((s) => { const u = s.getAttribute('src'); if (u) urls.push(u); });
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
      if (m) m.forEach((seg) => { const u = seg.replace(/url\(("|')?/, '').replace(/("|')?\)/, ''); if (u) urls.push(u); });
    }
    return urls.map(absolutize);
  };

  const collectFromScripts = () => {
    const urls = [];
    const scripts = Array.from(document.scripts);
    scripts.forEach((s) => {
      const t = s.textContent || '';
      const re = /(https?:\/\/[^\s"'<>]+?\.(?:jpg|jpeg|png|webp|gif|mp4|mov))(\?[^\s"'<>]*)?/gi;
      let m; while ((m = re.exec(t)) !== null) urls.push(m[1] + (m[2] || ''));
    });
    return urls.map(absolutize);
  };

  const normalizeAndFilter = (urls) => {
    const u = urls.filter(Boolean).map((x) => x.split('#')[0]);
    const allowHost = (h) => /xiaohongshu\.com|xhscdn\.com/.test(h);
    const extOk = (x) => /(\.(jpg|jpeg|png|webp|gif|mp4|mov)($|\?))/.test(x) || /webp_\d+(\?|$)/.test(x);
    const set = new Set();
    u.forEach((x) => { try { const url = new URL(x); if (!allowHost(url.hostname)) return; if (!extOk(url.pathname + url.search)) return; set.add(url.href); } catch {} });
    return Array.from(set);
  };

  const guessExt = (u) => {
    const url = new URL(u);
    const path = url.pathname.toLowerCase();
    if (path.includes('.mp4')) return '.mp4';
    if (path.includes('.mov')) return '.mov';
    if (path.includes('.webp')) return '.webp';
    if (path.includes('.png')) return '.png';
    if (path.includes('.jpg') || path.includes('.jpeg')) return '.jpg';
    if (/webp_\d+/.test(path)) return '.webp';
    return '';
  };

  const safeName = (u) => {
    const url = new URL(u);
    let base = url.pathname.split('/').filter(Boolean).pop() || 'file';
    base = base.split('?')[0].split('#')[0];
    if (!/\.(jpg|jpeg|png|webp|gif|mp4|mov)$/i.test(base)) base += guessExt(u) || '';
    return base;
  };

  const downloadAll = (urls) => {
    urls.forEach((u) => {
      const name = safeName(u);
      GM_download({ url: u, name, saveAs: false });
    });
  };

  const inject = async () => {
    const container = await waitForInteract();
    const left = container.querySelector('.left') || container;
    const btn = createButton();
    left.appendChild(btn);
    btn.addEventListener('click', () => { const urls = normalizeAndFilter([ ...collectFromImgs(), ...collectFromVideos(), ...collectFromBackgrounds(), ...collectFromScripts() ]); downloadAll(urls); });
  };

  inject();
})();