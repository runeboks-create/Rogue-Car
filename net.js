// Two phones, one line. A free meeting point on the internet only introduces them; after that they talk straight to each other.
const NET = {
  url: 'wss://0.peerjs.com/peerjs', // the meeting point speaks the PeerJS protocol
  ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }],
  words: 'TIGER ROCKET TURBO NITRO COBRA FALCON THUNDER BLAZE WOLF RHINO SHARK DRAGON METEOR HAMMER PISTON ENGINE WHEEL BUMPER GARAGE DIESEL CACTUS DESERT JUNGLE CANYON GLACIER LAVA COMET STORM VIPER HORNET BISON PANTHER RAVEN SCORPION CYCLONE GIZMO MAGNET ANCHOR BARREL CANNON COPPER IRON STEEL CHROME RUBBER PEDAL CLUTCH MUFFLER GEAR BOLT WRENCH SPARK FUSE LASER PLASMA ORBIT SATURN GALAXY PIRATE NINJA ROBOT WIZARD GOBLIN YETI'.split(' '),
  code() { const r = new Uint32Array(2); crypto.getRandomValues(r); return this.words[r[0] % this.words.length] + '-' + (100 + r[1] % 900); },
  clean(t) { const m = String(t).toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^([A-Z]{3,10})(\d{3})$/); return m ? m[1] + '-' + m[2] : null; }
};
// on: open(), json(object), bin(buffer), end(why). why: 'code' no such room, 'net' no internet, 'path' the phones cannot reach each other, 'left' the friend is gone
class Link {
  constructor(on) { this.on = on; this.state = 'new'; this.heard = 0; this.wait = []; this.tries = 0; }
  get up() { return this.state === 'up'; }
  make(ready) { this.maker = true; this.ready = ready; this.code = NET.code(); this.meet('rogue-car-' + this.code.toLowerCase()); }
  join(code) { this.maker = false; this.code = code; this.to = 'rogue-car-' + code.toLowerCase(); const r = new Uint32Array(3); crypto.getRandomValues(r); this.meet('rogue-car-' + [...r].map(n => n.toString(36)).join('')); }
  // ---- the meeting point
  meet(id) {
    this.state = 'meet'; const miss = () => { if (!this.was || this.tries++ > 40) return this.fail('net'); const w = this.ws; this.ws = null; w?.close(); this.state = 'away'; clearTimeout(this.tm); this.tm = setTimeout(() => this.state === 'away' && this.meet(id), 1500); }; if (!('RTCPeerConnection' in window) || !('WebSocket' in window)) return this.fail('net'); let s; try { s = this.ws = new WebSocket(`${NET.url}?key=peerjs&id=${id}&token=${this.token ||= Math.random().toString(36).slice(2)}&version=1.5.4`); } catch { return miss(); }
    clearTimeout(this.tm); this.tm = setTimeout(() => this.state === 'meet' && miss(), 12000); s.onerror = () => this.state === 'meet' && this.ws === s && miss();
    // the meeting point may hang up while you wait for your friend: go back to it under the same name
    s.onclose = () => { if (this.ws !== s) return; clearInterval(this.hb); if (this.state === 'meet' || this.state === 'open') miss(); };
    s.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (this.ws === s) this.hear(m); };
  }
  tell(type, payload) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ type, payload, dst: this.to })); }
  async hear(m) {
    const P = m.payload; try {
      if (m.type === 'OPEN') { clearTimeout(this.tm); this.tries = 0; clearInterval(this.hb); this.hb = setInterval(() => this.ws?.readyState === 1 && this.ws.send('{"type":"HEARTBEAT"}'), 5000); if (this.maker) { this.state = 'open'; if (!this.was) { this.was = true; this.ready?.(this.code); } } else { this.state = 'call'; this.tm = setTimeout(() => this.state === 'call' && this.fail('path'), 22000); this.dial(); this.wire('a', this.pc.createDataChannel('a')); this.wire('b', this.pc.createDataChannel('b', { ordered: false, maxRetransmits: 0 })); this.cid = 'dc_' + Math.random().toString(36).slice(2, 13); await this.pc.setLocalDescription(await this.pc.createOffer()); await this.gather(); this.tell('OFFER', { sdp: this.sdp('offer'), type: 'data', connectionId: this.cid, label: this.cid, reliable: true, serialization: 'json' }); } }
      else if (m.type === 'ID-TAKEN') { if (this.was) this.ws.close(); else if (this.maker) { this.ws.onclose = null; this.ws.close(); this.make(this.ready); } }
      else if (m.type === 'ERROR' || m.type === 'INVALID-KEY') this.fail('net');
      else if (m.type === 'EXPIRE') { if (!this.maker && this.state === 'call' && !this.told) this.fail('code'); }
      else if (m.type === 'OFFER' && this.maker && this.state === 'open') { this.to = m.src; this.cid = P.connectionId; this.state = 'call'; clearTimeout(this.tm); this.tm = setTimeout(() => { if (this.state === 'call') { this.pc?.close(); this.pc = null; this.wait = []; this.state = 'open'; this.on.lost?.(); } }, 20000); this.on.knock?.(); this.dial(); this.pc.ondatachannel = e => this.wire(e.channel.label, e.channel); await this.pc.setRemoteDescription({ type: 'offer', sdp: P.sdp.sdp }); await this.pc.setLocalDescription(await this.pc.createAnswer()); this.flush(); await this.gather(); this.tell('ANSWER', { sdp: this.sdp('answer'), type: 'data', connectionId: this.cid }); }
      else if (m.src !== this.to) return;
      else if (m.type === 'ANSWER' && !this.maker && this.pc) { this.told = true; await this.pc.setRemoteDescription({ type: 'answer', sdp: P.sdp.sdp }); this.flush(); }
      else if (m.type === 'CANDIDATE') { this.wait.push(P.candidate); this.flush(); }
    } catch (e) { console.warn('link', e); if (this.state === 'call' && !this.maker) this.fail('path'); }
  }
  // the first message carries every address found so far, so few messages have to get through. The server only passes on messages in the exact PeerJS form
  gather() { const pc = this.pc; return new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); }); }
  sdp(type) { this.sent = true; return { type, sdp: this.pc.localDescription.sdp }; }
  flush() { if (this.pc?.remoteDescription) for (const c of this.wait.splice(0)) this.pc.addIceCandidate(c).catch(() => {}); }
  dial() { this.sent = false; const pc = this.pc = new RTCPeerConnection({ iceServers: NET.ice }); pc.onicecandidate = e => e.candidate && this.sent && this.tell('CANDIDATE', { candidate: e.candidate.toJSON(), type: 'data', connectionId: this.cid }); pc.onconnectionstatechange = () => { if (this.pc === pc && this.up && pc.connectionState === 'failed') this.fail('left'); }; }
  // ---- the line itself. a: everything arrives, in order. b: fast, and a lost message does not matter
  wire(n, c) {
    if (n !== 'a' && n !== 'b') return; c.binaryType = 'arraybuffer'; this[n] = c; c.onopen = () => { if (this.a?.readyState !== 'open' || this.b?.readyState !== 'open' || this.up) return; clearTimeout(this.tm); this.state = 'up'; this.heard = performance.now(); clearInterval(this.hb); const w = this.ws; this.ws = null; w?.close(); /* a phone that was asleep first listens again */ let l = this.heard; this.pg = setInterval(() => { const t = performance.now(); if (t - l > 3000) this.heard = t; l = t; this.send({ p: 1 }); if (t - this.heard > (this.calm ? 60000 : 12000)) this.fail('left'); }, 1000); this.on.open(); };
    c.onclose = () => this.up && this.fail('left'); c.onmessage = e => { if (!this.up && this.state !== 'call') return; this.heard = performance.now(); if (typeof e.data !== 'string') { if (e.data.byteLength < 4096) this.on.bin(e.data); return; } if (e.data.length > 60000) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (!m || m.p) return; if (m.bye) return this.fail('left'); this.on.json(m); };
  }
  send(o) { if (this.a?.readyState === 'open') try { this.a.send(JSON.stringify(o)); } catch {} }
  // old positions are worth nothing: when the line is full they are dropped instead of waiting
  fast(d) { if (this.b?.readyState === 'open' && this.b.bufferedAmount < 24000) try { this.b.send(d instanceof ArrayBuffer ? d : JSON.stringify(d)); } catch {} }
  get quiet() { return this.up ? performance.now() - this.heard : 0; }
  fail(why) { if (this.state === 'dead') return; this.stop(); this.on.end(why); }
  stop() { if (this.up) this.send({ bye: 1 }); this.state = 'dead'; clearTimeout(this.tm); clearInterval(this.hb); clearInterval(this.pg); const w = this.ws, pc = this.pc; this.ws = null; if (w) { w.onclose = null; w.close(); } setTimeout(() => pc?.close(), 250); }
}
