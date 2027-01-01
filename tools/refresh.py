# Run this after changing any file of the game, so phones that already have the app fetch the new version
import os, re, hashlib
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
files = sorted(f for f in os.listdir(R) if os.path.isfile(os.path.join(R, f)) and not f.startswith('.') and f not in ('sw.js', 'README.md'))
d = hashlib.sha256()
for f in files: d.update(f.encode() + open(os.path.join(R, f), 'rb').read())
p = os.path.join(R, 'sw.js'); s = open(p).read()
s = re.sub(r"const NAME = '[^']*', LIST = \[.*?\];", lambda m: f"const NAME = 'scrapshift-{d.hexdigest()[:12]}', LIST = {['./'] + files!r};", s)
open(p, 'w').write(s); print(len(files), 'files')
