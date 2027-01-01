// Paste this into a browser tab that shows one picture. Then: ruler(zoom, x, y) shows the picture from (x, y), enlarged,
// with a grid numbered in the pixels of the picture itself. step: distance between the lines.
window.ruler = (zoom = 1, x = 0, y = 0, step = zoom >= 3 ? 10 : zoom >= 1.5 ? 20 : 50) => {
  const img = document.images[0], W = innerWidth, H = innerHeight; document.getElementById('ruler')?.remove();
  img.style.cssText = `position:fixed;left:${-x * zoom}px;top:${-y * zoom}px;width:${img.naturalWidth * zoom}px;height:${img.naturalHeight * zoom}px;max-width:none;max-height:none;margin:0;transform:none;cursor:default`;
  const c = document.createElement('canvas'), q = devicePixelRatio, g = c.getContext('2d'); c.id = 'ruler'; c.width = W * q; c.height = H * q; c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;z-index:9`; g.scale(q, q); g.font = '600 10px sans-serif'; g.textBaseline = 'top';
  const label = (s, a, b) => { const w = g.measureText(s).width; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(a, b, w + 4, 12); g.fillStyle = '#7ff'; g.fillText(s, a + 2, b + 1); };
  const lines = (from, size, draw) => { for (let n = Math.ceil(from / step) * step; (n - from) * zoom < size; n += step) { const bold = (n / step) % 5 === 0; g.fillStyle = bold ? 'rgba(0,255,255,.6)' : 'rgba(0,255,255,.25)'; draw((n - from) * zoom, n, bold); } };
  lines(x, W, (a) => g.fillRect(a, 0, 1, H)); lines(y, H, (b) => g.fillRect(0, b, W, 1));
  const every = Math.max(1, Math.ceil(34 / (step * zoom))) * step; lines(x, W, (a, n) => n % every === 0 && label(String(n), a + 1, 0)); lines(y, H, (b, n) => n % every === 0 && label(String(n), 0, b + 1));
  document.documentElement.append(c); return { picture: [img.naturalWidth, img.naturalHeight], shows: [x, y, Math.round(x + W / zoom), Math.round(y + H / zoom)] };
};
ruler(Math.min(innerWidth / document.images[0].naturalWidth, innerHeight / document.images[0].naturalHeight));
