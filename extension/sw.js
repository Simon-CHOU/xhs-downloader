const extFromContentType = (ct) => {
  if (!ct) return '';
  const m = String(ct).toLowerCase();
  if (m.includes('image/webp')) return '.webp';
  if (m.includes('image/png')) return '.png';
  if (m.includes('image/jpeg')) return '.jpg';
  if (m.includes('image/gif')) return '.gif';
  if (m.includes('video/mp4')) return '.mp4';
  if (m.includes('video/quicktime')) return '.mov';
  return '';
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

const safeName = (u, extHint) => {
  const url = new URL(u);
  let base = url.pathname.split('/').filter(Boolean).pop() || 'file';
  base = base.split('?')[0].split('#')[0];
  if (!/\.(jpg|jpeg|png|webp|gif|mp4|mov)$/i.test(base)) {
    const g = guessExt(u) || extHint || '';
    base += g || '';
  }
  return base;
};

const head = async (u) => {
  try {
    const r = await fetch(u, { method: 'HEAD', redirect: 'follow' });
    if (r && r.ok) return r.headers.get('content-type');
  } catch {}
  return '';
};

const api = typeof chrome !== 'undefined' ? chrome : typeof browser !== 'undefined' ? browser : null;
if (api)
api.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'DOWNLOAD_MEDIA' && Array.isArray(msg.urls)) {
    msg.urls.forEach(async (u) => {
      const ct = await head(u);
      const ext = extFromContentType(ct);
      const filename = safeName(u, ext);
      if (api.downloads && api.downloads.download) api.downloads.download({ url: u, filename, saveAs: false });
    });
  }
});