"""Layout contract scan (deterministic; no vision model). Run with the app served on :8471.
Fails if any sheet section overflows its box, any label is cut or abbreviated, or any roll button
leaves its column. Checks Chromium and Firefox.   python tests/scan_layout.py [url] [--browser=chromium,firefox,webkit]
(url defaults to http://127.0.0.1:8471/; --browser picks engines, default chromium,firefox; tools/fleet-test runs one engine per shard)
"""
import sys
from playwright.sync_api import sync_playwright

SCAN = '''()=>{const out=[];
  document.querySelectorAll('.sheet').forEach(sh=>{const id=sh.dataset.id;
    sh.querySelectorAll('.main *').forEach(e=>{ if (getComputedStyle(e).textOverflow==='ellipsis' && e.tagName!=='INPUT') out.push(id+' ellipsis '+e.className); });
    sh.querySelectorAll('.sk .k, .ahead .an, .der .k, .budget .k').forEach(k=>{ const r=k.getBoundingClientRect(), c=k.parentElement.getBoundingClientRect(); if (r.right>c.right+0.5 || k.scrollWidth>k.clientWidth+1) out.push(id+' cut: '+k.textContent); });
    sh.querySelectorAll('.main > section').forEach(sec=>{const f=sec.querySelector('.fit')||sec, sr=sec.getBoundingClientRect(), fr=f.getBoundingClientRect(); if (fr.height>sr.height+1||fr.width>sr.width+1) out.push(id+' '+sec.className+' overflows'); });
    sh.querySelectorAll('.die').forEach(d=>{ const r=d.getBoundingClientRect(), c=d.closest('.acol, section').getBoundingClientRect(); if (r.right>c.right+1||r.bottom>c.bottom+1) out.push(id+' die out: '+d.dataset.skill); });
  }); return out}'''

args = [a for a in sys.argv[1:] if not a.startswith('--')]
engines = next((a.split('=', 1)[1].split(',') for a in sys.argv[1:] if a.startswith('--browser=')), ['chromium', 'firefox'])
bad = 0
with sync_playwright() as pw:
    for eng in engines:
        b = pw.chromium.launch(args=['--no-sandbox']) if eng == 'chromium' else getattr(pw, eng).launch()
        p = b.new_page(viewport={'width': 1400, 'height': 900}); errs = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.goto(args[0] if args else 'http://127.0.0.1:8471/'); p.wait_for_timeout(3000)
        # sheets far away are live shells (src/app.js, liveShells): draw each in full, as coming near would, then scan
        hyd = "document.querySelectorAll('#world .sheet').forEach(s => window.almanac && almanac.lsHydrate && almanac.lsHydrate(s))"
        p.evaluate(hyd); p.wait_for_timeout(300)
        out = p.evaluate(SCAN); late = 0
        while out and late < 10:   # still fitting? (a slow machine: thor's Firefox fits the SRD table 3-8 s after load) report what persists
            p.wait_for_timeout(1000); late += 1; p.evaluate(hyd); out = p.evaluate(SCAN)
        out += ['pageerror: ' + e for e in errs]
        print(eng, 'OK' if not out else out, f'(settled {late} s late)' if late and not out else ''); bad += len(out); b.close()
sys.exit(1 if bad else 0)
