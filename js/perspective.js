/* Four-point rectification. Saved corners are in decoded-source pixels; every render resamples
 * the original data, never a previous corrected raster. No image bytes enter undo state. */
(function (G) {
  'use strict';
  const App = G.App, E = G.Engine, L = G.L, $ = id => document.getElementById(id);
  const P = { points: null, state: null };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function validConvex(points) {
    if (!Array.isArray(points) || points.length !== 4) return false;
    if (points.some(p => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) return false;
    const crosses = points.map((a, i) => {
      const b = points[(i + 1) % 4], c = points[(i + 2) % 4];
      return (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    });
    return (crosses.every(v => v > 1) || crosses.every(v => v < -1)) && points.every((p, i) => distance(p, points[(i + 1) % 4]) >= 2);
  }
  function valid(points, w, h) {
    if (!validConvex(points)) return false;
    return !points.some(p => p.x < 0 || p.y < 0 || p.x > w - 1 || p.y > h - 1);
  }
  function homography(points) {
    const [a, b, c, d] = points;
    const dx = a.x - b.x + c.x - d.x, dy = a.y - b.y + c.y - d.y;
    const bx = b.x - c.x, by = b.y - c.y, dx2 = d.x - c.x, dy2 = d.y - c.y;
    const det = bx * dy2 - dx2 * by;
    const g = (dx * dy2 - dx2 * dy) / det, h = (bx * dy - dx * by) / det;
    const m = [b.x - a.x + g * b.x, d.x - a.x + h * d.x, a.x, b.y - a.y + g * b.y, d.y - a.y + h * d.y, a.y, g, h, 1];
    const [A, B, C, D, F, H, J, K, N] = m;
    const adj = [F * N - H * K, C * K - B * N, B * H - C * F, H * J - D * N, A * N - C * J, C * D - A * H, D * K - F * J, B * J - A * K, A * F - B * D];
    const determinant = A * adj[0] + B * adj[3] + C * adj[6];
    return { m, adj, determinant };
  }
  // Unit square -> quadrilateral homography (corners TL, TR, BR, BL).
  function mapping(points, inverse = false) {
    const h = homography(points);
    let m = h.m;
    if (inverse) {
      if (!Number.isFinite(h.determinant) || Math.abs(h.determinant) < 1e-10) throw new Error(L('校正矩阵不可逆，请调整四点', 'Correction matrix is singular; adjust the corners'));
      m = h.adj;
    }
    return (u, v) => { const den = m[6] * u + m[7] * v + m[8]; return { x: (m[0] * u + m[1] * v + m[2]) / den, y: (m[3] * u + m[4] * v + m[5]) / den }; };
  }
  function snapEdge(p, w, h) {
    const s = (v, max) => Math.abs(v) < 1e-7 ? 0 : Math.abs(v - max) < 1e-7 ? max : v;
    return { x: s(p.x, w - 1), y: s(p.y, h - 1) };
  }
  function quadOverlapsImage(points, w, h) {
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    if (Math.max(...xs) < 0 || Math.min(...xs) > w - 1 || Math.max(...ys) < 0 || Math.min(...ys) > h - 1) return false;
    if (points.some(p => p.x >= 0 && p.x <= w - 1 && p.y >= 0 && p.y <= h - 1)) return true;
    const hm = homography(points), m = hm.m;
    if (!Number.isFinite(hm.determinant) || Math.abs(hm.determinant) < 1e-10) return false;
    const den = m[6] * 0.5 + m[7] * 0.5 + m[8];
    const cx = (m[0] * 0.5 + m[1] * 0.5 + m[2]) / den, cy = (m[3] * 0.5 + m[4] * 0.5 + m[5]) / den;
    if (cx >= 0 && cx <= w - 1 && cy >= 0 && cy <= h - 1) return true;
    const inv = mapping(points, true);
    return [{ x: 0, y: 0 }, { x: w - 1, y: 0 }, { x: w - 1, y: h - 1 }, { x: 0, y: h - 1 }].some(q => {
      const uv = inv(q.x, q.y);
      return uv.x >= -1e-6 && uv.x <= 1 + 1e-6 && uv.y >= -1e-6 && uv.y <= 1 + 1e-6;
    });
  }

  function validate(spec, w, h) {
    const maxPixels = spec && spec.allowOutside ? Math.max(w * h * 2, 16777216) : Math.max(w * h, 16777216);
    const lim = Math.max(w, h) * 8;
    let geomOk = false;
    if (spec) {
      if (spec.allowOutside) {
        if (validConvex(spec.points) && spec.points.every(p => Math.abs(p.x) <= lim && Math.abs(p.y) <= lim) && quadOverlapsImage(spec.points, w, h)) {
          const hm = homography(spec.points), g = hm.m[6], hv = hm.m[7];
          geomOk = Number.isFinite(hm.determinant) && Math.abs(hm.determinant) >= 1e-10 && 1 + g > 1e-6 && 1 + hv > 1e-6 && 1 + g + hv > 1e-6;
        }
      } else {
        geomOk = valid(spec.points, w, h);
      }
    }
    if (!geomOk || !Number.isInteger(spec.w) || !Number.isInteger(spec.h) || spec.w < 3 || spec.h < 3 || spec.w > 32767 || spec.h > 32767 || spec.w * spec.h > maxPixels)
      throw new Error(L('校正范围无效：四点须组成图内的凸四边形，输出尺寸不能过大。', 'Invalid correction: choose a convex quadrilateral inside the image with a supported output size.'));
  }
  function warp(img, spec, rgb) {
    validate(spec, img.w, img.h);
    const point = mapping(spec.points), channels = rgb ? 3 : 1;
    const out = rgb ? new Uint8Array(spec.w * spec.h * 3) : new Float32Array(spec.w * spec.h);
    for (let y = 0; y < spec.h; y++) for (let x = 0; x < spec.w; x++) {
      const p = point(x / (spec.w - 1), y / (spec.h - 1));
      // Only floating-point roundoff reaches outside a validated convex source region.
      const sx = Math.max(0, Math.min(img.w - 1, p.x)), sy = Math.max(0, Math.min(img.h - 1, p.y));
      const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.min(img.w - 1, x0 + 1), y1 = Math.min(img.h - 1, y0 + 1), fx = sx - x0, fy = sy - y0;
      for (let k = 0; k < channels; k++) {
        const at = (xx, yy) => img.data[(yy * img.w + xx) * channels + k];
        out[(y * spec.w + x) * channels + k] = (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy;
      }
    }
    return { w: spec.w, h: spec.h, data: out };
  }
  // Undo the current deskew and D4 orientation, then the previous correction, if any.
  function sourcePoint(x, y) {
    const S = App.S, a = -S.rotation * Math.PI / 180, cx = (App.src.w - 1) / 2, cy = (App.src.h - 1) / 2;
    const rx = Math.cos(a) * (x - cx) - Math.sin(a) * (y - cy) + cx, ry = Math.sin(a) * (x - cx) + Math.cos(a) * (y - cy) + cy;
    const w = S.perspective ? S.perspective.w : App.rawSrc.w, h = S.perspective ? S.perspective.h : App.rawSrc.h, code = E.orientCode(S.orient);
    const o = E.orientPoint(code, 0, 0, w, h), ex = E.orientPoint(code, 1, 0, w, h), ey = E.orientPoint(code, 0, 1, w, h);
    const p = { x: (rx - o.x) * (ex.x - o.x) + (ry - o.y) * (ex.y - o.y), y: (rx - o.x) * (ey.x - o.x) + (ry - o.y) * (ey.y - o.y) };
    return S.perspective ? mapping(S.perspective.points)(p.x / (w - 1), p.y / (h - 1)) : p;
  }
  function rotPoint(sx, sy) {
    const S = App.S, w = S.perspective ? S.perspective.w : App.rawSrc.w, h = S.perspective ? S.perspective.h : App.rawSrc.h;
    let bx = sx, by = sy;
    if (S.perspective) {
      const uv = mapping(S.perspective.points, true)(sx, sy);
      bx = uv.x * (w - 1); by = uv.y * (h - 1);
    }
    const code = E.orientCode(S.orient);
    const o = E.orientPoint(code, 0, 0, w, h), ex = E.orientPoint(code, 1, 0, w, h), ey = E.orientPoint(code, 0, 1, w, h);
    const ox = o.x + bx * (ex.x - o.x) + by * (ey.x - o.x);
    const oy = o.y + bx * (ex.y - o.y) + by * (ey.y - o.y);
    if (!S.rotation) return { x: ox, y: oy };
    const a = S.rotation * Math.PI / 180, cx = (App.src.w - 1) / 2, cy = (App.src.h - 1) / 2;
    return { x: Math.cos(a) * (ox - cx) - Math.sin(a) * (oy - cy) + cx, y: Math.sin(a) * (ox - cx) + Math.cos(a) * (oy - cy) + cy };
  }
  function clipPolyHalfPlane(poly, evalFn, minVal) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const va = evalFn(a) - minVal, vb = evalFn(b) - minVal;
      if (va >= 0) out.push(a);
      if ((va >= 0) !== (vb >= 0)) {
        const t = va / (va - vb);
        out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
      }
    }
    return out;
  }
  function orientAxes(code, w, h) {
    const o = E.orientPoint(code, 0, 0, w, h), ex = E.orientPoint(code, 1, 0, w, h), ey = E.orientPoint(code, 0, 1, w, h);
    return { o, dx1: ex.x - o.x, dy1: ex.y - o.y, dx2: ey.x - o.x, dy2: ey.y - o.y };
  }
  function orientPads(base, code, bw, bh) {
    const { dx1, dy1, dx2, dy2 } = orientAxes(code, bw, bh);
    const out = { L: 0, R: 0, T: 0, B: 0 };
    const put = (vx, vy, val) => { if (vx < 0) out.L = val; else if (vx > 0) out.R = val; else if (vy < 0) out.T = val; else out.B = val; };
    put(-dx1, -dy1, base.L); put(dx1, dy1, base.R);
    put(-dx2, -dy2, base.T); put(dx2, dy2, base.B);
    return out;
  }
  function unorientPads(src, code, bw, bh) {
    const { dx1, dy1, dx2, dy2 } = orientAxes(code, bw, bh);
    const get = (vx, vy) => (vx < 0 ? src.L : vx > 0 ? src.R : vy < 0 ? src.T : src.B);
    return { L: get(-dx1, -dy1), R: get(dx1, dy1), T: get(-dx2, -dy2), B: get(dx2, dy2) };
  }
  function baseExpandPads(spec, rawW, rawH) {
    const hm = homography(spec.points), m = hm.m, adj = hm.adj;
    if (!Number.isFinite(hm.determinant) || Math.abs(hm.determinant) < 1e-10) return { L: 0, R: 0, T: 0, B: 0, edgePoly: [] };
    const fwd = (u, v) => { const d = m[6] * u + m[7] * v + m[8]; return { x: (m[0] * u + m[1] * v + m[2]) / d, y: (m[3] * u + m[4] * v + m[5]) / d }; };
    const inv = (x, y) => { const d = adj[6] * x + adj[7] * y + adj[8]; return { x: (adj[0] * x + adj[1] * y + adj[2]) / d, y: (adj[3] * x + adj[4] * y + adj[5]) / d }; };
    const center = fwd(0.5, 0.5);
    const den0 = adj[6] * center.x + adj[7] * center.y + adj[8];
    if (!Number.isFinite(den0) || Math.abs(den0) < 1e-12) return { L: 0, R: 0, T: 0, B: 0, edgePoly: [] };
    const safeDen = p => (adj[6] * p.x + adj[7] * p.y + adj[8]) / den0;
    const rawFrame = [{ x: 0, y: 0 }, { x: rawW - 1, y: 0 }, { x: rawW - 1, y: rawH - 1 }, { x: 0, y: rawH - 1 }];
    const clipped = clipPolyHalfPlane(rawFrame, safeDen, 0.2);
    if (clipped.length < 3) return { L: 0, R: 0, T: 0, B: 0, edgePoly: [] };
    const uvPoly = clipped.map(p => inv(p.x, p.y));
    const uMin = Math.min(0, ...uvPoly.map(p => p.x)), uMax = Math.max(1, ...uvPoly.map(p => p.x));
    const vMin = Math.min(0, ...uvPoly.map(p => p.y)), vMax = Math.max(1, ...uvPoly.map(p => p.y));
    const maxPixels = Math.max(rawW * rawH * 2, 16777216), lim = Math.max(rawW, rawH) * 6;
    const evalT = t => {
      const u0 = t * uMin, u1 = 1 + t * (uMax - 1), v0 = t * vMin, v1 = 1 + t * (vMax - 1);
      const L = Math.max(0, Math.ceil(-u0 * (spec.w - 1) - 1e-7));
      const R = Math.max(0, Math.ceil((u1 - 1) * (spec.w - 1) - 1e-7));
      const T = Math.max(0, Math.ceil(-v0 * (spec.h - 1) - 1e-7));
      const B = Math.max(0, Math.ceil((v1 - 1) * (spec.h - 1) - 1e-7));
      const nw = spec.w + L + R, nh = spec.h + T + B;
      if (nw > 32767 || nh > 32767 || nw * nh > maxPixels) return null;
      const eu0 = -L / (spec.w - 1), eu1 = (spec.w - 1 + R) / (spec.w - 1);
      const ev0 = -T / (spec.h - 1), ev1 = (spec.h - 1 + B) / (spec.h - 1);
      const corners = [[eu0, ev0], [eu1, ev0], [eu1, ev1], [eu0, ev1]];
      if (corners.some(([u, v]) => m[6] * u + m[7] * v + m[8] < 0.15)) return null;
      const pts = corners.map(([u, v]) => snapEdge(fwd(u, v), rawW, rawH));
      if (!validConvex(pts) || pts.some(p => Math.abs(p.x) > lim || Math.abs(p.y) > lim)) return null;
      return { L, R, T, B };
    };
    let best = evalT(1);
    if (!best) {
      let lo = 0, hi = 1;
      best = { L: 0, R: 0, T: 0, B: 0 };
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2, res = evalT(mid);
        if (res) { best = res; lo = mid; } else hi = mid;
      }
    }
    const edgeFrame = [{ x: -0.5, y: -0.5 }, { x: rawW - 0.5, y: -0.5 }, { x: rawW - 0.5, y: rawH - 0.5 }, { x: -0.5, y: rawH - 0.5 }];
    const edgeClipped = clipPolyHalfPlane(edgeFrame, safeDen, 0.2);
    const edgePoly = edgeClipped.length >= 3 ? edgeClipped.map(p => inv(p.x, p.y)) : [];
    return { ...best, edgePoly };
  }
  let boundsCache = null, backdropCache = null;
  function expandBounds() {
    const S = App.S;
    if (!S || !S.perspective || !App.rawSrc) return null;
    App.ensureRot();
    const key = [S.file?.sha256 || '', JSON.stringify(S.perspective), S.orient || '', S.rotation || 0, App.src.w, App.src.h].join('|');
    if (boundsCache && boundsCache.key === key) return boundsCache.value;
    const spec = S.perspective, code = E.orientCode(S.orient);
    const basePad = baseExpandPads(spec, App.rawSrc.w, App.rawSrc.h);
    const srcPad = orientPads(basePad, code, spec.w, spec.h);
    const hasOutside = srcPad.L > 0 || srcPad.R > 0 || srcPad.T > 0 || srcPad.B > 0;
    const { o, dx1, dy1, dx2, dy2 } = orientAxes(code, spec.w, spec.h);
    const a = (S.rotation || 0) * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
    const cx = (App.src.w - 1) / 2, cy = (App.src.h - 1) / 2;
    const baseToRot = (bx, by) => {
      const ox = o.x + bx * dx1 + by * dx2, oy = o.y + bx * dy1 + by * dy2;
      if (!S.rotation) return { x: ox, y: oy };
      return { x: co * (ox - cx) - si * (oy - cy) + cx, y: si * (ox - cx) + co * (oy - cy) + cy };
    };
    const photoPoly = basePad.edgePoly.map(uv => {
      const pt = baseToRot(uv.x * (spec.w - 1), uv.y * (spec.h - 1));
      return { x: pt.x + 0.5, y: pt.y + 0.5 };
    });
    let minX = -srcPad.L, maxX = App.src.w + srcPad.R, minY = -srcPad.T, maxY = App.src.h + srcPad.B;
    if (S.rotation) {
      const srcCorners = [
        { x: -srcPad.L, y: -srcPad.T }, { x: App.src.w - 1 + srcPad.R, y: -srcPad.T },
        { x: App.src.w - 1 + srcPad.R, y: App.src.h - 1 + srcPad.B }, { x: -srcPad.L, y: App.src.h - 1 + srcPad.B }
      ].map(q => ({ x: co * (q.x - cx) - si * (q.y - cy) + cx, y: si * (q.x - cx) + co * (q.y - cy) + cy }));
      const xs = srcCorners.map(q => q.x).concat(photoPoly.map(q => q.x), [0, App.rot.w]);
      const ys = srcCorners.map(q => q.y).concat(photoPoly.map(q => q.y), [0, App.rot.h]);
      minX = Math.floor(Math.min(...xs)); maxX = Math.ceil(Math.max(...xs));
      minY = Math.floor(Math.min(...ys)); maxY = Math.ceil(Math.max(...ys));
    }
    const value = { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY, srcPad, basePad, photoPoly, hasOutside };
    boundsCache = { key, value };
    return value;
  }
  function backdrop() {
    const bounds = expandBounds();
    if (!bounds || !bounds.hasOutside) return null;
    const S = App.S, lv = App.displayLevels(), colour = App.isColour();
    const key = [boundsCache.key, colour, lv.black, lv.white, lv.gamma, lv.invert].join('|');
    if (backdropCache && backdropCache.key === key) return backdropCache.value;
    const maxEdge = 1280, sc = Math.min(1, maxEdge / Math.max(bounds.w, bounds.h, 1));
    const cw = Math.max(2, Math.round(bounds.w * sc)), ch = Math.max(2, Math.round(bounds.h * sc));
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const id = new ImageData(cw, ch), px = id.data;
    // Precompute affine map: App.rot (rx, ry) -> perspective unit coords (u, v)
    const spec = S.perspective, code = E.orientCode(S.orient);
    const { o, dx1, dy1, dx2, dy2 } = orientAxes(code, spec.w, spec.h);
    const a = -(S.rotation || 0) * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
    const cx = (App.src.w - 1) / 2, cy = (App.src.h - 1) / 2;
    const rotToUV = (rx, ry) => {
      const ox = co * (rx - cx) - si * (ry - cy) + cx, oy = si * (rx - cx) + co * (ry - cy) + cy;
      return {
        u: ((ox - o.x) * dx1 + (oy - o.y) * dy1) / (spec.w - 1),
        v: ((ox - o.x) * dx2 + (oy - o.y) * dy2) / (spec.h - 1)
      };
    };
    const p00 = rotToUV(0, 0), p10 = rotToUV(1, 0), p01 = rotToUV(0, 1);
    const au = p10.u - p00.u, bu = p01.u - p00.u, cu = p00.u;
    const av = p10.v - p00.v, bv = p01.v - p00.v, cv0 = p00.v;
    const m = homography(spec.points).m;
    const rawW = App.rawSrc.w, rawH = App.rawSrc.h, rwMax = rawW - 1, rhMax = rawH - 1;
    const rawData = colour && App.rawRGB ? App.rawRGB : App.rawSrc.data;
    const isRgb = colour && !!App.rawRGB;
    let lut = null, lo = 0, lsc = 0;
    if (!isRgb) {
      lut = new Uint8ClampedArray(4096);
      for (let i = 0; i < 4096; i++) {
        let t = i / 4095;
        if (lv.gamma && lv.gamma !== 1) t = Math.pow(t, 1 / lv.gamma);
        if (lv.invert) t = 1 - t;
        lut[i] = Math.round(t * 255);
      }
      lo = lv.black; lsc = 4095 / Math.max(1e-6, lv.white - lv.black);
    }
    const stepX = bounds.w / cw, stepY = bounds.h / ch;
    for (let py = 0; py < ch; py++) {
      const ry = bounds.minY + (py + 0.5) * stepY - 0.5;
      const uRow = bu * ry + cu, vRow = bv * ry + cv0;
      for (let qx = 0; qx < cw; qx++) {
        const rx = bounds.minX + (qx + 0.5) * stepX - 0.5;
        const u = au * rx + uRow, v = av * rx + vRow;
        const den = m[6] * u + m[7] * v + m[8];
        if (den <= 1e-6) continue;
        const sx = (m[0] * u + m[1] * v + m[2]) / den;
        const sy = (m[3] * u + m[4] * v + m[5]) / den;
        if (sx < -0.5 || sx > rawW - 0.5 || sy < -0.5 || sy > rawH - 0.5) continue;
        const csx = sx < 0 ? 0 : sx > rwMax ? rwMax : sx;
        const csy = sy < 0 ? 0 : sy > rhMax ? rhMax : sy;
        const x0 = csx | 0, y0 = csy | 0, x1 = x0 < rwMax ? x0 + 1 : rwMax, y1 = y0 < rhMax ? y0 + 1 : rhMax;
        const fx = csx - x0, fy = csy - y0, w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        const j = (py * cw + qx) * 4;
        if (isRgb) {
          const i00 = (y0 * rawW + x0) * 3, i10 = (y0 * rawW + x1) * 3, i01 = (y1 * rawW + x0) * 3, i11 = (y1 * rawW + x1) * 3;
          px[j] = Math.round(rawData[i00] * w00 + rawData[i10] * w10 + rawData[i01] * w01 + rawData[i11] * w11);
          px[j + 1] = Math.round(rawData[i00 + 1] * w00 + rawData[i10 + 1] * w10 + rawData[i01 + 1] * w01 + rawData[i11 + 1] * w11);
          px[j + 2] = Math.round(rawData[i00 + 2] * w00 + rawData[i10 + 2] * w10 + rawData[i01 + 2] * w01 + rawData[i11 + 2] * w11);
          px[j + 3] = 255;
        } else {
          const val = rawData[y0 * rawW + x0] * w00 + rawData[y0 * rawW + x1] * w10 + rawData[y1 * rawW + x0] * w01 + rawData[y1 * rawW + x1] * w11;
          let k = ((val - lo) * lsc) | 0;
          k = k < 0 ? 0 : k > 4095 ? 4095 : k;
          const gv = lut[k];
          px[j] = px[j + 1] = px[j + 2] = gv; px[j + 3] = 255;
        }
      }
    }
    cv.getContext('2d').putImageData(id, 0, 0);
    const value = { canvas: cv, x: bounds.minX, y: bounds.minY, w: bounds.w, h: bounds.h, bounds };
    backdropCache = { key, value };
    return value;
  }
  function clampInputPoint(p) {
    const r = App.ensureRot();
    if (!App.S?.perspective) {
      return { x: Math.max(0, Math.min(r.w - 1, p.x)), y: Math.max(0, Math.min(r.h - 1, p.y)) };
    }
    const eb = expandBounds();
    const q = eb ? { x: Math.max(eb.minX, Math.min(eb.maxX - 1, p.x)), y: Math.max(eb.minY, Math.min(eb.maxY - 1, p.y)) } : p;
    const s = sourcePoint(q.x, q.y);
    const rw = App.rawSrc.w - 1, rh = App.rawSrc.h - 1;
    if (Number.isFinite(s.x) && Number.isFinite(s.y) && s.x >= 0 && s.x <= rw && s.y >= 0 && s.y <= rh) return q;
    const cs = { x: Math.max(0, Math.min(rw, Number.isFinite(s.x) ? s.x : rw / 2)), y: Math.max(0, Math.min(rh, Number.isFinite(s.y) ? s.y : rh / 2)) };
    const back = rotPoint(cs.x, cs.y);
    return Number.isFinite(back.x) && Number.isFinite(back.y) ? back : { x: Math.max(0, Math.min(r.w - 1, p.x)), y: Math.max(0, Math.min(r.h - 1, p.y)) };
  }
  function expandToCrop(rect) {
    const S = App.S, rot = App.ensureRot();
    if (!S || !S.perspective || !App.rawSrc) {
      const x0 = Math.max(0, Math.min(rot.w - 10, Math.round(rect.x)));
      const y0 = Math.max(0, Math.min(rot.h - 10, Math.round(rect.y)));
      const x1 = Math.max(x0 + 10, Math.min(rot.w, Math.round(rect.x + rect.w)));
      const y1 = Math.max(y0 + 10, Math.min(rot.h, Math.round(rect.y + rect.h)));
      S.crop = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      return { dx: 0, dy: 0, expanded: false };
    }
    const bounds = expandBounds();
    if (!bounds) return { dx: 0, dy: 0, expanded: false };
    const x0 = Math.max(bounds.minX, Math.min(bounds.maxX - 10, rect.x));
    const y0 = Math.max(bounds.minY, Math.min(bounds.maxY - 10, rect.y));
    const x1 = Math.max(x0 + 10, Math.min(bounds.maxX, rect.x + rect.w));
    const y1 = Math.max(y0 + 10, Math.min(bounds.maxY, rect.y + rect.h));
    if (x0 >= 0 && y0 >= 0 && x1 <= rot.w && y1 <= rot.h) {
      S.crop = { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
      return { dx: 0, dy: 0, expanded: false };
    }
    const srcW = App.src.w, srcH = App.src.h, maxPad = bounds.srcPad;
    let padL = 0, padR = 0, padT = 0, padB = 0, dx = 0, dy = 0;
    if (!S.rotation) {
      padL = Math.max(0, Math.min(maxPad.L, Math.ceil(-x0)));
      padR = Math.max(0, Math.min(maxPad.R, Math.ceil(x1 - srcW)));
      padT = Math.max(0, Math.min(maxPad.T, Math.ceil(-y0)));
      padB = Math.max(0, Math.min(maxPad.B, Math.ceil(y1 - srcH)));
      dx = padL; dy = padT;
    } else {
      const a = S.rotation * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
      const cx = (srcW - 1) / 2, cy = (srcH - 1) / 2;
      const unrot = (x, y) => ({ x: co * (x - cx) + si * (y - cy) + cx, y: -si * (x - cx) + co * (y - cy) + cy });
      const corners = [unrot(x0, y0), unrot(x1 - 1, y0), unrot(x1 - 1, y1 - 1), unrot(x0, y1 - 1)];
      padL = Math.max(0, Math.min(maxPad.L, Math.ceil(-Math.min(0, ...corners.map(p => p.x)))));
      padR = Math.max(0, Math.min(maxPad.R, Math.ceil(Math.max(srcW - 1, ...corners.map(p => p.x)) - (srcW - 1))));
      padT = Math.max(0, Math.min(maxPad.T, Math.ceil(-Math.min(0, ...corners.map(p => p.y)))));
      padB = Math.max(0, Math.min(maxPad.B, Math.ceil(Math.max(srcH - 1, ...corners.map(p => p.y)) - (srcH - 1))));
      const shiftOf = () => {
        const hx = (padL - padR) / 2, hy = (padT - padB) / 2;
        return { x: co * hx - si * hy + (padL + padR) / 2, y: si * hx + co * hy + (padT + padB) / 2 };
      };
      for (let iter = 0; iter < 4; iter++) {
        const d = shiftOf();
        const nw = srcW + padL + padR, nh = srcH + padT + padB;
        let bumped = false;
        if (x0 + d.x < 0 && padL < maxPad.L) { padL = Math.min(maxPad.L, padL + Math.ceil(-(x0 + d.x))); bumped = true; }
        if (x1 + d.x > nw && padR < maxPad.R) { padR = Math.min(maxPad.R, padR + Math.ceil(x1 + d.x - nw)); bumped = true; }
        if (y0 + d.y < 0 && padT < maxPad.T) { padT = Math.min(maxPad.T, padT + Math.ceil(-(y0 + d.y))); bumped = true; }
        if (y1 + d.y > nh && padB < maxPad.B) { padB = Math.min(maxPad.B, padB + Math.ceil(y1 + d.y - nh)); bumped = true; }
        if (!bumped) break;
      }
      const d = shiftOf();
      dx = d.x; dy = d.y;
    }
    if (!padL && !padR && !padT && !padB) {
      const cx0 = Math.max(0, Math.min(rot.w - 10, Math.round(x0)));
      const cy0 = Math.max(0, Math.min(rot.h - 10, Math.round(y0)));
      const cx1 = Math.max(cx0 + 10, Math.min(rot.w, Math.round(x1)));
      const cy1 = Math.max(cy0 + 10, Math.min(rot.h, Math.round(y1)));
      S.crop = { x: cx0, y: cy0, w: cx1 - cx0, h: cy1 - cy0 };
      return { dx: 0, dy: 0, expanded: false };
    }
    const spec = S.perspective, code = E.orientCode(S.orient);
    const bp = unorientPads({ L: padL, R: padR, T: padT, B: padB }, code, spec.w, spec.h);
    const u0 = -bp.L / (spec.w - 1), u1 = (spec.w - 1 + bp.R) / (spec.w - 1);
    const v0 = -bp.T / (spec.h - 1), v1 = (spec.h - 1 + bp.B) / (spec.h - 1);
    const fwd = mapping(spec.points), rawW = App.rawSrc.w, rawH = App.rawSrc.h;
    const newPoints = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => snapEdge(fwd(u, v), rawW, rawH));
    const newSpec = {
      points: newPoints,
      w: spec.w + bp.L + bp.R,
      h: spec.h + bp.T + bp.B,
      ...(valid(newPoints, rawW, rawH) ? {} : { allowOutside: true })
    };
    validate(newSpec, rawW, rawH);
    const before = Object.assign({}, App);
    App.S = JSON.parse(JSON.stringify(S));
    const candidate = App.S;
    try {
      candidate.perspective = newSpec;
      candidate.lanes.forEach(l => { l.x += dx; });
      candidate.markers.forEach(m => { App.coordinateBands(m).forEach(b => { b.y += dy; }); });
      candidate.arrows.forEach(a => { a.y += dy; });
      (candidate.brackets || []).forEach(b => { b.y1 += dy; b.y2 += dy; });
      (candidate.boxes || []).forEach(b => { b.x += dx; b.y += dy; });
      (candidate.notes || []).forEach(n => { n.x += dx; n.y += dy; });
      App.cropMeta = null; App._emptyKey = null;
      App.ensureSrc();
      const newRot = App.ensureRot();
      const cx0 = Math.max(0, Math.min(newRot.w - 10, Math.round(x0 + dx)));
      const cy0 = Math.max(0, Math.min(newRot.h - 10, Math.round(y0 + dy)));
      const cx1 = Math.max(cx0 + 10, Math.min(newRot.w, Math.round(x1 + dx)));
      const cy1 = Math.max(cy0 + 10, Math.min(newRot.h, Math.round(y1 + dy)));
      candidate.crop = { x: cx0, y: cy0, w: cx1 - cx0, h: cy1 - cy0 };
      App.updateSaturation();
    } catch (error) {
      Object.keys(App).forEach(key => { if (!(key in before)) delete App[key]; });
      Object.assign(App, before);
      throw error;
    }
    Object.keys(S).forEach(key => { delete S[key]; });
    Object.assign(S, candidate);
    App.S = S;
    boundsCache = null; backdropCache = null;
    return { dx, dy, expanded: true };
  }
  function specification(points, rawImage) {
    const r = rawImage || App.ensureRot();
    const ok = !rawImage && App.S?.perspective ? validConvex(points) : valid(points, r.w, r.h);
    if (!ok) throw new Error(L('四点不能交叉、重合或凹陷，请按左上、右上、右下、左下调整。', 'Keep a convex quadrilateral in top-left, top-right, bottom-right, bottom-left order.'));
    const w = Math.round(Math.max(distance(points[0], points[1]), distance(points[3], points[2]))) + 1;
    const h = Math.round(Math.max(distance(points[0], points[3]), distance(points[1], points[2]))) + 1;
    const source = rawImage || App.rawSrc;
    const spec = { points: rawImage ? points : points.map(p => snapEdge(sourcePoint(p.x, p.y), source.w, source.h)), w, h };
    validate(spec, source.w, source.h);
    return spec;
  }
  function setLayout(state, layout) {
    state.lanes = JSON.parse(JSON.stringify(layout.lanes));
    state.lanePitch = layout.pitch;
    state.laneHalfW = layout.halfWidth;
    state.laneLinked = false;
    state.gelAIBeta = JSON.parse(JSON.stringify(layout.meta));
    if (layout.meta.removedInternalLanes) {
      state.style.spliceStyle = state.style.spliceStyle === 'line' ? 'line' : 'gap';
      state.style.spliceGapPt = Math.max(1.5, state.style.spliceGapPt || 0);
    }
  }
  function apply(points, layout = null) {
    const spec = specification(points), S = App.S;
    if(layout&&(!layout.meta||typeof layout.meta!=='object'||!Number.isFinite(layout.pitch)||layout.pitch<=0||!Number.isFinite(layout.halfWidth)||layout.halfWidth<=0||!Array.isArray(layout.lanes)||!layout.lanes.length||layout.lanes.length>200||!layout.lanes.some(l=>!l.hidden)||layout.lanes.some((l,i)=>!Number.isFinite(l.x)||l.x<0||l.x>spec.w-1||(i&&l.x-layout.lanes[i-1].x<1))))throw new Error(L('AI 泳道定位无效，未应用','Invalid AI lane positions; nothing applied'));
    // Compute against a candidate state and restore every derived cache on failure.
    const before = Object.assign({}, App);
    App.S = JSON.parse(JSON.stringify(S));
    const candidate = App.S;
    try {
    candidate.perspective = spec; candidate.orient = ''; candidate.rotation = 0; candidate.autoRotation = 0;
    candidate.crop = { x: 0, y: 0, w: spec.w, h: spec.h };
    ['lanes', 'markers', 'groups', 'conditions', 'arrows', 'boxes', 'brackets', 'labels', 'notes'].forEach(k => { candidate[k] = []; });
    App.selLane = App.selArrow = -1; App.selAnno = null;
    App.cropMeta = null; App._emptyKey = null; App.laneNotice = App.ladderNotice = null;
    App.ensureSrc(); App.ensureRot();
    if(layout){
      if(candidate.gelAIBeta)candidate.layoutHistory=(candidate.layoutHistory||[]).concat(candidate.gelAIBeta);
      setLayout(candidate, layout);
    }else{
      if(candidate.gelAIBeta)candidate.layoutHistory=(candidate.layoutHistory||[]).concat(candidate.gelAIBeta);
      delete candidate.gelAIBeta;App.autoLanes();App.autoMarkers();
    }
    App.updateSaturation();
    candidate.currentSources = Object.assign({}, candidate.currentSources, {lanes: layout ? 'ai-reviewed' : 'local', markers: 'local'});
    if (layout) App.setResetBaseline();
    } catch (error) { Object.keys(App).forEach(key=>{if(!(key in before))delete App[key];});Object.assign(App, before);throw error; }
    // Keep the existing state identity so open editors can observe one successful change.
    Object.keys(S).forEach(key => { delete S[key]; }); Object.assign(S, candidate); App.S = S;
    boundsCache = null; backdropCache = null;
    App.commit();
  }
  function stop() {
    P.points = null; P.state = null;
    $('perspectiveTools').classList.add('hidden');
    $('btnPerspective').disabled = false;
    G.Editor.draw();
  }
  function start() {
    if (!App.S) return;
    G.FigEdit.flush(); G.FigEdit.setMode(null);
    App.selLane = App.selArrow = -1; App.selAnno = null;
    P.state = App.S;
    const c = App.S.crop, r = App.ensureRot(), x = Math.max(0, c.x), y = Math.max(0, c.y), right = Math.min(r.w - 1, c.x + c.w - 1), bottom = Math.min(r.h - 1, c.y + c.h - 1);
    P.points = [{ x, y }, { x: right, y }, { x: right, y: bottom }, { x, y: bottom }];
    $('perspectiveTools').classList.remove('hidden'); $('btnPerspective').disabled = true;
    $('perspectiveError').textContent = '';
    if (G.Mobile) G.Mobile.setView('raw');
    G.Editor.fitFull();
  }
  function draw(ctx, toScr) {
    if (!P.points || P.state !== App.S) return false;
    const ps = P.points.map(p => toScr(p.x, p.y));
    ctx.save(); ctx.strokeStyle = '#ff4d4f'; ctx.fillStyle = 'rgba(255,77,79,.12)'; ctx.lineWidth = 2; ctx.setLineDash([]);
    ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Projected grid shows the plane that will become rectangular.
    if (App.S.perspective ? validConvex(P.points) : valid(P.points, App.rot.w, App.rot.h)) {
      const at = mapping(P.points); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
      for (const t of [.25, .5, .75]) for (const ends of [[[t, 0], [t, 1]], [[0, t], [1, t]]]) {
        ctx.beginPath(); ends.forEach(([u, v], i) => { const p = at(u, v), s = toScr(p.x, p.y); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.stroke();
      }
    }
    ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ps.forEach((p, i) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ff4d4f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9e2224'; ctx.fillText(String(i + 1), p.x, p.y); });
    ctx.restore(); return true;
  }
  function hit(sx, sy, toScr) {
    let index = -1, best = 24;
    P.points.forEach((p, i) => { const s = toScr(p.x, p.y), d = Math.hypot(sx - s.x, sy - s.y); if (d < best) { best = d; index = i; } });
    return index;
  }
  G.Perspective = Object.assign(P, { valid, mapping, validate, warp, sourcePoint, rotPoint, clampInputPoint, expandBounds, backdrop, expandToCrop, specification, setLayout, apply, start, stop, draw, hit });
  $('btnPerspective').onclick = start;
  $('cancelPerspective').onclick = stop;
  $('applyPerspective').onclick = () => {
    if (!P.points || P.state !== App.S) return;
    try { specification(P.points); } catch (e) { $('perspectiveError').textContent = e.message; return; }
    if (!confirm(L('将所选四边形拉正为矩形，并重新识别泳道和 Marker。现有名称、标注、分组和剪除设置会清空；可撤销。原始文件保留。继续？', 'Rectify the selected quadrilateral and re-detect lanes and markers? Existing names, annotations, groups and removed-lane settings will be cleared. You can undo; the original file is retained.'))) return;
    const points = P.points; stop();
    try { apply(points); G.Editor.fitFull(); G.UI.toast(L('已完成透视校正，请核对泳道和 Marker（可撤销）', 'Perspective corrected; check lanes and markers (undo available)'), 5000); }
    catch (e) { G.UI.toast(e.message, 5000); }
  };
  App.on(what => {
    if (what === 'loaded') { boundsCache = null; backdropCache = null; }
    if (P.points && (P.state !== App.S || what === 'change' || what === 'loaded')) stop();
  });
  window.addEventListener('keydown', e => { if (P.points && e.key === 'Escape') { e.preventDefault(); stop(); } });
})(window);
