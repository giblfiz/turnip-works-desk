"""Frame-time harness for the canvas (2026-11-30, the laggy-pan report).

  python3 tests/perf.py <url> <outdir> [--throttle 4,6] [--copy books/srd-5.2.1.pdf] [--only drag-overview,...]

Chromium on the real GPU (ANGLE/EGL), CPU throttled through CDP (4x and 6x approximate a mid PC), 1920x1080.
Scenarios: first load; a 3-second drag-pan at overview zoom, at mid zoom over the bestiary, at close zoom over a
character sheet; a wheel zoom in and out. For each: frame intervals from requestAnimationFrame (p50/p95/max), long
tasks (PerformanceObserver), and a Chromium trace summed by event name on the renderer main thread and raster threads.
Writes <outdir>/perf-<throttle>.json and prints a table.
"""
import json, math, statistics, sys, time, argparse
from playwright.sync_api import sync_playwright

GPU = ['--no-sandbox', '--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
CATS = 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,blink,cc,gpu,v8.execute,toplevel'

INIT = """
window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
window.__rec = null;
window.__startRec = () => { const r = window.__rec = { t: [], on: true }; const f = now => { if (!r.on) return; r.t.push(now); requestAnimationFrame(f); }; requestAnimationFrame(f); };
window.__stopRec = () => { const r = window.__rec; r.on = false; return r.t; };
"""

def pct(xs, q):
    if not xs: return None
    xs = sorted(xs); k = (len(xs) - 1) * q; f = math.floor(k); c = math.ceil(k)
    return xs[f] + (xs[c] - xs[f]) * (k - f)

def summarize_trace(path):
    ev = json.load(open(path)); ev = ev['traceEvents'] if isinstance(ev, dict) else ev
    names = {}; main = None; raster = set(); comp = set()
    for e in ev:
        if e.get('ph') == 'M' and e.get('name') == 'thread_name':
            n = e['args']['name']; key = (e['pid'], e['tid'])
            if n == 'CrRendererMain': names.setdefault('main', set()).add(key)
            elif n.startswith('CompositorTileWorker') or 'Raster' in n: raster.add(key)
            elif n == 'Compositor': comp.add(key)
    mains = names.get('main', set())
    tot = {}; rast = {}
    # sum top-level-ish events by name (X events only; nested events double count, so pick the usual leaves)
    want = {'UpdateLayoutTree': 'style', 'Layout': 'layout', 'PrePaint': 'prepaint', 'Paint': 'paint', 'Layerize': 'layerize',
            'UpdateLayer': 'layer', 'CompositeLayers': 'composite', 'Commit': 'commit', 'FunctionCall': 'script', 'EvaluateScript': 'script',
            'TimerFire': 'script-timer', 'FireAnimationFrame': 'raf', 'EventDispatch': 'event', 'ParseHTML': 'parse',
            'HitTest': 'hittest', 'ScheduleStyleRecalculation': None, 'GPUTask': None, 'RunTask': 'task'}
    for e in ev:
        if e.get('ph') != 'X': continue
        k = (e.get('pid'), e.get('tid')); d = e.get('dur', 0) / 1000
        if k in mains:
            lab = want.get(e['name'])
            if lab: tot[lab] = tot.get(lab, 0) + d
        elif k in raster:
            if e['name'] in ('RasterTask', 'TileManager::RunTask', 'RasterizerTaskImpl::RunOnWorkerThread'):
                rast[e['name']] = rast.get(e['name'], 0) + d
    return {'main': {k: round(v, 1) for k, v in sorted(tot.items(), key=lambda x: -x[1])}, 'raster': {k: round(v, 1) for k, v in rast.items()}}

def free_point(p, prefer):
    """a screen point where a mouse press starts a pan (not on a button or link)"""
    return p.evaluate("""([px, py]) => { const W = innerWidth, H = innerHeight;
      const bad = t => !t || t.closest('button, input, select, textarea, label, a, [contenteditable], .chip, .tend, .arrow, [data-go], .opt, [data-act], [data-tok], .portrait, [data-rule-of], #qbar, #qres');
      for (let r = 0; r < 600; r += 20) for (let a = 0; a < 6.28; a += 0.5) { const x = W * px + r * Math.cos(a), y = H * py + r * Math.sin(a);
        if (!bad(document.elementFromPoint(x, y))) return [x, y]; } return [W / 2, H / 2]; }""", list(prefer))

def settle(p, ms=2500):
    p.wait_for_timeout(ms)
    # wait until the main thread is quiet: two consecutive idle callbacks with >40 ms to spare
    p.evaluate("""() => new Promise(res => { let n = 0, t0 = performance.now(); const f = d => { if (d.timeRemaining() > 40) n++; else n = 0; if (n >= 3 || performance.now() - t0 > 15000) res(); else requestIdleCallback(f, { timeout: 500 }); }; requestIdleCallback(f, { timeout: 500 }); })""")

def run_gesture(b, p, outdir, name, gesture):
    lt0 = p.evaluate('window.__lt.length')
    tr = f'{outdir}/trace-{name}.json'
    b.start_tracing(page=p, path=tr, categories=CATS.split(','))
    p.evaluate('window.__startRec()'); t0 = time.time()
    nev = gesture()
    wall = time.time() - t0
    p.wait_for_timeout(400)
    ts = p.evaluate('window.__stopRec()')
    b.stop_tracing()
    lts = p.evaluate(f'window.__lt.slice({lt0})')
    d = [b_ - a for a, b_ in zip(ts, ts[1:])]
    # only the frames inside the gesture (drop the 400 ms tail, which holds the end-of-gesture work separately)
    out = {'frames': len(d), 'p50': round(pct(d, .5) or 0, 1), 'p95': round(pct(d, .95) or 0, 1), 'max': round(max(d) if d else 0, 1),
           'over20': sum(1 for x in d if x > 20), 'events': nev, 'wall': round(wall, 2),
           'longtasks': len(lts), 'longtask_ms': round(sum(x[1] for x in lts)), 'longest': round(max([x[1] for x in lts] or [0]))}
    try: out['trace'] = summarize_trace(tr)
    except Exception as e: out['trace'] = str(e)
    return out

def drag(p, start, dur=3.0, radius=300):
    def g():
        x0, y0 = start; p.mouse.move(x0, y0); p.mouse.down(); n = 0; t0 = time.time()
        while True:
            t = time.time() - t0
            if t > dur: break
            # a slow figure: out and back along a diagonal, then a loop, like hunting for something
            a = t / dur * 2 * math.pi
            p.mouse.move(x0 + radius * math.sin(a) * 1.4, y0 + radius * math.sin(2 * a) * 0.6); n += 1
            time.sleep(0.008)
        p.mouse.up(); return n
    return g

def wheel(p, at, dur=3.0):
    def g():
        p.mouse.move(*at); n = 0; t0 = time.time()
        while True:
            t = time.time() - t0
            if t > dur: break
            p.mouse.wheel(0, -100 if t < dur / 2 else 100); n += 1; time.sleep(0.05)
        return n
    return g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('outdir')
    ap.add_argument('--throttle', default='4'); ap.add_argument('--copy'); ap.add_argument('--only'); ap.add_argument('--look', default='')
    ap.add_argument('--loads', type=int, default=3)
    a = ap.parse_args()
    import os; os.makedirs(a.outdir, exist_ok=True)
    url = a.url + (('&' if '?' in a.url else '?') + 'look=' + a.look if a.look else '')
    only = set(a.only.split(',')) if a.only else None
    res = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=GPU)
        for thr in [float(x) for x in a.throttle.split(',')]:
            R = res[str(thr)] = {}
            # first load, cold (fresh context each time), median of N
            if not only or 'load' in only:
                loads = []
                for i in range(a.loads):
                    ctx = b.new_context(viewport={'width': 1920, 'height': 1080}); p = ctx.new_page(); p.add_init_script(INIT)
                    cdp = ctx.new_cdp_session(p); cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
                    t0 = time.time(); p.goto(url, wait_until='load'); tl = time.time() - t0
                    settle(p, 500); ts = time.time() - t0
                    m = p.evaluate("""() => { const n = performance.getEntriesByType('navigation')[0], fcp = performance.getEntriesByName('first-contentful-paint')[0];
                      return { fcp: fcp && Math.round(fcp.startTime), load: Math.round(n.loadEventEnd), lt: window.__lt.length, ltms: Math.round(window.__lt.reduce((s, x) => s + x[1], 0)), longest: Math.round(Math.max(0, ...window.__lt.map(x => x[1]))), nodes: document.getElementsByTagName('*').length }; }""")
                    m['settled'] = round(ts * 1000); loads.append(m); ctx.close()
                R['load'] = {k: statistics.median([l[k] or 0 for l in loads]) for k in loads[0]}
                print(f'{thr}x load', R['load'], flush=True)
            ctx = b.new_context(viewport={'width': 1920, 'height': 1080}); p = ctx.new_page(); p.add_init_script(INIT)
            errs = []; p.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); p.on('pageerror', lambda e: errs.append(str(e)))
            p.goto(url, wait_until='load'); settle(p, 3000)
            if a.copy:
                p.set_input_files('[data-opencopy]', a.copy); p.wait_for_function('almanac.pdfState().ok', timeout=60000)
                p.evaluate("almanac.flyTo(almanac.nodes['part-204'] ? 'part-204' : 'sec-bestiary')"); p.wait_for_timeout(4000); settle(p, 6000)
            cdp = ctx.new_cdp_session(p); cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
            views = {
                'overview': "almanac.setView(almanac.viewFor(almanac.BOUNDS, 1.02))",
                # the bestiary chapter (Monsters A-Z): a view ~900 world units wide, a few stat cards and pages on screen
                # (on a tree shelf, E2c, the Bestiary section: its creatures' stat cards are smaller, so more of them are on screen)
                'bestiary': "(() => { const b = (almanac.nodes['part-204'] || almanac.nodes['sec-bestiary']).box; almanac.setView([b.x + b.w * 0.55, b.y + b.h * 0.45, 900]); })()",
                # a character sheet close in: ~700 world units wide over the attributes
                'sheet': "(() => { const b = almanac.nodes['pc-mira'].box; almanac.setView([b.x + b.w * 0.35, b.y + b.h * 0.3, 700]); })()",
            }
            for v, js in views.items():
                if only and f'drag-{v}' not in only: continue
                p.evaluate(js); settle(p, 2500)
                pt = free_point(p, (0.5, 0.5))
                p.screenshot(path=f'{a.outdir}/view-{v}-{thr}x.png')
                R[f'drag-{v}'] = run_gesture(b, p, a.outdir, f'drag-{v}-{thr}x', drag(p, pt))
                print(f'{thr}x drag-{v}', {k: R[f"drag-{v}"][k] for k in ("frames", "p50", "p95", "max", "over20", "longtasks", "longtask_ms", "longest")}, flush=True)
                print('   ', R[f'drag-{v}']['trace'], flush=True)
            if not only or 'wheel' in only:
                p.evaluate(views['bestiary']); settle(p, 2500)
                R['wheel'] = run_gesture(b, p, a.outdir, f'wheel-{thr}x', wheel(p, (960, 540)))
                print(f'{thr}x wheel', {k: R['wheel'][k] for k in ("frames", "p50", "p95", "max", "over20", "longtasks", "longtask_ms", "longest")}, flush=True)
                print('   ', R['wheel']['trace'], flush=True)
            R['errors'] = errs[:10]
            ctx.close()
        b.close()
    json.dump(res, open(f'{a.outdir}/perf.json', 'w'), indent=1)

if __name__ == '__main__':
    main()
