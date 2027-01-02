// Pixel art drawn from small text grids: icons, button frames and part pictures. Nothing here is an image file.
const ART = {
  twin:['..aa...aa..','..aa...aa..','.aaaa.aaaa.','.aaaa.aaaa.','..aa...aa..','..aa...aa..','..aa...aa..','..bb...bb..','.bbbb.bbbb.','.bbbb.bbbb.','...........'],
  side:['...........','..a.....a..','.aa.....aa.','aaa..b..aaa','aaaaabaaaaa','aaaaabaaaaa','aaa..b..aaa','.aa.bbb.aa.','..a.bbb.a..','....bbb....','...........'],
  rear:['.....b.....','....bbb....','....bbb....','....bbb....','.....a.....','.....a.....','.....a.....','..aaaaaaa..','...aaaaa...','....aaa....','.....a.....'],
  fan:['aaa.....aaa','aaa.....aaa','aaaa...aaaa','...aa.aa...','....aaa....','.....a.....','....bbb....','....bbb....','...bbbbb...','...bbbbb...','...........'],
  bounce:['a.........a','.a.......aa','.aa.....aaa','..a....a.a.','..aa..aa...','...a..a....','...aaaa....','....aa.....','bbbbbbbbbbb','bbbbbbbbbbb','...........'],
  pierce:['.........aa','.......aaaa','......aaaa.','bb...aaaa..','bbbbaaaa...','.bbaaabb...','..aaa.bbb..','.aaa..bbbb.','aaa.....bb.','aa.........','...........'],
  duo:['.aaa...bbb.','aaaaa.bbbbb','aaaaa.bbbbb','accca.bcccb','ccccc.ccccc','aaaaa.bbbbb','aaaaa.bbbbb','aaaaa.bbbbb','accca.bcccb','aaaaa.bbbbb','.aaa...bbb.'],
  skull:['..aaaaaaa..','.aaaaaaaaa.','aaaaaaaaaaa','aabbaaabbaa','aabbbabbbaa','aabbaaabbaa','.aaaabaaaa.','..aaaaaaa..','..a.a.a.a..','..aaaaaaa..','...........'],
  part:['....aaa....','....aba....','.aaaaaaaaa.','.aaaaaaaaa.','aaaaabaaaaa','abaabbbaaba','aaaaabaaaaa','.aaaaaaaaa.','.aaaaaaaaa.','....aba....','....aaa....'],
  bolts:['...aaaaa...','..aaaaaaa..','.aaabbbaaa.','.aabbbbbaa.','.aabbbbbaa.','.aabbbbbaa.','.aaabbbaaa.','..aaaaaaa..','...aaaaa...','...........','...........'],
  gun:['...........','........aa.','aaaaaaaaaaa','aaaaaaaaaaa','bbaaaaaa...','bbaaabba...','.b.aa.a....','...aa......','..aaa......','..aa.......','...........'],
  more:['...........','.aaaaaaaaa.','.aaaaaaaaa.','...........','.aaaaaaaaa.','.aaaaaaaaa.','...........','.aaaaaaaaa.','.aaaaaaaaa.','...........','...........'],
  brush:['.........aa','........aaa','.......aaa.','......aaa..','.....aaa...','...bbaa....','..bbbb.....','.bbbbb.....','.bbbb......','bbbb.......','bb.........'],
  clock:['...aaaaa...','..a.....a..','.a...b...a.','a....b....a','a....b....a','a....bbb..a','a.........a','.a.......a.','..a.....a..','...aaaaa...','...........'],
  wrench:['.......aa..','......aa...','......aa..a','......aaaaa','.....aaaaa.','....aaa....','...aaa.....','..aaa......','.aaa.......','aaa........','aa.........'],
  rapid:['..aaaaa....','bbaaaaaaa..','..aaaaa....','...........','....aaaaa..','.bbbaaaaaaa','....aaaaa..','...........','..aaaaa....','bbaaaaaaa..','..aaaaa....'],
  rocket:['.......aaaa','......aaaaa','.....aabbaa','....aaabba.','.aaaaaaaaa.','aa.aaaaaa..','a.aaaaaa...','..aaaaaa...','.c.aaa.a...','cc..aa.....','c....a.....'],
  bolt:['.....aaaa..','....aaaa...','...aaaa....','..aaaa.....','.aaaaaaaa..','....aaaa...','...aaaa....','..aaa......','..aa.......','.aa........','.a.........'],
  cup:['aaaaaaaaaaa','a.aaaaaaa.a','a.aabaaaa.a','aaaabaaaaaa','..aaaaaaa..','...aaaaa...','....aaa....','.....a.....','.....a.....','...aaaaa...','..aaaaaaa..'],
  gear:['....aaa....','.aa.aaa.aa.','.aaaaaaaaa.','..aaaaaaa..','aaaa...aaaa','aaaa...aaaa','aaaa...aaaa','..aaaaaaa..','.aaaaaaaaa.','.aa.aaa.aa.','....aaa....'],
  coin:['...aaaaa...','..abbbbba..','.abbaaabba.','abbabbbabba','abbabbbbbba','abbbaaabbba','abbbbbbabba','abbabbbabba','.abbaaabba.','..abbbbba..','...aaaaa...'],
  lock:['...aaaaa...','..aa...aa..','..a.....a..','..a.....a..','.aaaaaaaaa.','.aaaaaaaaa.','.aaaabaaaa.','.aaaabaaaa.','.aaaaaaaaa.','.aaaaaaaaa.','...........'],
  check:['...........','.........aa','........aaa','.......aaa.','aa....aaa..','aaa..aaa...','.aaaaaa....','..aaaa.....','...aa......','...........','...........'],
  shield:['aaaaaaaaaaa','aaaaabbbbba','aaaaabbbbba','aaaaabbbbba','aaaaabbbbba','aaaaabbbbba','.aaaabbbba.','.aaaabbbba.','..aaabbba..','...aabba...','.....a.....'],
  eye:['...........','...aaaaa...','.aaa...aaa.','aa..bbb..aa','a..bbbbb..a','a..bbabb..a','aa..bbb..aa','.aaa...aaa.','...aaaaa...','...........','...........'],
  horns:['aa.......aa','aa.......aa','.aa.....aa.','.aaaaaaaaa.','..aaaaaaa..','.aabaaabaa.','.aabbabbaa.','.aaaaaaaaa.','..aaaaaaa..','..a.aaa.a..','....aaa....'],
  drill:['.aaaaaaaaa.','.abbbbbbba.','.aaaaaaaaa.','..aaaaaaa..','..bbaaaaa..','..aaabbaa..','...aaaab...','...bbaaa...','....aab....','....baa....','.....a.....'],
  truck:['...........','aaaaaaa....','aaaaaaa.aa.','aaaaaaa.aba','aaaaaaa.abb','aaaaaaaaaaa','aaaaaaaaaaa','abbaaaaabba','.bb.....bb.','...........','...........'],
  siege:['.....a.....','.a...a...a.','..a.aaa.a..','...abbba...','aaabbabbaaa','...abbba...','..a.aaa.a..','.a...a...a.','.....a.....','...........','...........'],
  flag:['.aa........','.abbbbbb...','.abbbbbbbb.','.abbbbbbbb.','.abbbbbb...','.abbb......','.a.........','.a.........','.a.........','.a.........','aaa........'],
  heart:['..aaa.aaa..','.aabaaaaaa.','aabaaaaaaaa','aaaaaaaaaaa','aaaaaaaaaaa','.aaaaaaaaa.','..aaaaaaa..','...aaaaa...','....aaa....','.....a.....','...........'],
  boot:['..aaaa.....','..aaaa.....','..aaaa.....','..aaaa.....','..aaaa.....','..aaaaaa...','..aaaaaaaa.','..aaaaaaaaa','.bbbbbbbbbb','.b.b.b.b.b.','...........'],
  magnet:['aaa.....aaa','bbb.....bbb','aaa.....aaa','aaa.....aaa','aaa.....aaa','aaa.....aaa','aaaa...aaaa','.aaaaaaaaa.','.aaaaaaaaa.','...aaaaa...','...........'],
  flame:['.....a.....','....aa.....','....aaa..a.','.a.aaaa.aa.','.aaaaaaaaa.','aaaabaaaaaa','aaabbaabaaa','aaabbbbbaaa','.aabbbbbaa.','..aabbbaa..','...aaaaa...'],
  ice:['.....a.....','..a..a..a..','...a.a.a...','.a..aaa..a.','..aaabaaa..','aaaabbbaaaa','..aaabaaa..','.a..aaa..a.','...a.a.a...','..a..a..a..','.....a.....'],
  drone:['aaaa...aaaa','.a.......a.','.aa.aaa.aa.','..aaaaaaa..','..aabbbaa..','..aabbbaa..','..aaaaaaa..','...a...a...','..aa...aa..','...........','...........'],
  car:['...........','...aaaaa...','..ab.a.ba..','.ab..a..ba.','aaaaaaaaaaa','aaaaaaaaaaa','abbaaaaabba','.bb.....bb.','...........','...........','...........'],
  robot:['....aaa....','...ababa...','....aaa....','.aaaaaaaaa.','aa.aaaaa.aa','a..abbba..a','a..aaaaa..a','...a...a...','..aa...aa..','..aa...aa..','.aaa...aaa.'],
  left:['......aa...','.....aaa...','....aaa....','...aaa.....','..aaa......','..aaa......','...aaa.....','....aaa....','.....aaa...','......aa...','...........'],
  pause:['...........','..aaa.aaa..','..aaa.aaa..','..aaa.aaa..','..aaa.aaa..','..aaa.aaa..','..aaa.aaa..','..aaa.aaa..','..aaa.aaa..','...........','...........'],
  close:['...........','.aa.....aa.','.aaa...aaa.','..aaa.aaa..','...aaaaa...','....aaa....','...aaaaa...','..aaa.aaa..','.aaa...aaa.','.aa.....aa.','...........'],
  user:['...........','....aaa....','...aaaaa...','...aaaaa...','...aaaaa...','....aaa....','...........','..aaaaaaa..','.aaaaaaaaa.','.aaaaaaaaa.','.aaaaaaaaa.'],
  dash:['...........','aa...aa....','.aa...aa...','..aa...aa..','...aa...aa.','....aa...aa','...aa...aa.','..aa...aa..','.aa...aa...','aa...aa....','...........'],
  star:['.....a.....','.....a.....','....aaa....','....aaa....','aaaaaaaaaaa','.aaaaaaaaa.','..aaaaaaa..','...aaaaa...','..aaaaaaa..','..aaa.aaa..','.aa.....aa.']
};
const PXC = {};
function grid(rows, a = '#fff', b = '#807973', c = '#f08d4a') { const k = document.createElement('canvas'); k.width = rows[0].length + 2; k.height = rows.length + 2; const g = k.getContext('2d'), at = (x, y) => (rows[y] || '')[x] || '.'; for (let y = -1; y <= rows.length; y++) for (let x = -1; x <= rows[0].length; x++) { const v = at(x, y); let col = { a, b, c }[v]; if (!col && [[1,0],[-1,0],[0,1],[0,-1]].some(([i, j]) => at(x + i, y + j) !== '.')) col = '#11100f'; if (col) { g.fillStyle = col; g.fillRect(x + 1, y + 1, 1, 1); } } return k.toDataURL(); }
const icon = (n, a, b, c) => PXC[n + a + b + c] ||= grid(ART[n], a, b, c);
// a direction arrow, drawn fresh for each of 16 directions so its pixels stay square
const arrowPx = (i, a, b) => PXC['ar' + i + a] ||= grid(Array.from({ length: 15 }, (_, y) => Array.from({ length: 15 }, (_, x) => { const t = i * Math.PI / 8, X = (x - 7) * Math.cos(t) + (y - 7) * Math.sin(t), Y = -(x - 7) * Math.sin(t) + (y - 7) * Math.cos(t); return (X > -.6 && X < 7.2 && Math.abs(Y) < (7.4 - X) * .92) || (X > -7 && X <= -.4 && Math.abs(Y) < 2.3) ? (Y > .8 ? 'b' : 'a') : '.'; }).join('')), a, b);
const px = (n, s = 26, a, b, c) => `<img class="px" alt="" width="${s}" height="${s}" src="${icon(n, a, b, c)}">`;
// a 12 by 12 frame with stepped corners, a lit top edge and a heavy lower lip; CSS stretches it as a border image
function frame(out, hi, base, lo, lip = 2) { const k = document.createElement('canvas'), n = 12; k.width = k.height = n; const g = k.getContext('2d'), r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  r(out, 1, 0, n - 2, n); r(out, 0, 1, n, n - 2); r(base, 1, 1, n - 2, n - 2); r(hi, 1, 1, n - 2, 1); r(hi, 1, 1, 1, n - 3 - lip + 1); r(lo, 1, n - 1 - lip, n - 2, lip); r(out, 1, 1, 1, 1); r(out, n - 2, 1, 1, 1); r(out, 1, n - 2, 1, 1); r(out, n - 2, n - 2, 1, 1); r(hi, 2, 2, 1, 1); return `url(${k.toDataURL()})`; }
{ const s = document.documentElement.style, O = '#11100f';
  for (const [k, ...c] of [['btn', O, '#605c57', '#3c3a37', '#292725'], ['btnh', O, '#827c76', '#4e4a46', '#312f2c'], ['hot', O, '#ffbf8a', '#f08d4a', '#b55c2c'], ['hoth', O, '#ffdbb8', '#ffa25f', '#c96b34'], ['on', O, '#ffd4ae', '#8a5738', '#5e3a29'], ['rar1', O, '#7fb4e8', '#3a5a8a', '#28406a'], ['rar2', O, '#c49af0', '#5e4088', '#422c64'], ['rar3', O, '#ffe08a', '#96682a', '#6a451a'], ['off', O, '#2f2d2a', '#292725', '#211f1e'], ['panel', O, '#494542', '#262523', '#1d1c1b'], ['slot', O, '#171615', '#1f1d1c', '#2f2c2a'], ['good', O, '#c4f4ff', '#4f9fc0', '#2f6580'], ['evil', O, '#ffb09a', '#b8453a', '#7a2a2c']]) s.setProperty('--' + k, frame(...c, k === 'panel' || k === 'slot' ? 1 : 2)); }
// decal and paint swatches
function decalArt(k, col = '#fff', base = '#8b8d95') { const c = document.createElement('canvas'); c.width = c.height = 13; const g = c.getContext('2d'); for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { let d = 0, z = 0; const a = Math.abs(x - 6), r = Math.hypot(x - 6, y - 6); if (k === 'stripes') d = a > 1 && a < 4; if (k === 'slash') d = [1, 2, 3, 6, 7, 10].includes((x + y) % 13); if (k === 'hazard') { d = (x + y) % 6 < 3; z = !d; } if (k === 'camo') d = rnd(x >> 1, y >> 1, 3) > .5; if (k === 'seven') { d = r < 6; if ((y === 3 && a < 3) || (y > 3 && y < 10 && x === 8 - (y - 3 >> 1))) { d = 0; z = 1; } } if (k === 'claws') d = (x * 2 + y) % 8 < 2 && y > 1 && y < 11; g.fillStyle = z ? '#1c1c24' : d ? col : base; g.fillRect(x, y, 1, 1); } return c.toDataURL(); }
