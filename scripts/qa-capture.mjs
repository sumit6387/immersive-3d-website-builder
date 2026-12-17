#!/usr/bin/env node
// Multi-viewport screenshot + error capture for immersive 3D sites.
// Usage: node qa-capture.mjs <url> [outDir] [--stations] [--scroll] [--headed]
// Needs `playwright` installed in the project being tested (resolved from the current directory).
// Contract with the site: window.__sceneReady = true when the first frames render,
// [data-station="<id>"] on station controls, [data-hotspot="<id>"] on hotspot buttons.
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const flags = new Set(args.filter(a => a.startsWith('--')))
const [url, outDir = 'qa-capture'] = args.filter(a => !a.startsWith('--'))
if (!url) { console.error('usage: node qa-capture.mjs <url> [outDir] [--stations] [--scroll] [--headed]'); process.exit(1) }

let chromium
try { ({ chromium } = createRequire(path.join(process.cwd(), 'noop.js'))('playwright')) }
catch { console.error('playwright not found in this project. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2) }

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 834, height: 1112 }, hasTouch: true },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
}
const wait = ms => new Promise(r => setTimeout(r, ms))
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  headless: !flags.has('--headed'),
  args: ['--use-angle=default', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const report = { url, date: new Date().toISOString(), headed: flags.has('--headed'), viewports: {} }

// World position of every mesh/points/instance, via window.__scene (no three import needed in the page).
const snapshotScene = page => page.evaluate(() => {
  const scene = window.__scene; if (!scene) return null
  scene.updateMatrixWorld(true)
  const pts = [], label = o => o.name || `${o.type}:${o.uuid.slice(0, 8)}`
  scene.traverse(o => {
    if (!o.isMesh && !o.isPoints) return
    if (o.isInstancedMesh) {
      const m = new o.matrixWorld.constructor(), v = new o.position.constructor()
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m); v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld)
        pts.push([`${label(o)}#${i}`, v.x, v.y, v.z])
      }
    } else { const e = o.matrixWorld.elements; pts.push([label(o), e[12], e[13], e[14]]) }
  })
  const c = window.__camera?.position
  return { pts, camera: c ? [c.x, c.y, c.z] : null }
})

// Fast, erratic pointer input over the canvas, then check nothing flew off or became NaN.
async function pointerStress(page) {
  const box = await page.evaluate(() => {
    const c = document.querySelector('canvas'); if (!c) return null
    const b = c.getBoundingClientRect()
    const x0 = Math.max(b.left, 0), y0 = Math.max(b.top, 0)
    const w = Math.min(b.right, innerWidth) - x0, h = Math.min(b.bottom, innerHeight) - y0
    // drag start must hit the canvas itself, not a DOM control (a click there could navigate)
    let start = null
    for (let i = 0; i < 40 && !start; i++) {
      const x = x0 + w * (0.2 + 0.6 * Math.random()), y = y0 + h * (0.2 + 0.6 * Math.random())
      if (document.elementFromPoint(x, y) === c) start = [x, y]
    }
    return { x0, y0, w, h, start }
  })
  if (!box) return { skipped: 'no canvas' }
  const urlBefore = page.url()
  const before = await snapshotScene(page)
  const rand = () => [box.x0 + 2 + Math.random() * (box.w - 4), box.y0 + 2 + Math.random() * (box.h - 4)]

  // single-event jumps across the whole canvas, a few per frame: huge per-frame deltas
  for (let i = 0; i < 300; i++) {
    const [x, y] = i % 2 ? rand() : [box.x0 + (i % 4 < 2 ? 2 : box.w - 2), box.y0 + Math.random() * box.h]
    await page.mouse.move(x, y)
    if (i % 3 === 0) await wait(16)
  }
  // fast drag (camera controls, draggable objects)
  if (box.start) {
    await page.mouse.move(...box.start); await page.mouse.down()
    for (let i = 0; i < 60; i++) { await page.mouse.move(...rand()); if (i % 2) await wait(16) }
    await page.mouse.up()
  }
  // leave the window abruptly, then let everything settle
  await page.mouse.move(0, 0); await wait(2000)

  const out = { moves: 360, navigated: page.url() !== urlBefore }
  if (!before) return { ...out, note: 'window.__scene not exposed: only errors and the screenshot were checked' }
  const after = await snapshotScene(page)
  const finite = p => p.slice(1).every(Number.isFinite)
  // allowed area = bounding box of all object positions before the test, padded by half its largest side
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (const p of before.pts) if (finite(p)) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k + 1]); hi[k] = Math.max(hi[k], p[k + 1]) }
  if (lo[0] === Infinity) return { ...out, note: 'no finite object positions before the test' }
  const pad = Math.max(1, ...hi.map((h, k) => (h - lo[k]) / 2))
  const nonFinite = after.pts.filter(p => !finite(p)).map(p => p[0])
  const escaped = after.pts.filter(p => finite(p) && p.slice(1).some((v, k) => v < lo[k] - pad || v > hi[k] + pad)).map(p => p[0])
  return {
    ...out, objects: after.pts.length, nonFinite: nonFinite.length, escaped: escaped.length,
    cameraFinite: after.camera ? after.camera.every(Number.isFinite) : null,
    examples: [...nonFinite, ...escaped].slice(0, 10),
  }
}

async function capture(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts)
  const page = await ctx.newPage()
  const r = { consoleErrors: [], consoleWarnings: [], pageErrors: [], failedRequests: [], screenshots: [] }
  page.on('console', m => {
    if (m.type() === 'error') r.consoleErrors.push(m.text())
    else if (m.type() === 'warning') r.consoleWarnings.push(m.text())
  })
  page.on('pageerror', e => r.pageErrors.push(String(e)))
  page.on('requestfailed', q => r.failedRequests.push(`${q.failure()?.errorText} ${q.url()}`))
  page.on('response', s => { if (s.status() >= 400) r.failedRequests.push(`${s.status()} ${s.url()}`) })
  const shot = async label => {
    const file = path.join(outDir, `${name}-${String(r.screenshots.length).padStart(2, '0')}-${label}.png`)
    await page.screenshot({ path: file }); r.screenshots.push(file)
  }

  const t0 = Date.now()
  await page.goto(url, { waitUntil: 'load', timeout: 60000 })
  try { await page.waitForFunction(() => window.__sceneReady === true, null, { timeout: 25000 }); r.readyMs = Date.now() - t0 }
  catch { r.readyMs = null; r.notes = ['window.__sceneReady never became true (scene failed or contract missing)'] }

  r.webgl = await page.evaluate(() => {
    const c = document.querySelector('canvas'); if (!c) return 'no-canvas'
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return 'no-context'
    if (gl.isContextLost()) return 'context-lost'
    const dbg = gl.getExtension('WEBGL_debug_renderer_info')
    return 'ok: ' + (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown renderer')
  })
  await wait(2500) // entrance animation
  await shot('load')

  r.fpsIndicative = await page.evaluate(() => new Promise(res => {
    let n = 0; const start = performance.now()
    const f = () => { n++; performance.now() - start < 2000 ? requestAnimationFrame(f) : res(Math.round(n / 2)) }
    requestAnimationFrame(f)
  }))

  if (flags.has('--stations')) {
    const ids = await page.$$eval('[data-station]', els =>
      [...new Set(els.filter(e => e.checkVisibility()).map(e => e.dataset.station))])
    r.stations = ids
    for (const id of ids) {
      await page.locator(`[data-station="${id}"]:visible`).first().click()
      await wait(2800)
      await shot(`station-${id}`)
      const hs = page.locator('[data-hotspot]:visible').first()
      if (await hs.count()) {
        await hs.click(); await wait(1500); await shot(`station-${id}-hotspot`)
        await page.keyboard.press('Escape'); await wait(600)
      }
    }
  }

  if (flags.has('--scroll')) {
    const steps = Math.min(12, Math.ceil(await page.evaluate(() => document.body.scrollHeight / innerHeight)))
    for (let i = 1; i <= steps; i++) {
      await page.evaluate(i => window.scrollTo(0, i * innerHeight), i); await wait(1400); await shot(`scroll-${i}`)
    }
    await page.evaluate(() => window.scrollTo(0, 0)); await wait(1000)
  }

  if (name === 'desktop') {
    r.pointerStress = await pointerStress(page)
    await shot('pointer-stress')
    r.tabOrder = []
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
      r.tabOrder.push(await page.evaluate(() => {
        const e = document.activeElement
        return e ? `${e.tagName.toLowerCase()}${e.dataset?.station ? `[station=${e.dataset.station}]` : ''} "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40)}"` : 'none'
      }))
    }
    await shot('keyboard-focus')
  }
  await ctx.close()
  return r
}

for (const [name, opts] of Object.entries(VIEWPORTS)) {
  try { report.viewports[name] = await capture(name, opts) }
  catch (e) { report.viewports[name] = { fatal: String(e) } }
}
try { report.viewports['desktop-reduced-motion'] = await capture('reduced', { ...VIEWPORTS.desktop, reducedMotion: 'reduce' }) }
catch (e) { report.viewports['desktop-reduced-motion'] = { fatal: String(e) } }
await browser.close()

writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2))
for (const [name, r] of Object.entries(report.viewports)) {
  if (r.fatal) { console.log(`${name}: FATAL ${r.fatal}`); continue }
  console.log(`${name}: ready=${r.readyMs ?? 'TIMEOUT'}ms webgl=${r.webgl} fps~${r.fpsIndicative} ` +
    `consoleErrors=${r.consoleErrors.length} pageErrors=${r.pageErrors.length} failedRequests=${r.failedRequests.length} shots=${r.screenshots.length}`)
  const ps = r.pointerStress
  if (ps) console.log(`  pointer stress: ${ps.skipped ?? ps.note ?? `objects=${ps.objects} escaped=${ps.escaped} NaN=${ps.nonFinite} cameraFinite=${ps.cameraFinite}` +
    (ps.examples.length ? ` e.g. ${ps.examples.join(', ')}` : '')}${ps.navigated ? ' NAVIGATED AWAY (input hit a link)' : ''}`)
}
const soft = Object.values(report.viewports).some(r => /swiftshader|llvmpipe/i.test(r.webgl ?? ''))
console.log(`report: ${path.join(outDir, 'report.json')}  (FPS indicative only${soft ? '; SOFTWARE renderer, FPS meaningless' : '; dev-machine GPU'})`)
