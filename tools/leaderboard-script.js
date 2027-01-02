// The leaderboard of Rogue Car. This runs on Google Apps Script (script.google.com), not in the game.
// Setup: paste all of this into a new script, then Deploy > New deployment > Web app, "Execute as: Me", "Who has access: Anyone".
const WORLDS = ['maple', 'desert', 'jungle', 'snow', 'lava', 'cave', 'fallen'], TOP = 50, GHOSTS = 12;

// To take a cheater off: write the name here, press Save, choose "kick" at the top and press Run.
function kick() { const name = 'Turbo Badger 27'; locked(() => WORLDS.forEach(w => store(w, list(w).filter(r => r[1] !== name)))); }

function doGet(e) { return answer(() => { const q = e.parameter, w = world(q.w); if (q.g) return { g: P().getProperty(ghostKey(w, String(q.g))) || '' }; return { l: list(w).map((r, i) => r.concat(i < GHOSTS ? 1 : 0)) }; }); }
function doPost(e) {
  return answer(() => {
    const d = JSON.parse(e.postData.contents);
    if (d.a === 'start') { const s = world(d.w) + '.' + Date.now(); return { s: s + '.' + sign(s) }; }
    const id = who(d.u);
    if (d.a === 'off') { locked(() => WORLDS.forEach(w => { const l = list(w), m = l.filter(r => r[0] !== id); if (m.length < l.length) store(w, m); })); return { ok: 1 }; }
    if (d.a !== 'run') throw 'what';
    const w = world(d.w), s = String(d.s).split('.');
    // the start mark is signed, so nobody can send a longer run than the time that really went by
    if (s.length !== 3 || s[0] !== w || sign(s[0] + '.' + s[1]) !== s[2]) throw 'start';
    if (!whole(d.t, 10, 21600) || d.t > (Date.now() - Number(s[1])) / 1000 + 10) throw 'time';
    if (!whole(d.k, 0, d.t * 60 + 200)) throw 'kills';
    if (!/^[A-Z][a-z]{2,8} [A-Z][a-z]{2,8} [1-9][0-9]?$/.test(d.n) || !/^[a-z]{1,12}$/.test(d.c)) throw 'name';
    if (typeof d.g !== 'string' || d.g.length > 4000 || !/^[A-Za-z0-9+\/]+=*$/.test(d.g)) throw 'ghost';
    return locked(() => {
      const l = list(w), old = l.findIndex(r => r[0] === id);
      if (old < 0 || l[old][2] < d.t) {
        if (old >= 0) l.splice(old, 1);
        let i = l.findIndex(r => r[2] < d.t); if (i < 0) i = l.length;
        if (i < TOP) { l.splice(i, 0, [id, d.n, d.t, d.k, d.c]); if (i < GHOSTS) P().setProperty(ghostKey(w, id), d.g); store(w, l); }
      }
      return { id: id, p: l.findIndex(r => r[0] === id) + 1 };
    });
  });
}

const P = () => PropertiesService.getScriptProperties(), ghostKey = (w, id) => 'G_' + w + '_' + id;
const world = w => { if (WORLDS.indexOf(w) < 0) throw 'world'; return w; }, whole = (n, a, b) => typeof n === 'number' && Math.floor(n) === n && n >= a && n <= b;
const hex = b => b.map(v => ('0' + (v & 255).toString(16)).slice(-2)).join('');
// the phone keeps a secret, everybody else only sees what is made from it
const who = u => { if (!/^[0-9a-f]{32}$/.test(u)) throw 'who'; return hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, u)).slice(0, 12); };
const sign = s => hex(Utilities.computeHmacSha256Signature(s, key())).slice(0, 32);
function key() { let k = P().getProperty('KEY'); if (!k) k = locked(() => { let n = P().getProperty('KEY'); if (!n) P().setProperty('KEY', n = Utilities.getUuid() + Utilities.getUuid()); return n; }); return k; }
function list(w) { const c = CacheService.getScriptCache(), a = c.get('L_' + w); if (a) return JSON.parse(a); const b = P().getProperty('L_' + w) || '[]'; c.put('L_' + w, b, 21600); return JSON.parse(b); }
// saves a world, and throws away the ghosts of everybody who fell out of the best
function store(w, l) { l = l.slice(0, TOP); const s = JSON.stringify(l), keep = {}; P().setProperty('L_' + w, s); CacheService.getScriptCache().put('L_' + w, s, 21600); l.slice(0, GHOSTS).forEach(r => keep[ghostKey(w, r[0])] = 1); P().getKeys().forEach(k => { if (k.indexOf('G_' + w + '_') === 0 && !keep[k]) P().deleteProperty(k); }); }
function locked(f) { const l = LockService.getScriptLock(); l.waitLock(15000); try { return f(); } finally { l.releaseLock(); } }
function answer(f) { let r; try { r = f(); } catch (x) { r = typeof x === 'string' ? { no: x } : { busy: 1 }; } return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON); }
