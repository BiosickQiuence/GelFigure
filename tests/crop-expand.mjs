/* Outward crop expansion after AI layout / perspective correction. */
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

export async function cropExpandChecks(browser, base, root = ROOT, engine = 'chromium') {
  const results = [], errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message));
  const check = async (name, fn) => {
    try { await fn(); results.push(['ok', 'crop-expand: ' + name]); }
    catch (e) { results.push(['FAIL', 'crop-expand: ' + name, e.stack || e.message]); }
  };

  const dragHandle = async (imgX, imgY, dxPx, dyPx) => {
    const rect = await p.locator('#editor').boundingBox();
    assert(rect && rect.width > 50 && rect.height > 50, 'Raw editor canvas must be visible');
    const pt = await p.evaluate(({ x, y }) => Editor.toScr(x, y), { x: imgX, y: imgY });
    const sx = rect.x + pt.x, sy = rect.y + pt.y;
    const scale = await p.evaluate(() => Editor.zoom());
    await p.mouse.move(sx, sy);
    await p.mouse.down();
    await p.mouse.move(sx + dxPx * scale, sy + dyPx * scale, { steps: 6 });
    await p.mouse.up();
  };

  try {
    await check('AI auto-flow crop can be dragged outward on all four sides while preserving exact pixels and annotations', async () => {
      await p.goto(`${base}/index.html?lang=en`);
      await p.waitForFunction(() => !!window.App && !!window.GelAIBeta && !!window.Perspective && !!window.Editor);
      await p.evaluate(async () => {
        try { localStorage.setItem('gelfigure.tour.done.v1', '1'); } catch (_) {}
        App.forceJsHash = true;
        const w = 241, h = 161, data = Float32Array.from({ length: w * h }, (_, i) => ((i % w) + 2 * Math.floor(i / w)) / (w + 2 * h));
        const buffer = Demo.encodeTiff16({ width: w, height: h, data });
        const input = await App.readInput({ name: 'synthetic_expand.tif', buffer });
        const raw = { w, h, data: input.img.data };
        const quad = (a, b, c, d) => [{ x: a, y: b }, { x: c, y: b }, { x: c, y: d }, { x: a, y: d }];
        const proposal = GelAIBeta.validate({
          schema_version: 1,
          image: { width: w, height: h },
          plane_quad: quad(0, 0, 1, 1),
          lane_count: 4,
          lanes: [
            { status: 'empty', quad: quad(0.05, 0.25, 0.13, 0.75) },
            { status: 'active', quad: quad(0.25, 0.25, 0.35, 0.75) },
            { status: 'active', quad: quad(0.45, 0.25, 0.55, 0.75) },
            { status: 'active', quad: quad(0.65, 0.25, 0.75, 0.75) }
          ]
        }, { width: w, height: h });
        const layout = GelAIBeta.plan(proposal, 0, raw);
        const corrected = Perspective.warp(raw, layout.spec, false);
        const markers = [{
          lane: 0,
          ladderId: 'dl2000',
          unit: 'bp',
          side: 'auto',
          bandMode: 'fixed',
          recognition: { method: 'ai', workflow: 'automatic', protocol: 1 },
          userAssigned: false,
          ladderLocked: true,
          bands: [
            { bp: 2000, y: 15, matched: true, manual: false, show: true, ref: true },
            { bp: 1000, y: 40, matched: true, manual: false, show: true, ref: false },
            { bp: 500, y: 65, matched: true, manual: false, show: true, ref: false }
          ],
          unassignedBands: [
            { y: null, size: 250, show: false },
            { y: 72, size: null, show: false }
          ]
        }];
        App.adoptAutomatic(input, layout, corrected, markers, 'dna');
        App.S.lanes[1].name = 'Sample A';
        App.S.lanes[2].name = 'Sample B';
        App.S.arrows.push({ y: 42, text: 'Target', side: 'right', size: true });
        App.S.brackets.push({ y1: 20, y2: 60, text: 'Range', side: 'right' });
        App.S.boxes.push({ x: 30, y: 18, w: 40, h: 35, text: 'ROI', dash: true });
        App.S.notes.push({ x: 50, y: 50, kind: 'text', text: 'Note 1' });
        App.commit();
        window.__before = {
          snap: App.snapshot(),
          sha: await App.sha256(App.srcBuffer),
          w: App.src.w,
          h: App.src.h,
          crop: { ...App.S.crop },
          pixel00: App.src.data[0],
          pixelMid: App.src.data[40 * App.src.w + 60],
          lanes: App.S.lanes.map(l => ({ x: l.x, name: l.name })),
          bands: App.S.markers[0].bands.map(b => b.y),
          unassigned: App.S.markers[0].unassignedBands.map(b => b.y),
          arrowY: App.S.arrows[0].y,
          bracket: [App.S.brackets[0].y1, App.S.brackets[0].y2],
          box: { x: App.S.boxes[0].x, y: App.S.boxes[0].y },
          note: { x: App.S.notes[0].x, y: App.S.notes[0].y }
        };
      });

      // Switch to Raw view, let stage-switch rAF settle, then fit full expandable canvas
      await p.locator('[data-stage-view="raw"]').click();
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await p.evaluate(() => { Editor.resize(); Editor.fitFull(); });

      const pre = await p.evaluate(() => ({
        bounds: Perspective.expandBounds?.(),
        hasBackdrop: !!Perspective.backdrop?.()
      }));
      assert(pre.bounds && pre.bounds.hasOutside, 'Expected surrounding original image bounds outside AI crop');
      assert(pre.hasBackdrop, 'Expected surrounding original image backdrop to render');

      // Drag West edge outward (-24 px)
      const c1 = await p.evaluate(() => ({ ...App.S.crop }));
      await dragHandle(c1.x, c1.y + c1.h / 2, -24, 0);

      // Drag North edge outward (-18 px)
      const c2 = await p.evaluate(() => ({ ...App.S.crop }));
      await dragHandle(c2.x + c2.w / 2, c2.y, 0, -18);

      // Drag East edge outward (+26 px)
      const c3 = await p.evaluate(() => ({ ...App.S.crop }));
      await dragHandle(c3.x + c3.w, c3.y + c3.h / 2, 26, 0);

      // Drag South edge outward (+20 px)
      const c4 = await p.evaluate(() => ({ ...App.S.crop }));
      await dragHandle(c4.x + c4.w / 2, c4.y + c4.h, 0, 20);

      const after = await p.evaluate(async () => {
        const direct = Perspective.warp(App.rawSrc, App.S.perspective, false);
        let warpDiff = 0;
        direct.data.forEach((v, i) => { warpDiff = Math.max(warpDiff, Math.abs(v - App.src.data[i])); });
        const dx = App.S.lanes[0].x - window.__before.lanes[0].x;
        const dy = App.S.markers[0].bands[0].y - window.__before.bands[0];
        const shifted00 = App.src.data[Math.round(dy) * App.src.w + Math.round(dx)];
        const shiftedMid = App.src.data[(40 + Math.round(dy)) * App.src.w + (60 + Math.round(dx))];
        return {
          shaSame: (await App.sha256(App.srcBuffer)) === window.__before.sha,
          w: App.src.w,
          h: App.src.h,
          beforeW: window.__before.w,
          beforeH: window.__before.h,
          crop: { ...App.S.crop },
          dx,
          dy,
          warpDiff,
          err00: Math.abs(shifted00 - window.__before.pixel00),
          errMid: Math.abs(shiftedMid - window.__before.pixelMid),
          lanesOk: App.S.lanes.every((l, i) => Math.abs(l.x - (window.__before.lanes[i].x + dx)) < 1e-6 && l.name === window.__before.lanes[i].name),
          bandsOk: App.S.markers[0].bands.every((b, i) => Math.abs(b.y - (window.__before.bands[i] + dy)) < 1e-6),
          unassignedNullKept: App.S.markers[0].unassignedBands[0].y === null,
          unassignedFiniteShifted: Math.abs(App.S.markers[0].unassignedBands[1].y - (window.__before.unassigned[1] + dy)) < 1e-6,
          arrowOk: Math.abs(App.S.arrows[0].y - (window.__before.arrowY + dy)) < 1e-6,
          bracketOk: Math.abs(App.S.brackets[0].y1 - (window.__before.bracket[0] + dy)) < 1e-6 && Math.abs(App.S.brackets[0].y2 - (window.__before.bracket[1] + dy)) < 1e-6,
          boxOk: Math.abs(App.S.boxes[0].x - (window.__before.box.x + dx)) < 1e-6 && Math.abs(App.S.boxes[0].y - (window.__before.box.y + dy)) < 1e-6,
          noteOk: Math.abs(App.S.notes[0].x - (window.__before.note.x + dx)) < 1e-6 && Math.abs(App.S.notes[0].y - (window.__before.note.y + dy)) < 1e-6,
          figSvgOk: App.buildFigure(false).svg.includes('data:image/png')
        };
      });

      assert(after.shaSame, 'Original source bytes must remain intact');
      assert(after.w > after.beforeW + 30, `Expected expanded width > ${after.beforeW + 30}, got ${after.w}`);
      assert(after.h > after.beforeH + 20, `Expected expanded height > ${after.beforeH + 20}, got ${after.h}`);
      assert(after.dx >= 15 && after.dy >= 10, `Expected positive left/top expansion shift, got dx=${after.dx}, dy=${after.dy}`);
      assert.equal(after.warpDiff, 0, 'Expanded raster must be directly warped from rawSrc');
      assert(after.err00 < 1e-6 && after.errMid < 1e-6, `Previously cropped pixels shifted inaccurately: ${after.err00}, ${after.errMid}`);
      assert(after.lanesOk && after.bandsOk && after.unassignedNullKept && after.unassignedFiniteShifted, 'Lanes and markers must stay aligned');
      assert(after.arrowOk && after.bracketOk && after.boxOk && after.noteOk, 'All annotations must stay aligned');
      assert(after.figSvgOk, 'Figure SVG must render cleanly after expansion');

      // Inward drag still works, and undo/redo restores cleanly
      const c5 = await p.evaluate(() => ({ ...App.S.crop }));
      await dragHandle(c5.x, c5.y + c5.h / 2, 12, 0);
      const afterInward = await p.evaluate(() => ({ ...App.S.crop }));
      assert(afterInward.x > c5.x && afterInward.w < c5.w, 'Inward crop adjustment must still work after outward expansion');

      const undoOk = await p.evaluate(() => {
        const snapNow = App.snapshot();
        for (let i = 0; i < 5; i++) App.undo();
        const backToStart = App.snapshot() === window.__before.snap && App.src.w === window.__before.w && App.src.h === window.__before.h;
        for (let i = 0; i < 5; i++) App.redo();
        const backToExpanded = App.snapshot() === snapNow;
        return { backToStart, backToExpanded };
      });
      assert(undoOk.backToStart && undoOk.backToExpanded, JSON.stringify(undoOk));
    });

    await check('tilted trapezoid perspective expands outward past a single frame border (allowOutside) and round-trips through .gelfig', async () => {
      const r = await p.evaluate(async () => {
        const w = 241, h = 161, data = Float32Array.from({ length: w * h }, (_, i) => ((i % w) + 2 * Math.floor(i / w)) / (w + 2 * h));
        const buffer = Demo.encodeTiff16({ width: w, height: h, data });
        await App.load({ name: 'tilted_expand.tif', buffer });
        App.setRotation(0);
        // Steeply tilted quad whose TR is very close to top border (y=6) while TL is at y=48
        Perspective.apply([{ x: 35, y: 48 }, { x: 205, y: 6 }, { x: 215, y: 112 }, { x: 45, y: 150 }]);
        const beforeW = App.src.w, beforeH = App.src.h;
        const eb = Perspective.expandBounds();
        // Expand upward by 35 px: TL stays inside raw image while TR extends above y=0
        const shift = Perspective.expandToCrop({ x: 0, y: -35, w: App.S.crop.w, h: App.S.crop.h + 35 });
        App.commit();
        const snap = App.snapshot();
        const log = Export.processingLog(App.S);
        const blob = await App.projectBlob();
        const pixels = App.src.data.slice();
        await App.openProject(await blob.arrayBuffer());
        let maxDiff = 0;
        pixels.forEach((v, i) => { maxDiff = Math.max(maxDiff, Math.abs(v - App.src.data[i])); });
        const fig = App.buildFigure(false);
        return {
          hasOutside: eb && eb.hasOutside,
          expanded: shift.expanded,
          grewH: App.src.h > beforeH + 20,
          sameW: App.src.w === beforeW,
          allowOutside: !!App.S.perspective.allowOutside,
          disclosed: !!log.perspectiveCorrection.extendedOutsideSourceBounds,
          roundTrip: App.snapshot() === snap && maxDiff === 0,
          figOk: fig.svg.includes('data:image/png')
        };
      });
      assert(Object.values(r).every(Boolean), JSON.stringify(r));
    });

    await check('RGB colour, D4 orientation (h, r90) and fine deskew rotation preserve alignment during outward expansion', async () => {
      const r = await p.evaluate(async () => {
        const w = 201, h = 141, rgb = new Uint8Array(w * h * 3);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const j = (y * w + x) * 3;
          rgb[j] = x; rgb[j + 1] = y; rgb[j + 2] = 64;
        }
        const buffer = Export.encodeTiffRGB(rgb, w, h, 300, 'Synthetic RGB');
        await App.load({ name: 'colour_expand.tif', buffer });
        App.setRotation(0); App.setDisplayMode('colour'); App.commit();
        Perspective.apply([{ x: 40, y: 30 }, { x: 150, y: 30 }, { x: 150, y: 100 }, { x: 40, y: 100 }]);
        const lane0 = App.S.lanes[0].x;
        const s1 = Perspective.expandToCrop({ x: -15, y: -10, w: App.S.crop.w + 30, h: App.S.crop.h + 20 });
        App.commit();
        const expectedRgb = Perspective.warp({ w: App.rawSrc.w, h: App.rawSrc.h, data: App.rawRGB }, App.S.perspective, true).data;
        const rgbExact = App.isColour() && expectedRgb.every((v, i) => v === App.sourceRGB[i]);
        const laneShifted = Math.abs(App.S.lanes[0].x - (lane0 + s1.dx)) < 1e-6;

        // Horizontal flip + expand left
        App.setOrient('h');
        const laneH = App.S.lanes[0].x, wH = App.src.w;
        const pxH = App.src.data[20 * wH + 20];
        const sH = Perspective.expandToCrop({ x: -10, y: 0, w: App.S.crop.w + 10, h: App.S.crop.h });
        App.commit();
        const flipOk = sH.expanded && App.src.w === wH + 10 && Math.abs(App.S.lanes[0].x - (laneH + sH.dx)) < 1e-6
          && Math.abs(App.src.data[20 * App.src.w + (20 + Math.round(sH.dx))] - pxH) < 1e-6;

        // Quarter turn r90 + expand top (reset auto-deskew rotation from quarter turn first)
        App.setOrient('r90');
        App.setRotation(0); App.commit();
        const hR90 = App.src.h, pxR90 = App.src.data[15 * App.src.w + 15];
        const sR90 = Perspective.expandToCrop({ x: 0, y: -12, w: App.S.crop.w, h: App.S.crop.h + 12 });
        App.commit();
        const r90Ok = sR90.expanded && App.src.h === hR90 + 12
          && Math.abs(App.src.data[(15 + Math.round(sR90.dy)) * App.src.w + 15] - pxR90) < 1e-6;

        // Fine rotation + expand outward
        App.setRotation(5); App.commit();
        const wRot = App.rot.w, hRot = App.rot.h;
        const pxRot = App.rot.data[30 * wRot + 30];
        const sRot = Perspective.expandToCrop({ x: -10, y: -8, w: App.S.crop.w + 18, h: App.S.crop.h + 14 });
        App.commit();
        const pxRotAfter = App.rot.data[Math.round(30 + sRot.dy) * App.rot.w + Math.round(30 + sRot.dx)];
        const rotOk = sRot.expanded && App.rot.w > wRot && App.rot.h > hRot
          && Math.abs(pxRotAfter - pxRot) < 0.015
          && App.S.crop.x >= 0 && App.S.crop.y >= 0 && App.S.crop.x + App.S.crop.w <= App.rot.w && App.S.crop.y + App.S.crop.h <= App.rot.h;

        return { rgbExact, laneShifted, flipOk, r90Ok, rotOk };
      });
      assert(Object.values(r).every(Boolean), JSON.stringify(r));
    });

    await check('Review Checklist expand-crop action and four-point perspective can also expand outward after AI crop', async () => {
      const r = await p.evaluate(async () => {
        const w = 241, h = 161, data = Float32Array.from({ length: w * h }, (_, i) => ((i % w) + 2 * Math.floor(i / w)) / (w + 2 * h));
        const buffer = Demo.encodeTiff16({ width: w, height: h, data });
        await App.load({ name: 'checklist_expand.tif', buffer });
        App.setRotation(0);
        // Tight perspective crop with rightmost lane very close to right edge so ReviewChecklist shows "Expand crop"
        Perspective.apply([{ x: 40, y: 20 }, { x: 160, y: 20 }, { x: 160, y: 120 }, { x: 40, y: 120 }]);
        App.S.lanes = [{ x: 18, name: '', hidden: false }, { x: 64, name: '', hidden: false }, { x: 112, name: '', hidden: false }];
        App.S.lanePitch = 46;
        App.commit();
        ReviewChecklist.render();
        const beforeW = App.src.w;
        const expandBtn = [...document.querySelectorAll('#reviewPanel button')].find(b => /Expand crop|扩大裁切/.test(b.textContent));
        if (!expandBtn) return { foundBtn: false };
        expandBtn.click();
        const afterChecklistW = App.src.w;

        // Also test four-point perspective outward corner selection
        const beforePt0X = App.S.perspective.points[0].x;
        Perspective.start();
        const clamped = Perspective.clampInputPoint({ x: -20, y: -10 });
        Perspective.points[0] = clamped;
        const spec = Perspective.specification(Perspective.points);
        Perspective.stop();
        Perspective.apply([clamped, Perspective.specification([{ x: 0, y: 0 }, { x: App.rot.w - 1, y: 0 }, { x: App.rot.w - 1, y: App.rot.h - 1 }, { x: 0, y: App.rot.h - 1 }]).points && { x: App.rot.w - 1, y: 0 }, { x: App.rot.w - 1, y: App.rot.h - 1 }, { x: 0, y: App.rot.h - 1 }]);
        const afterPerspPt0X = App.S.perspective.points[0].x;
        return {
          foundBtn: true,
          checklistExpanded: afterChecklistW > beforeW,
          clampedNegative: clamped.x < 0 && clamped.y < 0,
          specOutward: spec.points[0].x < beforePt0X,
          appliedOutward: afterPerspPt0X < beforePt0X
        };
      });
      assert(Object.values(r).every(Boolean), JSON.stringify(r));
    });

    await check('phone touch drag expands outward cleanly and pointercancel rolls back', async () => {
      const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        const q = await mobile.newPage();
        await q.goto(pathToFileURL(path.join(root, 'dist', 'GelFigure.html')).href + '?lang=zh');
        await q.waitForFunction(() => !!window.App && !!window.Perspective && !!window.Mobile);
        const ok = await q.evaluate(async () => {
          const w = 241, h = 161, data = Float32Array.from({ length: w * h }, (_, i) => ((i % w) + 2 * Math.floor(i / w)) / (w + 2 * h));
          const buffer = Demo.encodeTiff16({ width: w, height: h, data });
          await App.load({ name: 'phone_expand.tif', buffer });
          App.setRotation(0);
          Perspective.apply([{ x: 50, y: 30 }, { x: 180, y: 30 }, { x: 180, y: 120 }, { x: 50, y: 120 }]);
          Mobile.setView('raw');
          Editor.resize();
          Editor.fitFull();
          const beforeSnap = App.snapshot(), beforeW = App.src.w;
          const cv = document.getElementById('editor'), box = cv.getBoundingClientRect();
          const handle = Editor.toScr(App.S.crop.x, App.S.crop.y + App.S.crop.h / 2);
          const fire = (type, dx) => cv.dispatchEvent(new PointerEvent(type, {
            bubbles: true, pointerId: 9, pointerType: 'touch',
            clientX: box.x + handle.x + dx, clientY: box.y + handle.y
          }));
          // Cancelled drag must leave state unchanged
          fire('pointerdown', 0); fire('pointermove', -25); fire('pointercancel', -25);
          const cancelClean = App.snapshot() === beforeSnap;
          // Completed drag outward must expand
          fire('pointerdown', 0); fire('pointermove', -25); fire('pointerup', -25);
          return { cancelClean, expanded: App.src.w > beforeW + 5 };
        });
        assert(ok.cancelClean && ok.expanded, JSON.stringify(ok));
      } finally {
        await mobile.close();
      }
    });

    assert.deepEqual(errors, [], 'Unexpected page errors: ' + errors.join(' | '));
  } finally {
    await ctx.close();
  }
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  let ok = true;
  try {
    for (const engine of process.argv.slice(2).length ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit']) {
      const browser = await ({ chromium, firefox, webkit }[engine]).launch();
      try {
        const rows = await cropExpandChecks(browser, base, ROOT, engine);
        rows.forEach(([s, what, detail]) => console.log(engine, s === 'ok' ? 'PASS' : 'FAIL', what, detail ? '\n' + detail : ''));
        if (rows.some(r => r[0] !== 'ok')) ok = false;
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
  process.exitCode = ok ? 0 : 1;
}
