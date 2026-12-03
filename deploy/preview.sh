#!/usr/bin/env bash
# Publish one table as an unlisted preview at https://desk.turnipworks.net/preview/<name>/ (noindex), without touching
# the live tables: it lives in /var/www/almanac-preview/<name>/ (nginx: deploy/nginx-desk.conf, location /preview/),
# outside /var/www/turnip-works-desk, so deploy/site.sh --install never wipes it.
#   deploy/preview.sh fantasy srd     build srd.html from this checkout and install it as /preview/fantasy/
# The preview keeps its own saved table (the campaign id gets ":preview"), so trying things there never writes into the
# live table's save in the same browser; the reader's own book copy is shared (books are kept by their fingerprint).
# Like site.sh: no rulebook PDF is ever copied.
set -euo pipefail
cd "$(dirname "$0")/.."
name=${1:?preview name}; sys=${2:?rules system (srd, brp, …)}
[[ "$name" =~ ^[a-z0-9-]+$ ]] || { echo "name: lowercase letters, digits and dashes"; exit 1; }
DEST=/var/www/almanac-preview/$name
D=deploy/preview-dist/$name; rm -rf "$D"; mkdir -p "$D/books" "$D/rigs"
./build.sh "$sys" >/dev/null
src=$([ "$sys" = ssr2 ] && echo index.html || echo "$sys.html")
cp -r assets "$D/"; cp rigs/*.js "$D/rigs/"; rm -f "$D"/rigs/*-ui.js
cp campaign*.js "$D/"; cp books/fingerprints.js "$D/books/"; cp books/*-art.js "$D/books/" 2>/dev/null || true
python3 - "$D" "$src" "$name" <<'PY'
import hashlib, os, re, sys
D, src, name = sys.argv[1:4]
html = open(src).read()
html = html.replace('<meta charset="utf-8">', f'<meta charset="utf-8">\n<base href="/preview/{name}/">\n<meta name="robots" content="noindex, nofollow">', 1)
html = html.replace('<title>Turnip Works Desk</title>', f'<title>Turnip Works Desk · preview: {name}</title>', 1)
html, n = re.subn(r'(<script src="campaign[^"]*\.js"></script>)', r'\1\n<script>window.CAMPAIGN && (window.CAMPAIGN.id = (window.CAMPAIGN.id || "sample") + ":preview");</script>', html, count=1)
assert n == 1, 'no campaign script to follow'
def ver(path):
    p = os.path.join(D, path.split('?')[0]); return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:10] if os.path.exists(p) else None
html = re.sub(r'(src=")((?:rigs|books|assets|campaign)[^"?]*)"', lambda m: f'{m.group(1)}{m.group(2)}?v={ver(m.group(2))}"' if ver(m.group(2)) else m.group(0), html)
open(os.path.join(D, 'index.html'), 'w').write(html)
PY
# the table's default motion picture (speed tuner): rendered from the default campaign, adopted on load when the layout fits
if out=$(tools/motion-default "$src" "$D"); then mp=${out%%$'\n'*}; sed -i "0,/<meta charset=\"utf-8\">/s//<meta charset=\"utf-8\">\n<meta name=\"motion-default\" content=\"$mp\">/" "$D/index.html"; echo "default motion picture: $mp"
else echo "no default motion picture (tools/motion-default failed); the table builds its own"; fi
find "$D" -name '*.pdf' | grep -q . && { echo "a rulebook PDF slipped into the preview: refusing"; exit 1; }
sudo rm -rf "$DEST.new" && sudo mkdir -p "$(dirname "$DEST")" && sudo cp -r "$D" "$DEST.new"
sudo find "$DEST.new" -type d -exec chmod 755 {} + && sudo find "$DEST.new" -type f -exec chmod 644 {} +
sudo rm -rf "$DEST.old"; [ -d "$DEST" ] && sudo mv "$DEST" "$DEST.old"; sudo mv "$DEST.new" "$DEST"; sudo rm -rf "$DEST.old"
echo "installed $(du -sh "$DEST" | cut -f1) to $DEST → https://desk.turnipworks.net/preview/$name/"
