/* ════════════════════════════════════════════════════════════════════
   LENA Pop & Squeeze

   Five sections:
     Free Pop         jelly pop-it (Easy, Medium, Hard), squishy bubble
                      wrap with five pop sounds, and floating soap
                      bubbles that never run out.
     Thought Pop      pop the thinking traps, let balanced thoughts float
                      away. Three lives.
     Word Hunt        tap the giveaway words in a trap sentence.
     Evidence Court   does each fact back up a character's thought, go
                      against it, or is it just a feeling? A scale tips,
                      then pick the fairer thought.
     Reframe Builder  three small steps: tap the trap word, pick what's
                      true, pick something you can do.
   The thinking games use made-up characters and general sentences,
   never the player's own life, the same rule as the daily check.

   Every bubble is a real <button>, so it works with a keyboard and a
   screen reader, not only a finger. Sounds are made in code, so nothing
   extra downloads. The red "missed" signal is one soft pulse, never
   repeated flashing, which can trigger seizures.

   Usage: LenaPop.mount(element, { output: AudioNode, mode: 'thought' })
          both optional. output is where sound goes; mode picks the
          section to open on.
   ════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

const CSS = `
.lp{--lp-bg:var(--bg,#F0F9F6);--lp-card:var(--card,#fff);--lp-text:var(--text,#1E3D35);--lp-text2:var(--text2,#365A50);
  --lp-border:var(--border2,rgba(43,184,154,.28));--lp-fill:var(--fill,#1F846F);--lp-on:var(--on-fill,#fff);
  font-family:var(--ff-b,system-ui,sans-serif);color:var(--lp-text);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.lp-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.lp-tab{padding:9px 16px;border-radius:999px;border:1.5px solid var(--lp-border);background:var(--lp-card);color:var(--lp-text);
  font-weight:600;font-size:13px;font-family:inherit;cursor:pointer;transition:transform .25s cubic-bezier(.34,1.56,.64,1),background .2s}
.lp-tab[aria-pressed="true"]{background:var(--lp-fill);border-color:var(--lp-fill);color:var(--lp-on)}
.lp-tab:active{transform:scale(.94)}
.lp-sp{flex:1}
.lp-mute{width:40px;height:40px;border-radius:50%;border:1.5px solid var(--lp-border);background:var(--lp-card);font-size:17px;cursor:pointer}
.lp [hidden]{display:none!important}
.lp-sub{display:flex;gap:6px;margin:-4px 0 12px}
.lp-sub .lp-tab{padding:6px 13px;font-size:12px}
.lp-stage{position:relative;border-radius:22px;overflow:hidden;min-height:420px;background:var(--lp-bg);touch-action:none}
.lp-msg{text-align:center;font-size:14px;color:var(--lp-text2);min-height:22px;margin:12px 0 2px;line-height:1.5}
.lp-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
.lp-fx{position:absolute;inset:0;pointer-events:none}

/* ── pop-it ── */
.lp-popit-wrap{display:flex;justify-content:center;align-items:center;padding:22px;perspective:1100px;min-height:420px}
.lp-round~.lp-popit-wrap,.lp-popit-wrap.hard{padding-top:54px}
.lp-board{display:grid;gap:9px;padding:18px;border-radius:30px;background:#F7EEF3;
  box-shadow:0 10px 30px rgba(0,0,0,.10),inset 0 2px 0 rgba(255,255,255,.8),inset 0 -3px 0 rgba(0,0,0,.05);
  transform-style:preserve-3d;transition:transform .7s cubic-bezier(.45,.05,.3,1.2)}
.lp-board.flip{transform:rotateY(180deg)}
/* v41: jelly. Glossy, light glows through the bottom, squashes under a
   finger and wobbles back; a popped one leaves a wet mark. */
.lp-b{--c:#9CC9F0;width:var(--s,48px);height:var(--s,48px);border-radius:50%;border:none;padding:0;cursor:pointer;position:relative;
  background:
    radial-gradient(ellipse 24% 13% at 30% 25%,rgba(255,255,255,.95) 0 55%,rgba(255,255,255,0) 100%),
    radial-gradient(circle at 45% 15%,rgba(255,255,255,.8) 0 3%,rgba(255,255,255,0) 4.5%),
    radial-gradient(ellipse 45% 32% at 60% 80%,rgba(255,255,255,.38) 0,rgba(255,255,255,0) 100%),
    radial-gradient(circle at 36% 32%,color-mix(in srgb,var(--c) 52%,#fff) 0%,var(--c) 60%,color-mix(in srgb,var(--c) 80%,#000) 100%);
  box-shadow:0 7px 7px -5px rgba(120,70,110,.35);
  transform:none;transition:transform .5s cubic-bezier(.3,1.9,.45,1),box-shadow .2s}
.lp-b.press{transform:translateY(2px) scale(1.13,.84);transition:transform .12s ease-out}
.lp-b.jig{animation:lpJig .55s ease-out}
@keyframes lpJig{0%{transform:scale(1.1,.88)}30%{transform:scale(.94,1.07)}55%{transform:scale(1.04,.97)}80%{transform:scale(.99,1.01)}100%{transform:none}}
.lp-b.down{background:radial-gradient(circle,color-mix(in srgb,var(--c) 24%,#F7EEF3) 0 46%,color-mix(in srgb,var(--c) 46%,#F7EEF3) 60%,color-mix(in srgb,var(--c) 16%,#F7EEF3) 68%,rgba(247,238,243,0) 71%);
  box-shadow:inset 0 2px 4px rgba(120,70,110,.16);transform:scale(.92);animation:lpSplat .32s ease-out}
@keyframes lpSplat{0%{transform:scale(1.35,.55);opacity:.5}100%{transform:scale(.92);opacity:1}}
.lp-b:focus-visible{outline:3px solid var(--lp-fill);outline-offset:3px}

/* ── bubble wrap ── */
.lp-wrap-sheet{position:relative;margin:18px auto;padding:18px 12px;border-radius:18px;
  background:repeating-linear-gradient(135deg,rgba(150,130,175,.14) 0 1px,transparent 1px 18px),linear-gradient(160deg,#EEE8F4,#E2DAEC);
  box-shadow:0 8px 24px rgba(0,0,0,.08)}
.lp-wrow{display:flex;justify-content:center;gap:8px}
.lp-wrow+.lp-wrow{margin-top:-2px}
.lp-wrow.odd{transform:translateX(calc(var(--s,64px) / 2 + 4px))}
/* v41: clear plastic domes over a printed sheet. Pressing bulges and
   creases them; popped ones stay crumpled with a tear. */
.lp-w{position:relative;width:var(--s,64px);height:var(--s,64px);border-radius:50%;border:none;padding:0;cursor:pointer;
  background:
    radial-gradient(ellipse 25% 14% at 31% 26%,rgba(255,255,255,.95) 0 55%,rgba(255,255,255,0) 100%),
    radial-gradient(circle at 73% 72%,rgba(255,255,255,.5) 0 5%,rgba(255,255,255,0) 6.5%),
    radial-gradient(circle at 34% 32%,rgba(255,255,255,.62) 0%,rgba(255,255,255,.14) 42%,rgba(205,228,236,.16) 82%,rgba(110,150,170,.45) 100%);
  box-shadow:inset 1px 1.5px 0 rgba(255,255,255,.75),inset -1px -2px 0 rgba(80,120,140,.28),4px 7px 10px -3px rgba(40,50,70,.25);
  transition:transform .5s cubic-bezier(.3,1.9,.45,1),opacity .25s}
.lp-w::before{content:'';position:absolute;inset:18% 10%;border-radius:50%;opacity:0;transition:opacity .12s;pointer-events:none;
  background:linear-gradient(172deg,transparent 30%,rgba(255,255,255,.75) 31% 33%,transparent 34% 60%,rgba(255,255,255,.6) 61% 63%,transparent 64%)}
.lp-w.press{transform:scale(1.15,.8);transition:transform .2s ease-out}
.lp-w.press::before{opacity:1}
.lp-w.pop{cursor:default;transform:scale(.9) rotate(var(--rot,8deg));border-radius:46% 54% 40% 60%/55% 42% 58% 45%;
  background:linear-gradient(var(--a1,30deg),transparent 46%,rgba(255,255,255,.6) 47% 49%,rgba(60,90,105,.2) 50% 51%,transparent 52%),
    linear-gradient(var(--a2,110deg),transparent 46%,rgba(255,255,255,.5) 47% 48.5%,rgba(60,90,105,.18) 49.5% 50.5%,transparent 51.5%),
    rgba(255,255,255,.12);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.55);animation:lpDeflate .3s ease-out}
.lp-w.pop::after{content:'';position:absolute;left:22%;right:22%;top:38%;height:22%;border-top:1.6px solid rgba(40,70,85,.45);border-radius:50%;transform:rotate(var(--a3,-12deg));pointer-events:none}
@keyframes lpDeflate{0%{transform:scale(1.18,.72)}100%{transform:scale(.9) rotate(var(--rot,8deg))}}
.lp-w:focus-visible{outline:3px solid var(--lp-fill);outline-offset:2px}
.lp-sheet-in{animation:lpSheet .55s cubic-bezier(.3,1.4,.5,1)}
@keyframes lpSheet{from{transform:translateY(40px) scale(.96);opacity:0}to{transform:none;opacity:1}}


/* ── thought pop ── */
.lp-thoughts{position:relative;height:460px;overflow:hidden}
.lp-t{position:absolute;left:0;top:0;width:var(--d,140px);height:var(--d,140px);border-radius:50%;border:none;padding:14px;cursor:pointer;
  font:600 12.5px/1.35 inherit;font-family:inherit;color:#1E3D35;display:flex;align-items:center;justify-content:center;text-align:center;
  background:radial-gradient(circle at 30% 26%,rgba(255,255,255,.95) 0 10%,rgba(255,255,255,.55) 30%,var(--c) 100%);
  box-shadow:inset -6px -8px 16px rgba(0,0,0,.06),0 6px 18px rgba(0,0,0,.08);will-change:transform}
.lp-t:focus-visible{outline:3px solid var(--lp-fill);outline-offset:3px}
.lp-t.kept{transition:transform 1.4s ease-in,opacity 1.4s;opacity:0}
.lp-label{position:absolute;padding:6px 12px;border-radius:999px;font-weight:700;font-size:12px;font-family:inherit;white-space:nowrap;
  background:var(--lp-card);color:var(--lp-text);box-shadow:0 4px 14px rgba(0,0,0,.12);pointer-events:none;
  animation:lpLabel 1.9s ease-out forwards;transform:translate(-50%,-50%)}
@keyframes lpLabel{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}15%{opacity:1;transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%)}}
.lp-legend{text-align:center;font-size:12.5px;line-height:1.5;color:var(--lp-text2);padding:8px 20px 14px}
.lp{--lp-red:#D3364C;--lp-good:#1E8A5F}
.lp-row2{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:-4px 0 12px}
.lp-row2 .lp-lbl{font-size:12px;color:var(--lp-text2);font-weight:600;margin-right:2px}
.lp-row2 .lp-tab{padding:6px 13px;font-size:12px}
/* score bar, pinned to the top of the play area */
.lp-hud{position:absolute;left:12px;right:12px;top:10px;display:flex;justify-content:space-between;align-items:center;z-index:3;pointer-events:none;
  font-weight:700;font-size:14px;color:var(--lp-text);font-variant-numeric:tabular-nums}
.lp-hud .lp-pill{background:var(--lp-card);padding:6px 12px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.08);display:flex;gap:10px;align-items:center}
.lp-hearts{color:var(--lp-red);letter-spacing:2px;font-size:15px}
.lp-hearts .off{opacity:.2}
.lp-streak{font-size:12px;color:var(--lp-text2)}
.lp-bump{animation:lpBump .35s cubic-bezier(.34,1.8,.5,1)}
@keyframes lpBump{0%{transform:scale(1)}40%{transform:scale(1.25)}100%{transform:scale(1)}}
/* one soft red pulse round the edge for a miss. Never repeated. */
.lp-pulse{position:absolute;inset:0;pointer-events:none;z-index:2;border-radius:22px;opacity:0;
  box-shadow:inset 0 0 0 4px var(--lp-red),inset 0 0 60px rgba(211,54,76,.35)}
.lp-pulse.go{animation:lpPulse .7s ease-out}
@keyframes lpPulse{0%{opacity:0}20%{opacity:1}100%{opacity:0}}
.lp-label.bad{background:var(--lp-red);color:#fff}
.lp-label.good{background:var(--lp-good);color:#fff}
.lp-over{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;padding:20px;
  background:color-mix(in srgb,var(--lp-bg) 70%,transparent);backdrop-filter:blur(3px)}
.lp-cat{width:92px;height:100px;margin:-8px auto 2px}.lp-cat svg{width:100%;height:100%}
.lp-card{background:var(--lp-card);border-radius:20px;padding:24px 26px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.14);max-width:320px}
.lp-card h3{font-family:var(--ff-d,Georgia,serif);font-size:24px;margin:0 0 6px;font-weight:600}
.lp-card p{font-size:13.5px;color:var(--lp-text2);line-height:1.6;margin:0 0 6px}
.lp-card .lp-big{font-size:40px;font-weight:700;color:var(--lp-fill);margin:4px 0 2px;font-variant-numeric:tabular-nums}
.lp-card .lp-tab{margin-top:12px;background:var(--lp-fill);border-color:var(--lp-fill);color:var(--lp-on);padding:10px 22px}
/* hard pop-it */
.lp-b.dbl::after{content:'';position:absolute;inset:22%;border-radius:50%;border:2.5px dashed rgba(255,255,255,.85)}
.lp-b.half{filter:saturate(1.35) brightness(.95);transform:scale(.9)}
.lp-b.half::after{border-style:solid;inset:30%}
.lp-b.refill{animation:lpRefill .45s cubic-bezier(.34,1.8,.5,1)}
@keyframes lpRefill{0%{transform:scale(.15);opacity:.4}55%{transform:scale(1.14,.9);opacity:1}75%{transform:scale(.95,1.05)}100%{transform:none}}
.lp-round{position:absolute;left:12px;top:10px;z-index:3;background:var(--lp-card);padding:6px 12px;border-radius:999px;
  font-weight:700;font-size:13px;box-shadow:0 2px 10px rgba(0,0,0,.08);font-variant-numeric:tabular-nums}

/* ── soap bubbles (v41) ── */
.lp-soap{position:relative;height:440px;overflow:hidden;background:linear-gradient(180deg,#16424A,#0B2630)}
.lp-soap .lp-glow{position:absolute;border-radius:50%;background:rgba(159,227,214,.08);pointer-events:none}
.lp-s{position:absolute;left:0;top:0;width:var(--d,70px);height:var(--d,70px);border-radius:50%;border:none;padding:0;cursor:pointer;background:transparent;will-change:transform}
/* thin-film colours: gold where the film is thin at the top, magenta,
   blue and green lower down, clear in the middle and slowly turning */
.lp-s::before{content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;
  background:linear-gradient(var(--ang,170deg),hsla(45,90%,66%,.6),hsla(30,90%,66%,.38) 18%,hsla(320,90%,66%,.5) 34%,hsla(275,90%,66%,.38) 50%,hsla(200,90%,66%,.5) 64%,hsla(150,90%,66%,.45) 80%,hsla(55,90%,66%,.55));
  -webkit-mask:radial-gradient(circle closest-side,rgba(0,0,0,.18) 0,rgba(0,0,0,.45) 70%,#000 93%,rgba(0,0,0,.85) 100%);
  mask:radial-gradient(circle closest-side,rgba(0,0,0,.18) 0,rgba(0,0,0,.45) 70%,#000 93%,rgba(0,0,0,.85) 100%);
  filter:hue-rotate(var(--hue,0deg));animation:lpSwirl var(--sw,12s) linear infinite}
.lp-s::after{content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;
  background:radial-gradient(ellipse 22% 9% at 30% 21%,rgba(255,255,255,.72) 0 55%,rgba(255,255,255,0) 100%),
    radial-gradient(ellipse 7% 4% at 76% 77%,rgba(255,255,255,.35) 0 55%,rgba(255,255,255,0) 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.5)}
@keyframes lpSwirl{to{transform:rotate(360deg)}}
.lp-s:focus-visible{outline:3px solid #9FE3D6;outline-offset:3px}
.lp-s,.lp-s:active{transition:none!important}
@media (prefers-reduced-motion:reduce){
  .lp-board,.lp-b,.lp-w,.lp-tab{transition-duration:.01s!important}
  .lp-s::before,.lp-b.jig,.lp-b.down,.lp-w.pop,.lp-b.refill{animation:none!important}
  .lp-sheet-in,.lp-label{animation-duration:.01s}
}`;

/* ── sound, all made in code ──────────────────────────────────────── */
let ac = null, out = null, muted = false, extOut = null;
function audio(){
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ac = (extOut && extOut.context) || new C();
    out = ac.createGain(); out.gain.value = 0.9;
    out.connect(extOut || ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function noiseBuf(){
  if (noiseBuf.b) return noiseBuf.b;
  const b = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (noiseBuf.b = b);
}
const vary = (v, p) => v * (1 + (Math.random() * 2 - 1) * p);
const rnd = (a, b) => a + Math.random() * (b - a);
function tone(f0, f1, dur, vol, type){
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function burst(freq, q, dur, vol, type){
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
}
// Bubble wrap pop styles. Each pop also varies a little in pitch, so a
// row of pops never sounds like the same sample repeated.
const WRAP_SOUNDS = {
  // v41 default: a deep pop, then the plastic crackles as it tears
  squishy: { name: 'Squishy', play(){ burst(vary(1900, .15), .7, .055, .85); tone(vary(120, .12), 44, .1, .55);
    for (let i = 0; i < 3; i++) setTimeout(() => { if (ac) burst(vary(3600, .25), 3, .012, rnd(.08, .15)); }, rnd(15, 75)); } },
  crisp: { name: 'Crisp', play(){ burst(vary(3200, .2), .9, .045, .55); burst(900, .7, .03, .2); tone(vary(140, .1), 70, .04, .25); } },
  soft:  { name: 'Soft',  play(){ burst(vary(1100, .2), .7, .07, .4, 'lowpass'); tone(vary(190, .1), 90, .06, .22); } },
  deep:  { name: 'Deep',  play(){ tone(vary(170, .1), 55, .13, .6); burst(vary(650, .15), .8, .07, .25); } },
  bloop: { name: 'Bloop', play(){ tone(vary(300, .1), vary(1150, .08), .085, .32); burst(2500, 1.5, .012, .06); } }
};
let wrapSound = 'squishy';
const SND = {
  // jelly pop-it: a rising bloop and a few droplets landing
  popit(){ if (muted || !audio()) return; tone(vary(280, .12), vary(980, .1), .09, .34); burst(800, .7, .05, .16, 'lowpass');
    for (let i = 0; i < 3; i++) setTimeout(() => { if (!muted && ac) tone(rnd(1700, 2700), rnd(1200, 1700), .03, .035); }, rnd(60, 160)); },
  // bubble wrap being squeezed: a little plastic creak
  creak(){ if (muted || !audio()) return; burst(vary(4200, .2), 4, .06, .035); setTimeout(() => { if (!muted && ac) burst(vary(5600, .2), 5, .04, .025); }, 50); },
  // soap bubble: a tiny high tip and a fine spray
  soap(){ if (muted || !audio()) return; tone(vary(2300, .2), 1400, .02, .13, 'triangle'); burst(6500, .7, .012, .11, 'highpass');
    setTimeout(() => { if (!muted && ac) burst(vary(9000, .1), 1, .05, .03); }, 6); },
  wrap(style){ if (muted || !audio()) return; (WRAP_SOUNDS[style || wrapSound] || WRAP_SOUNDS.crisp).play(); },
  // hard pop-it: a jelly growing back
  refill(){ if (muted || !audio()) return; tone(vary(240, .1), vary(520, .1), .12, .1, 'triangle'); },
  // double bubble, first press: a squish without the pop
  half(){ if (muted || !audio()) return; tone(vary(240, .1), vary(420, .08), .07, .22); burst(700, .7, .04, .08, 'lowpass'); },
  // thought pop
  right(){ if (muted || !audio()) return; tone(660, 660, .12, .14, 'triangle'); setTimeout(() => tone(990, 990, .22, .12, 'triangle'), 80); burst(2400, 1.2, .02, .1); },
  wrong(){ if (muted || !audio()) return; tone(220, 150, .28, .22, 'sawtooth'); tone(233, 156, .28, .12, 'square'); },
  nope(){ if (muted || !audio()) return; tone(330, 250, .16, .14, 'triangle'); },
  tick(){ if (muted || !audio()) return; burst(vary(1800, .1), 2, .015, .12); },
  over(){ if (muted || !audio()) return; [523, 440, 349].forEach((f, i) => setTimeout(() => tone(f, f, .32, .1, 'triangle'), i * 180)); },
  flip(){ if (muted || !audio()) return; burst(500, .5, .25, .12, 'lowpass'); tone(220, 330, .22, .08, 'triangle'); },
  soft(){ if (muted || !audio()) return; tone(vary(520, .08), 260, .14, .35); burst(1800, 1, .02, .08); },
  keep(){ if (muted || !audio()) return; tone(880, 880, .35, .07); setTimeout(() => tone(1320, 1320, .45, .05), 90); },
  chime(){ if (muted || !audio()) return; tone(660, 660, .9, .05); setTimeout(() => tone(990, 990, 1.1, .04), 140); }
};
const buzz = (ms) => { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

/* ── effects canvas: rings, splashes, puffs, soap film ─────────────── */
// Calm by design: a handful of particles per pop, nothing that flashes,
// no screen shake. With reduce motion on there are no effects at all.
function Fx(stage){
  const c = document.createElement('canvas'); c.className = 'lp-fx'; stage.appendChild(c);
  const ctx = c.getContext('2d'); let rings = [], parts = [], films = [], raf = 0, last = 0;
  function size(){ const r = stage.getBoundingClientRect(), d = devicePixelRatio || 1; c.width = r.width * d; c.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  size(); window.addEventListener('resize', size);
  function frame(now){
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60; last = now;
    const r = stage.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height);
    rings.forEach(g => { g.t = Math.min(1, g.t + dt / g.dur); });
    rings = rings.filter(g => g.t < 1);
    rings.forEach(g => {
      const e = 1 - Math.pow(1 - g.t, 3);
      ctx.globalAlpha = (1 - g.t) * g.a; ctx.strokeStyle = g.col; ctx.lineWidth = Math.max(.5, g.w * (1 - g.t) + .5);
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r0 + e * (g.r1 - g.r0), 0, 7); ctx.stroke();
      g.dots.forEach(d => { ctx.fillStyle = g.col; ctx.beginPath(); ctx.arc(g.x + Math.cos(d) * (g.r0 + e * g.r0 * 1.3), g.y + Math.sin(d) * (g.r0 + e * g.r0 * 1.3), Math.max(0, 2.2 * (1 - g.t)), 0, 7); ctx.fill(); });
    });
    films.forEach(f => { f.t = Math.min(1, f.t + dt / .07); });
    films = films.filter(f => f.t < 1);
    films.forEach(f => { // the film snapping back from where it was touched
      const span = Math.PI * (1 - f.t);
      ctx.globalAlpha = .8 * (1 - f.t); ctx.strokeStyle = 'hsl(' + f.hue + ',90%,80%)'; ctx.lineWidth = 1 + f.t * 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 - f.t * .15), f.ang + Math.PI - span, f.ang + Math.PI + span); ctx.stroke();
    });
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; if (p.life >= p.max) { parts.splice(i, 1); continue; }
      const u = p.life / p.max;
      p.vy += (p.g || 0) * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = p.a * (1 - u); ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.3, p.r * (p.shrink ? 1 - u * .7 : 1)), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = (rings.length || parts.length || films.length) ? requestAnimationFrame(frame) : (last = 0, 0);
  }
  const at = (el) => { const s = stage.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - s.left + b.width / 2, y: b.top - s.top + b.height / 2, r: b.width / 2 }; };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const ring = (p, r0, r1, col, dur, w, a, dots) => rings.push({ x: p.x, y: p.y, r0, r1, col, dur, w, a, t: 0, dots: dots || [] });
  return {
    ring(el, col){
      if (reduced()) return;
      const p = at(el), n = 6, base = Math.random() * 6, r0 = p.r * .84;
      ring(p, r0, r0 * 1.9, col || 'rgba(31,132,111,.9)', .37, 2, .55, Array.from({ length: n }, (_, i) => base + i * (Math.PI * 2 / n)));
      go();
    },
    // jelly: a coloured ring and droplets that fall
    splash(el, col){
      if (reduced()) return;
      const p = at(el); col = col || '#E28FA8';
      ring(p, p.r * .6, p.r * 1.8, col, .3, 3, .5);
      for (let i = 0; i < 12; i++) { const a = rnd(0, Math.PI * 2), v = rnd(80, 220); parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 520, r: rnd(2, 4.5), col, a: .95, life: 0, max: rnd(.45, .75) }); }
      go();
    },
    // bubble wrap: air rushing out
    puff(el){
      if (reduced()) return;
      const p = at(el);
      ring(p, p.r * .8, p.r * 1.9, 'rgba(255,255,255,.9)', .25, 3, .6);
      for (let i = 0; i < 16; i++) { const a = rnd(0, Math.PI * 2), v = rnd(60, 190); parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.6, 3.6), col: '#fff', a: .8, life: 0, max: rnd(.3, .55), drag: 3.2, shrink: true }); }
      go();
    },
    // soap: the film pulls back from the touch, then a fine spray
    soap(el, ang, hue){
      if (reduced()) return;
      const p = at(el);
      films.push({ x: p.x, y: p.y, r: p.r, ang, hue: ((hue || 0) + 300) % 360, t: 0 });
      const n = Math.floor(rnd(12, 18));
      for (let i = 0; i < n; i++) { const a = ang + Math.PI + rnd(-1.6, 1.6), v = rnd(60, 170); parts.push({ x: p.x + Math.cos(a) * p.r, y: p.y + Math.sin(a) * p.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 420, r: rnd(.8, 2), col: 'rgb(235,250,255)', a: .95, life: 0, max: rnd(.35, .7) }); }
      go();
    },
    resize: size
  };
}

/* ── arrow keys move between bubbles in a grid ────────────────────── */
function gridKeys(container, cols){
  container.addEventListener('keydown', (e) => {
    const list = Array.from(container.querySelectorAll('button'));
    const i = list.indexOf(document.activeElement); if (i < 0) return;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(list.length - 1, i + step));
    list[j].focus();
  });
}

const PALETTE = ['#F4A7A7', '#F7C38A', '#F2DE84', '#A6DBB3', '#9CC7EE', '#C3AAE9'];
const PALETTE_B = ['#C3AAE9', '#9CC7EE', '#A6DBB3', '#F2DE84', '#F7C38A', '#F4A7A7'];

/* ════ FREE POP: pop-it ════════════════════════════════════════════ */
function popit(stage, ui, level){
  // Three levels. Easy never refills. Medium refills slowly and has no
  // double bubbles. Hard refills fast and adds double bubbles each round.
  const L = { easy: null,
    medium: { start: 9000, step: 500, min: 4500, dbl: 0, key: 'lena_pop_best_round_medium' },
    hard:   { start: 6000, step: 650, min: 2200, dbl: 3, key: 'lena_pop_best_round' } }[level] || null;
  const hard = !!L;
  const wrap = document.createElement('div'); wrap.className = 'lp-popit-wrap' + (hard ? ' hard' : '');
  const board = document.createElement('div'); board.className = 'lp-board';
  wrap.appendChild(board); stage.appendChild(wrap);
  const fx = Fx(stage);
  const roundTag = document.createElement('div'); roundTag.className = 'lp-round'; roundTag.setAttribute('aria-hidden', 'true');
  if (hard) stage.appendChild(roundTag);
  const w = stage.clientWidth, cols = w < 420 ? 5 : 6, rows = 6;
  const s = Math.max(40, Math.min(56, Math.floor((Math.min(w, 520) - 80 - (cols - 1) * 9) / cols)));
  board.style.gridTemplateColumns = `repeat(${cols}, ${s}px)`;
  let side = 0, left = 0, flipping = false, round = 1, alive = true;
  let best = 1; try { if (L) best = +localStorage.getItem(L.key) || 1; } catch (e) {}
  const bubbles = [];
  const jiggle = (b) => { if (reduced()) return; b.classList.remove('jig'); void b.offsetWidth; b.classList.add('jig'); };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-b';
    b.style.setProperty('--s', s + 'px'); b.dataset.r = r;
    board.appendChild(b); bubbles.push(b);
  }
  // Each round refills a little faster, and on Hard more bubbles become
  // "double" bubbles that need two presses.
  const refillMs = () => Math.max(L.min, L.start - (round - 1) * L.step);
  const doubles = () => Math.min(Math.floor(bubbles.length / 2), (round - 1) * L.dbl);
  function label(b){
    const r = +b.dataset.r + 1, st = b.classList.contains('down') ? 'popped' : b.dataset.hits === '1' ? 'needs one more press' : b.dataset.need === '2' ? 'needs two presses' : 'raised';
    b.setAttribute('aria-label', 'Bubble, row ' + r + ', ' + st);
  }
  function paint(){
    const pal = side ? PALETTE_B : PALETTE;
    const dbl = new Set(hard ? bubbles.map((b, i) => i).sort(() => Math.random() - .5).slice(0, doubles()) : []);
    bubbles.forEach((b, i) => {
      clearTimeout(b._t);
      b.style.setProperty('--c', pal[+b.dataset.r]);
      b.classList.remove('down', 'press', 'half', 'dbl', 'refill', 'jig');
      b.dataset.need = dbl.has(i) ? '2' : '1'; b.dataset.hits = '0';
      if (dbl.has(i)) b.classList.add('dbl');
      b.setAttribute('aria-pressed', 'false'); label(b);
    });
    left = bubbles.length;
    if (hard) roundTag.textContent = 'Round ' + round + (best > 1 ? '  ·  best ' + best : '');
  }
  paint();
  function refill(b){
    if (!alive || flipping || !b.classList.contains('down')) return;
    b.classList.remove('down'); b.classList.add('refill'); b.dataset.hits = '0';
    if (b.dataset.need === '2') b.classList.add('dbl');
    b.setAttribute('aria-pressed', 'false'); label(b);
    setTimeout(() => b.classList.remove('refill'), 460);
    left++; SND.refill();
  }
  function pop(b){
    if (flipping || b.classList.contains('down')) return;
    b.classList.remove('press');
    // a double bubble takes two presses
    if (b.dataset.need === '2' && b.dataset.hits === '0') {
      b.dataset.hits = '1'; b.classList.add('half'); SND.half(); buzz(5); jiggle(b); label(b); return;
    }
    b.classList.remove('half', 'dbl', 'jig'); b.classList.add('down'); b.setAttribute('aria-pressed', 'true'); label(b);
    SND.popit(); buzz(10); fx.splash(b, getComputedStyle(b).getPropertyValue('--c').trim());
    if (--left === 0) { bubbles.forEach(x => clearTimeout(x._t)); setTimeout(flip, 420); return; }
    if (hard) b._t = setTimeout(() => refill(b), refillMs());
  }
  function flip(){
    flipping = true; SND.flip();
    if (hard) {
      round++;
      if (round > best) { best = round; try { localStorage.setItem(L.key, String(best)); } catch (e) {} }
      ui.say('Round ' + round + '. Bubbles fill back up a little faster.');
    } else ui.say('Flip it over');
    if (reduced()) { side ^= 1; paint(); flipping = false; if (!hard) ui.say('All popped. Here is the other side.'); return; }
    board.classList.toggle('flip');
    setTimeout(() => { side ^= 1; paint(); }, 330);
    setTimeout(() => { flipping = false; if (!hard) ui.say(''); }, 720);
  }
  // v41: press and the jelly squashes. Hold a moment and it bursts by
  // itself; let go sooner and it bursts on release. Slide off to change
  // your mind, and it wobbles back.
  let pressed = null, holdT = 0;
  board.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.lp-b'); if (!b || b.classList.contains('down') || flipping) return;
    audio(); pressed = b; b.classList.remove('jig'); b.classList.add('press');
    clearTimeout(holdT); holdT = setTimeout(() => { if (pressed === b) { pressed = null; pop(b); } }, rnd(140, 200));
  });
  // watched on the whole page, so sliding right off the board cancels too
  const slide = (e) => {
    if (!pressed) return;
    const over = document.elementFromPoint(e.clientX, e.clientY);
    if (!over || over.closest('.lp-b') !== pressed) { clearTimeout(holdT); pressed.classList.remove('press'); jiggle(pressed); pressed = null; }
  };
  window.addEventListener('pointermove', slide);
  const release = (e) => {
    clearTimeout(holdT);
    if (!pressed) return;
    const b = pressed; pressed = null;
    const over = document.elementFromPoint(e.clientX, e.clientY);
    if (over && over.closest('.lp-b') === b) pop(b); else { b.classList.remove('press'); jiggle(b); }
  };
  const cancel = () => { clearTimeout(holdT); if (pressed) pressed.classList.remove('press'); pressed = null; };
  window.addEventListener('pointerup', release); window.addEventListener('pointercancel', cancel);
  board.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('lp-b')) { e.preventDefault(); if (!e.repeat) e.target.classList.add('press'); }
  });
  board.addEventListener('keyup', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('lp-b')) { e.preventDefault(); pop(e.target); }
  });
  gridKeys(board, cols);
  ui.say(level === 'hard' ? 'Pop them all before they fill back up. Dashed bubbles need two presses.' : hard ? 'Pop them all before they fill back up. No rush, you have time.' : 'Press a bubble. Hold it, or let go, to pop it.');
  return () => { alive = false; clearTimeout(holdT); window.removeEventListener('pointermove', slide); bubbles.forEach(b => clearTimeout(b._t)); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', cancel); };
}

/* ════ FREE POP: bubble wrap ═══════════════════════════════════════ */
// v41: bigger bubbles that bulge and creak when pressed, then pop with a
// deep pop and a crackle. Hold one and it pops by itself; let go sooner
// and it pops on release. Drag across a row and each one you roll off
// pops as you go.
function wrapMode(stage, ui){
  const fx = Fx(stage);
  const w = stage.clientWidth, cols = w < 420 ? 4 : 6, rows = w < 420 ? 6 : 4;
  const s = Math.max(54, Math.min(84, Math.floor((Math.min(w, 640) - 60 - cols * 8) / (cols + .5))));
  let sheet = null, left = 0, dragging = false, cur = null, timer = 0;
  function newSheet(){
    if (sheet) sheet.remove();
    sheet = document.createElement('div'); sheet.className = 'lp-wrap-sheet lp-sheet-in';
    sheet.style.width = (cols * (s + 8) + s / 2 + 24) + 'px'; sheet.style.maxWidth = 'calc(100% - 20px)';
    for (let r = 0; r < rows; r++) {
      const row = document.createElement('div'); row.className = 'lp-wrow' + (r % 2 ? ' odd' : '');
      row.style.setProperty('--s', s + 'px');
      for (let c = 0; c < cols; c++) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-w'; b.style.setProperty('--s', s + 'px');
        // each one crumples its own way
        b.style.setProperty('--rot', Math.round(rnd(-14, 14)) + 'deg'); b.style.setProperty('--a1', Math.round(rnd(0, 180)) + 'deg');
        b.style.setProperty('--a2', Math.round(rnd(0, 180)) + 'deg'); b.style.setProperty('--a3', Math.round(rnd(-25, 25)) + 'deg');
        b.setAttribute('aria-label', 'Bubble'); row.appendChild(b);
      }
      sheet.appendChild(row);
    }
    stage.insertBefore(sheet, stage.firstChild);
    left = rows * cols; cur = null;
    gridKeys(sheet, cols);
    fx.resize();
  }
  function pop(b){
    if (!b || b.classList.contains('pop')) return;
    b.classList.remove('press'); b.classList.add('pop'); b.setAttribute('aria-label', 'Popped'); b.disabled = false;
    SND.wrap(); buzz(16); fx.puff(b);
    if (--left === 0) { ui.say('Fresh sheet coming…'); setTimeout(() => { newSheet(); ui.say(''); }, 900); }
  }
  function press(b){
    if (!b || b.classList.contains('pop') || b === cur) return;
    clearTimeout(timer);
    if (reduced()) { pop(b); return; }
    cur = b; b.classList.add('press'); SND.creak();
    timer = setTimeout(() => { if (cur === b) { cur = null; pop(b); } }, rnd(170, 240));
  }
  function letGo(){ clearTimeout(timer); if (cur) { const b = cur; cur = null; pop(b); } }
  newSheet();
  // A drag can start anywhere on the sheet, even between bubbles.
  stage.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.lp-wrap-sheet')) return;
    audio(); dragging = true; try { stage.setPointerCapture(e.pointerId); } catch (x) {}
    press(e.target.closest('.lp-w')); e.preventDefault();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const b = el && el.closest ? el.closest('.lp-w') : null;
    if (b !== cur && (!b || !b.classList.contains('pop') || cur)) { letGo(); if (b) press(b); }
  });
  stage.addEventListener('pointerup', () => { dragging = false; letGo(); });
  stage.addEventListener('pointercancel', () => { dragging = false; clearTimeout(timer); if (cur) cur.classList.remove('press'); cur = null; });
  stage.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('lp-w')) { e.preventDefault(); audio(); pop(e.target); }
  });
  ui.say('Press a bubble, or drag your finger across a row.');
  return () => { clearTimeout(timer); };
}

/* ════ FREE POP: soap bubbles ══════════════════════════════════════ */
// v41: bubbles float up for ever. Touch one and its film snaps back and
// sprays. No score and no end. Each is a real button: Space or Enter
// pops the focused one and focus moves to another.
function soapMode(stage, ui){
  const field = document.createElement('div'); field.className = 'lp-soap'; stage.appendChild(field);
  [[12, 18, 90], [62, 40, 70], [30, 75, 110], [82, 82, 60]].forEach(([x, y, d]) => {
    const g = document.createElement('div'); g.className = 'lp-glow';
    g.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + d + 'px;height:' + d + 'px;transform:translate(-50%,-50%)';
    field.appendChild(g);
  });
  const fx = Fx(stage);
  const W = () => field.clientWidth, H = () => field.clientHeight;
  const small = W() < 420, N = small ? 6 : 8;
  let items = [], raf = 0, last = 0, alive = true, popped = 0;
  function place(it, t){ const sway = reduced() ? 0 : Math.sin(t / 1100 + it.ph) * 8; it.b.style.transform = 'translate(' + (it.x + sway) + 'px,' + it.y + 'px)'; }
  function make(first){
    const d = Math.round(rnd(small ? 44 : 50, small ? 78 : 92));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-s'; b.setAttribute('aria-label', 'Soap bubble');
    b.style.setProperty('--d', d + 'px'); b.style.setProperty('--hue', Math.round(rnd(-40, 40)) + 'deg');
    b.style.setProperty('--ang', Math.round(rnd(150, 200)) + 'deg'); b.style.setProperty('--sw', rnd(9, 16).toFixed(1) + 's');
    const it = { b, d, x: rnd(6, Math.max(8, W() - d - 6)), y: (first || reduced()) ? rnd(10, Math.max(12, H() - d - 10)) : H() + rnd(10, 80), vy: rnd(16, 30), ph: rnd(0, 7), gone: false };
    field.appendChild(b); place(it, performance.now()); items.push(it); return it;
  }
  function pop(it, cx, cy){
    if (it.gone) return; it.gone = true;
    const r = it.b.getBoundingClientRect();
    const ang = cx == null ? -Math.PI / 2 : Math.atan2(cy - (r.top + r.height / 2), cx - (r.left + r.width / 2));
    SND.soap(); buzz(4); fx.soap(it.b, ang, parseFloat(it.b.style.getPropertyValue('--hue')) || 0);
    const hadFocus = document.activeElement === it.b;
    it.b.remove(); items = items.filter(x => x !== it); popped++;
    if (hadFocus && items.length) items[0].b.focus({ preventScroll: true });
    if (popped === 1) ui.say('Pop. There are always more.'); else if (popped % 25 === 0) ui.say(popped + ' popped.');
    setTimeout(() => { if (alive) make(false); }, reduced() ? 400 : 650);
  }
  const find = (el) => items.find(x => x.b === el);
  field.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.lp-s'); if (!b) return;
    e.preventDefault(); audio(); const it = find(b); if (it) pop(it, e.clientX, e.clientY);
  });
  field.addEventListener('click', (e) => { // screen readers press buttons with a click
    const b = e.target.closest('.lp-s'); if (!b || e.detail !== 0) return; audio(); const it = find(b); if (it) pop(it);
  });
  field.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('lp-s')) { e.preventDefault(); audio(); const it = find(e.target); if (it) pop(it); }
  });
  for (let i = 0; i < N; i++) make(true);
  function frame(t){
    if (!alive) return;
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    if (!reduced()) for (const it of items) {
      it.y -= it.vy * dt;
      if (it.y < -it.d - 10) { it.y = H() + rnd(10, 60); it.x = rnd(6, Math.max(8, W() - it.d - 6)); }
      place(it, t);
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  ui.say('Touch a bubble to pop it. New ones keep floating up.');
  return () => { alive = false; cancelAnimationFrame(raf); };
}

/* ════ THOUGHT POP ═════════════════════════════════════════════════ */
// Thinking traps, five of each, using the same twelve names as the daily
// thinking check so the two teach the same words.
const TRAPS = [
  // overgeneralising
  ['I always mess everything up.', 'Overgeneralising'], ['One bad day means a bad week.', 'Overgeneralising'],
  ['Nobody ever listens to me.', 'Overgeneralising'], ['I never get picked for anything.', 'Overgeneralising'],
  ['Every time I try, it goes wrong.', 'Overgeneralising'],
  // mind reading
  ['Everyone thinks I\'m weird.', 'Mind reading'], ['No reply. They must hate me.', 'Mind reading'],
  ['My teacher thinks I\'m lazy.', 'Mind reading'], ['They laughed. It was about me.', 'Mind reading'],
  ['My parents think I\'m a failure.', 'Mind reading'],
  // catastrophising
  ['If I fail this, my life is over.', 'Catastrophising'], ['This presentation will be a disaster.', 'Catastrophising'],
  ['One bad grade will ruin my future.', 'Catastrophising'], ['If I\'m late, everything falls apart.', 'Catastrophising'],
  ['I forgot my homework. I\'m doomed.', 'Catastrophising'],
  // labelling
  ['I\'m such a loser.', 'Labelling'], ['I\'m hopeless at everything.', 'Labelling'], ['I\'m a failure.', 'Labelling'],
  ['I\'m so annoying.', 'Labelling'], ['I\'m the weird one in class.', 'Labelling'],
  // should statements
  ['I should never feel sad.', 'Should statements'], ['I should be over this by now.', 'Should statements'],
  ['I should be better than this.', 'Should statements'], ['I must never make mistakes.', 'Should statements'],
  ['I should always be happy.', 'Should statements'],
  // fortune telling
  ['I\'ll definitely fail tomorrow.', 'Fortune telling'], ['I just know it won\'t work out.', 'Fortune telling'],
  ['Nobody will talk to me there.', 'Fortune telling'], ['I\'ll freeze and forget it all.', 'Fortune telling'],
  ['If I say no, they\'ll leave me.', 'Fortune telling'],
  // personalising
  ['Their bad mood is my fault.', 'Personalising'], ['My parents argue because of me.', 'Personalising'],
  ['We lost the match. It\'s on me.', 'Personalising'], ['My friend is sad. I did something.', 'Personalising'],
  ['The group got a C. My fault.', 'Personalising'],
  // emotional reasoning
  ['I feel stupid, so I am stupid.', 'Emotional reasoning'], ['I\'m nervous, so it will go badly.', 'Emotional reasoning'],
  ['I feel guilty, so I did wrong.', 'Emotional reasoning'], ['I feel left out, so I\'m unwanted.', 'Emotional reasoning'],
  ['I feel scared, so it\'s dangerous.', 'Emotional reasoning'],
  // mental filter
  ['Nothing good ever happens to me.', 'Mental filter'], ['One mistake ruined the whole talk.', 'Mental filter'],
  ['One comment ruined my whole day.', 'Mental filter'], ['I only see what went wrong.', 'Mental filter'],
  ['9 right, 1 wrong. I keep seeing the 1.', 'Mental filter'],
  // discounting the positive
  ['That A doesn\'t count. It was easy.', 'Discounting the positive'], ['They\'re only being nice to me.', 'Discounting the positive'],
  ['I only passed because I was lucky.', 'Discounting the positive'], ['Anyone could have done that.', 'Discounting the positive'],
  ['My win doesn\'t really mean anything.', 'Discounting the positive'],
  // comparing
  ['Everyone else has it together.', 'Comparing'], ['She\'s smarter, so I\'m dumb.', 'Comparing'],
  ['Everyone\'s life online is better.', 'Comparing'], ['My cousin did better. I\'m a let-down.', 'Comparing'],
  ['They all get it. Why can\'t I?', 'Comparing'],
  // all-or-nothing
  ['If it\'s not perfect, it\'s worthless.', 'All-or-nothing thinking'], ['Either I\'m the best or I quit.', 'All-or-nothing thinking'],
  ['I missed one day. It\'s all ruined.', 'All-or-nothing thinking'], ['They either love me or hate me.', 'All-or-nothing thinking'],
  ['If I can\'t do it all, why start?', 'All-or-nothing thinking']
];
// Balanced thoughts. Realistic, not forced cheerfulness: "everything
// will be perfect" would itself be fortune telling.
const GOOD = [
  'One bad quiz isn\'t my whole semester.', 'I don\'t know what they think. I could ask.', 'I made a mistake. I can fix it.',
  'Feeling nervous is normal.', 'Some things went well today too.', 'One step at a time is enough.',
  'Feeling stupid isn\'t being stupid.', 'It\'s okay to ask for help.', 'I\'m learning. Learning is messy.',
  'This is hard, not hopeless.', 'Good enough is good enough.', 'I can\'t control everything, and that\'s okay.',
  'Tomorrow is another try.', 'A setback is not a verdict.', 'I did my best with what I knew.', 'My friends have bad days too.',
  'I got some wrong. I got some right too.', 'I\'m nervous and I can still try.', 'My worth isn\'t my grade.',
  'Maybe they\'re busy, not upset.', 'I can say no and still be kind.', 'I\'m not the only one who struggles.',
  'Posts online show the best bits.', 'Resting isn\'t the same as failing.', 'It went wrong. What can I learn?',
  'Mistakes mean I\'m trying.', 'I can\'t fix their mood. I can be kind.', 'Done is better than perfect.',
  'Feelings pass. This one will too.', 'I\'m allowed to take a break.', 'Asking a question isn\'t stupid.',
  'I\'ll prepare, then see what happens.', 'Their success doesn\'t cancel mine.', 'I can be sad and still be okay.',
  'Not everyone has to like me.', 'I did better than last time.', 'I don\'t have to do it all today.',
  'Some people do care about me.', 'A low mark shows me what to practise.', 'I can start small.'
];
function thoughts(stage, ui){
  const field = document.createElement('div'); field.className = 'lp-thoughts';
  const legend = document.createElement('div'); legend.className = 'lp-legend';
  legend.textContent = 'Pop the thinking traps. Let the balanced thoughts float away.';
  const hud = document.createElement('div'); hud.className = 'lp-hud';
  hud.innerHTML = '<div class="lp-pill"><span>Score <b class="lp-score">0</b></span><span class="lp-hearts" role="img"></span></div><div class="lp-pill lp-streak" hidden></div>';
  const pulse = document.createElement('div'); pulse.className = 'lp-pulse';
  stage.appendChild(field); stage.appendChild(hud); stage.appendChild(pulse); stage.appendChild(legend);
  const fx = Fx(stage);
  const scoreEl = hud.querySelector('.lp-score'), heartsEl = hud.querySelector('.lp-hearts'), streakEl = hud.querySelector('.lp-streak');
  let items = [], raf = 0, last = 0, spawnAt = 0, lastLane = -1, deckT = [], deckG = [];
  let score = 0, streak = 0, lives = 3, playing = true, best = 0;
  try { best = +localStorage.getItem('lena_pop_best') || 0; } catch (e) {}
  const W = () => field.clientWidth, H = () => field.clientHeight;
  const draw = (deck, src) => { if (!deck.length) deck.push(...src.map((x, i) => i).sort(() => Math.random() - .5)); return deck.pop(); };
  // It speeds up gently as the score climbs, up to a little over twice
  // the starting pace.
  const pace = () => Math.min(2.3, 1 + score * 0.05);
  function paintHud(){
    scoreEl.textContent = score;
    heartsEl.innerHTML = [0, 1, 2].map(i => '<span' + (i < lives ? '' : ' class="off"') + '>\u2665</span>').join('');
    heartsEl.setAttribute('aria-label', 'Lives: ' + lives + ' of 3');
    streakEl.hidden = streak < 3; streakEl.textContent = streak + ' in a row';
  }
  function bump(el){ el.classList.remove('lp-bump'); void el.offsetWidth; el.classList.add('lp-bump'); }
  function spawn(){
    if (!playing || items.length >= (W() < 420 ? 3 : 4)) return;
    const trap = Math.random() < .62;
    const text = trap ? TRAPS[draw(deckT, TRAPS)] : GOOD[draw(deckG, GOOD)];
    const label = trap ? text[1] : null, words = trap ? text[0] : text;
    const d = Math.max(120, Math.min(150, 96 + words.length * 1.3));
    const lanes = Math.max(2, Math.floor(W() / (d + 12)));
    let lane; do { lane = Math.floor(Math.random() * lanes); } while (lane === lastLane && lanes > 1);
    lastLane = lane;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-t'; b.textContent = words;
    b.style.setProperty('--d', d + 'px');
    b.style.setProperty('--c', ['rgba(156,199,238,.95)', 'rgba(166,219,179,.95)', 'rgba(195,170,233,.9)', 'rgba(247,195,138,.9)'][Math.floor(Math.random() * 4)]);
    b.setAttribute('aria-label', words); b.dataset.k = trap ? 't' : 'g';
    const x = (W() - d) * (lanes === 1 ? .5 : lane / (lanes - 1));
    const it = { b, trap, label, d, x, y: H() + 10, sp: (22 + Math.random() * 10) * pace(), ph: Math.random() * 6, gone: false };
    if (reduced()) it.y = Math.random() * (H() - d - 60) + 50;
    // Pop on press, not on click: the bubbles keep moving, and a click
    // only counts if the pointer is still on the bubble when it is let go.
    // Enter or Space (a click with no pointer, detail 0) still pops it.
    b.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); hit(it); });
    b.onclick = (e) => { if (e.detail === 0) hit(it); };
    field.appendChild(b); items.push(it); place(it, 0);
    if (reduced()) it.timer = setTimeout(() => escape(it), Math.max(4500, 9000 / pace()));
  }
  function place(it, t){
    const sway = reduced() ? 0 : Math.sin(t / 900 + it.ph) * 10;
    const x = Math.max(6, Math.min(W() - it.d - 6, it.x + sway));
    it.b.style.transform = `translate(${x}px, ${it.y}px)`;
  }
  function tag(x, y, text, kind){
    const l = document.createElement('div'); l.className = 'lp-label' + (kind ? ' ' + kind : ''); l.textContent = text;
    l.style.top = Math.max(64, y) + 'px';
    field.appendChild(l);
    // keep the whole label on screen, and clear of the score bar
    const hw = l.offsetWidth / 2 + 8;
    l.style.left = Math.max(hw, Math.min(W() - hw, x)) + 'px'; setTimeout(() => l.remove(), 1950);
  }
  function at(it){ const s = field.getBoundingClientRect(), r = it.b.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; }
  function miss(x, y, text, say){
    lives--; streak = 0; SND.wrong(); buzz([30, 40, 30]);
    pulse.classList.remove('go'); void pulse.offsetWidth; pulse.classList.add('go');
    tag(x, y, text, 'bad'); ui.say(say);
    paintHud(); bump(heartsEl);
    if (lives <= 0) gameOver();
  }
  function remove(it){ it.gone = true; clearTimeout(it.timer); items = items.filter(o => o !== it); }
  function hit(it){
    if (it.gone || !playing) return; audio();
    const [x, y] = at(it);
    remove(it);
    if (it.trap) {
      score++; streak++; SND.right(); buzz(8); fx.ring(it.b, 'rgba(30,138,95,.9)');
      tag(x, y, it.label, 'good'); ui.say('Thinking trap: ' + it.label + '. Score ' + score + '.');
      it.b.remove(); paintHud(); bump(scoreEl);
    } else {
      it.b.classList.add('kept'); it.b.disabled = true; setTimeout(() => it.b.remove(), 1400);
      miss(x, y, 'That one is balanced. Let it go.', 'That was a balanced thought. Let those float away. Lives left: ' + Math.max(0, lives - 1) + '.');
    }
  }
  // Something left the top. A trap that gets away costs a life; a
  // balanced thought floating off is exactly right.
  function escape(it){
    if (it.gone) return;
    const x = Math.max(80, Math.min(W() - 80, it.x + it.d / 2));
    remove(it); it.b.remove();
    if (it.trap && playing) miss(x, 64, 'Missed: ' + it.label, 'Missed a thinking trap: ' + it.label + '. Lives left: ' + Math.max(0, lives - 1) + '.');
  }
  function gameOver(){
    playing = false; SND.over();
    items.forEach(it => { clearTimeout(it.timer); it.b.remove(); }); items = [];
    const newBest = score > best; if (newBest) { best = score; try { localStorage.setItem('lena_pop_best', String(best)); } catch (e) {} }
    const over = document.createElement('div'); over.className = 'lp-over';
    over.innerHTML = '<div class="lp-card" role="dialog" aria-label="Game over"><h3>Game over</h3><p>Thinking traps spotted</p><div class="lp-big"></div>' +
      '<p class="lp-best"></p><p>Every trap you notice here is easier to notice in your own head.</p><button type="button" class="lp-tab">Play again</button></div>';
    over.querySelector('.lp-big').textContent = score;
    over.querySelector('.lp-best').textContent = newBest && score > 0 ? 'A new best!' : 'Your best: ' + best;
    if (score > 0) lenaClap(over.querySelector('.lp-card'));
    over.querySelector('button').onclick = () => { over.remove(); score = 0; streak = 0; lives = 3; playing = true; spawnAt = 0; paintHud(); ui.say('New game. Pop the thinking traps.'); field.focus(); };
    stage.appendChild(over);
    ui.say('Game over. You spotted ' + score + (score === 1 ? ' thinking trap.' : ' thinking traps.'));
    setTimeout(() => over.querySelector('button').focus(), 60);
  }
  function frame(t){
    const dt = last ? Math.min(50, t - last) : 16; last = t;
    if (playing && t >= spawnAt) { spawn(); spawnAt = t + Math.max(1100, (reduced() ? 3500 : 2600 + Math.random() * 900) / pace()); }
    if (!reduced()) items.slice().forEach(it => { it.y -= it.sp * dt / 1000; place(it, t); if (it.y < -it.d * 0.55) escape(it); });
    raf = requestAnimationFrame(frame);
  }
  paintHud();
  field.tabIndex = -1;
  raf = requestAnimationFrame(frame);
  ui.say('Pop the thinking traps. Let the balanced thoughts float away. You have three lives.');
  const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', vis);
  return () => { playing = false; cancelAnimationFrame(raf); items.forEach(it => clearTimeout(it.timer)); document.removeEventListener('visibilitychange', vis); };
}

/* ════ THINKING GAMES: shared bits ═════════════════════════════════
   Word Hunt, Evidence Court and Reframe Builder. All three are about
   made-up characters or general sentences, never the player's own life,
   the same rule as the daily thinking check. A wrong answer is never
   "wrong": it shows the answer and why, because the point is practice. */
const MIND_CSS = `
/* the how-to-play card: describes only the section that's open */
.lp-intro{--tint:#9B85D6;display:flex;gap:12px;align-items:center;margin:0 0 12px;padding:12px 14px;border-radius:18px;
  background:color-mix(in srgb,var(--tint) 13%,var(--lp-card));border:1px solid color-mix(in srgb,var(--tint) 30%,transparent)}
.lp-intro .ic{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:23px;
  background:color-mix(in srgb,var(--tint) 30%,var(--lp-card));box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--tint) 35%,transparent)}
.lp-intro h4{margin:0 0 2px;font-family:var(--ff-d,Georgia,serif);font-size:17px;font-weight:600;color:var(--lp-text);letter-spacing:-.01em}
.lp-intro p{margin:0;font-size:13px;line-height:1.5;color:var(--lp-text)}
.lp-intro p b{font-weight:700;color:color-mix(in srgb,var(--tint) 45%,var(--lp-text))}
.lp-intro.in{animation:lmIn .3s ease-out}
@media (prefers-reduced-motion: reduce){.lp-intro.in{animation:none}}
/* v68: grouped by purpose, a one-line aim, How to play, sources */
.lp-grp{display:flex;flex-direction:column;gap:6px}
.lp-gl{font-size:11px;font-weight:700;color:var(--lp-text2);padding-left:4px}
.lp-gt{display:flex;gap:8px;flex-wrap:wrap}
.lp-top{align-items:flex-end;row-gap:12px;column-gap:18px;position:relative;padding-right:50px}
.lp-top .lp-sp{display:none}
.lp-top .lp-mute{position:absolute;right:0;bottom:0}
.lp-intro>div{flex:1;min-width:0}
.lp-aim{margin:6px 0 0!important;font-size:12.5px!important;color:var(--lp-text2)!important}
.lp-aim b{color:var(--lp-text)!important}
.lp-how{flex:none;align-self:center;border:1.5px solid color-mix(in srgb,var(--tint) 45%,transparent);background:var(--lp-card);color:var(--lp-text);
  border-radius:999px;padding:8px 13px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.lp-how:focus-visible,.lp-hw-ok:focus-visible{outline:3px solid var(--lp-fill);outline-offset:2px}
.lp-hw{margin:0 0 12px;padding:16px 18px;border-radius:18px;background:var(--lp-card);border:1.5px solid var(--lp-border)}
.lp-hw h5{margin:0 0 10px;font-size:15px;font-family:var(--ff-d,Georgia,serif);font-weight:600;color:var(--lp-text)}
.lp-hw ol{margin:0 0 12px;padding:0;list-style:none;counter-reset:hw;display:flex;flex-direction:column;gap:8px}
.lp-hw ol li{counter-increment:hw;display:flex;gap:10px;align-items:flex-start;font-size:13.5px;line-height:1.5;color:var(--lp-text)}
.lp-hw ol li::before{content:counter(hw);flex:none;width:24px;height:24px;border-radius:50%;background:var(--lp-fill);color:var(--lp-on);font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}
.lp-hw-st summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--lp-text2);padding:6px 0;margin-bottom:8px}
.lp-hw-why{font-size:12.5px;line-height:1.6;color:var(--lp-text2);margin:0 0 8px}
.lp-hw-src{font-size:11.5px;line-height:1.6;color:var(--lp-text2);margin:0 0 12px}
.lp-hw-src a{color:inherit;font-weight:600}
.lp-hw-ok{border:0;border-radius:999px;padding:9px 18px;background:var(--lp-fill);color:var(--lp-on);font:inherit;font-weight:700;font-size:13px;cursor:pointer}
@media (max-width:560px){.lp-intro{flex-wrap:wrap}.lp-intro>div{flex-basis:calc(100% - 56px)}.lp-how{margin-left:56px}}
.lp-stage.lm-stage{touch-action:auto}
/* v70: practice round */
.lp-intro{flex-wrap:wrap}
.lp-intro h4{margin:0}
.lp-acts{display:flex;gap:8px;flex-wrap:wrap}
.lp-acts .lp-how{margin-left:0;display:inline-flex;align-items:center;min-height:38px}
@media (max-width:560px){.lp-intro .lp-acts{flex-basis:100%}.lp-acts .lp-how{margin-left:0}}
.pr{position:relative;padding:16px;display:flex;flex-direction:column;gap:14px;min-height:420px;box-sizing:border-box}
.pr-c{display:flex;gap:12px;align-items:center;background:var(--lp-card);border:1.5px solid var(--lp-good);border-radius:16px;padding:11px 14px;box-shadow:0 6px 18px color-mix(in srgb,var(--lp-good) 16%,transparent)}
.pr-c div{flex:1;font-size:14.5px;line-height:1.45;color:var(--lp-text)}
.pr-c small{display:block;font-size:11.5px;font-weight:700;color:var(--lp-good);margin-bottom:2px}
.pr-skip{flex:none;border:0;background:none;color:var(--lp-text2);font:inherit;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:12px 4px}
.pr-skip:focus-visible{outline:3px solid var(--lp-fill);outline-offset:1px;border-radius:8px}
.pr-area{position:relative;display:flex;flex-direction:column;gap:14px;flex:1}
.pr-f{position:absolute;left:0;top:0;z-index:6;width:44px;height:44px;pointer-events:none;opacity:0;transition:transform .85s cubic-bezier(.45,.05,.3,1),opacity .25s;filter:drop-shadow(0 5px 8px rgba(0,0,0,.3))}
.pr-f svg{display:block;width:44px;height:44px;transition:transform .16s;transform-origin:40% 10%}
.pr-f.tap svg{transform:scale(.8)}
.pr-glow{position:relative;z-index:2;animation:prGlow 1.3s ease-in-out infinite!important}
.pr-abs.pr-glow{position:absolute}
@keyframes prGlow{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--lp-good) 65%,transparent)}50%{box-shadow:0 0 0 11px color-mix(in srgb,var(--lp-good) 8%,transparent)}}
.pr-row{display:flex;gap:9px;justify-content:center;padding:18px;border-radius:26px;background:#F7EEF3;align-self:center;box-shadow:0 8px 24px rgba(0,0,0,.08)}
.pr-row.w{background:linear-gradient(160deg,#EEE8F4,#E2DAEC);touch-action:none;gap:6px}
.pr-sky{position:relative;height:330px;border-radius:18px;overflow:hidden}
.pr-sky .lp-t{transition:transform 4.6s linear}
.pr-end{display:flex;flex-direction:column;gap:12px}
.pr-in{display:flex;flex-direction:column;gap:12px}
.pr-in h5{margin:0;font-family:var(--ff-d,Georgia,serif);font-size:20px;font-weight:600;line-height:1.3;color:var(--lp-text)}
.pr-in p{margin:0;font-size:15px;line-height:1.6;color:var(--lp-text)}
.pr-eg{display:flex;flex-direction:column;gap:8px}
.pr-eg div{display:flex;gap:11px;align-items:flex-start;background:var(--lp-card);border-radius:14px;padding:11px 13px;font-size:14px;line-height:1.5;color:var(--lp-text);box-shadow:0 2px 10px rgba(0,0,0,.05)}
.pr-eg i{flex:none;font-style:normal;font-size:20px;line-height:1.1;width:24px;text-align:center}
.pr-eg b{display:block;font-weight:700}
.pr-ex{display:flex;flex-direction:column;gap:12px}
.pr-ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}
.pr-ul li{display:flex;gap:9px;font-size:14px;line-height:1.5;color:var(--lp-text)}
.pr-ul li::before{content:'';flex:none;width:7px;height:7px;border-radius:50%;background:var(--lp-good);margin-top:7px}
@media (prefers-reduced-motion:reduce){.pr-f,.pr-f svg{transition:opacity .2s}.pr-glow{animation:none!important;outline:3px solid var(--lp-good);outline-offset:3px}}
.lm{padding:18px 16px 20px;display:flex;flex-direction:column;gap:14px;min-height:420px;box-sizing:border-box}
.lm-head{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:var(--lp-text2);font-weight:600}
.lm-pill{background:var(--lp-card);padding:6px 12px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.06);font-variant-numeric:tabular-nums;color:var(--lp-text)}
.lm-q{font-size:15px;font-weight:600;line-height:1.5;margin:0}
.lm-card{background:var(--lp-card);border-radius:18px;padding:16px;box-shadow:0 4px 18px rgba(0,0,0,.06)}
.lm-fb{border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.55;background:var(--lp-card)}
.lm-fb b{font-weight:700}
.lm-fb.good{background:color-mix(in srgb,var(--lp-good) 13%,var(--lp-card));color:color-mix(in srgb,var(--lp-good) 62%,var(--lp-text))}
.lm-fb.warn{background:color-mix(in srgb,#E0A030 18%,var(--lp-card));color:color-mix(in srgb,#B07400 40%,var(--lp-text))}
.lm-go{align-self:center;padding:11px 26px;border-radius:999px;border:none;background:var(--lp-fill);color:var(--lp-on);font-weight:700;font-size:14px;font-family:inherit;cursor:pointer;
  transition:transform .25s cubic-bezier(.34,1.56,.64,1)}
.lm-go:active{transform:scale(.94)}
.lm-go.ghost{background:var(--lp-card);color:var(--lp-text);border:1.5px solid var(--lp-border)}
.lm-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.lm :focus-visible{outline:3px solid var(--lp-fill);outline-offset:2px}
@keyframes lmShake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@keyframes lmIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.lm-in{animation:lmIn .3s ease-out}
/* word hunt */
.lm-sent{display:flex;flex-wrap:wrap;gap:6px 4px;justify-content:center;padding:22px 10px;font-family:var(--ff-d,Georgia,serif)}
.lm-w{font-weight:500;font-size:21px;font-family:inherit;color:var(--lp-text);background:transparent;border:2px solid transparent;border-radius:10px;padding:3px 6px;cursor:pointer;
  transition:background .2s,color .2s,transform .2s}
.lm-w:hover{background:color-mix(in srgb,var(--lp-fill) 8%,transparent)}
.lm-w.found{background:var(--lp-good);color:#fff;transform:scale(1.06)}
.lm-w.no{animation:lmShake .35s;border-color:color-mix(in srgb,var(--lp-red) 60%,transparent)}
.lm-w.hint{border-color:color-mix(in srgb,#E0A030 70%,transparent);border-style:dashed}
/* evidence court */
.lm-who{display:flex;gap:12px;align-items:flex-start}
.lm-av{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;background:var(--c,#6C9BD2)}
.lm-thought{background:color-mix(in srgb,#F7C38A 38%,var(--lp-card));border-radius:4px 16px 16px 16px;padding:10px 14px;font-size:15px;line-height:1.45}
.lm-thought small{display:block;font-size:12px;color:var(--lp-text);font-weight:700;margin-bottom:2px;letter-spacing:.02em}
.lm-ev{font-size:16px;line-height:1.5;text-align:center;padding:18px 16px;min-height:56px;display:flex;align-items:center;justify-content:center}
.lm-bins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.lm-bin{border-radius:14px;border:1.5px solid var(--lp-border);background:var(--lp-card);padding:10px 4px 12px;font-weight:700;font-size:13px;font-family:inherit;color:var(--lp-text);cursor:pointer;line-height:1.3;
  display:flex;flex-direction:column;align-items:center;gap:4px;transition:transform .25s cubic-bezier(.34,1.56,.64,1)}
.lm-bin .ic{font-size:24px;line-height:1}
.lm-bin:active{transform:scale(.94)}
.lm-bin[disabled]{cursor:default}
.lm-bin.pick{border-color:var(--lp-good);background:color-mix(in srgb,var(--lp-good) 12%,var(--lp-card))}
.lm-scale{display:block;width:100%;max-width:300px;margin:0 auto}
.lm-scale .beam{transition:transform .6s cubic-bezier(.34,1.4,.64,1);transform-origin:150px 22px}
.lm-scale text{font:700 12px var(--ff-b,system-ui);fill:var(--lp-text)}
.lm-opt{text-align:left;width:100%;border-radius:14px;border:1.5px solid var(--lp-border);background:var(--lp-card);padding:12px 14px;font-weight:500;font-size:15px;font-family:inherit;color:var(--lp-text);cursor:pointer;line-height:1.45}
.lm-opt.good{border-color:var(--lp-good);background:color-mix(in srgb,var(--lp-good) 13%,var(--lp-card))}
.lm-opt.warn{border-color:#E0A030;background:color-mix(in srgb,#E0A030 14%,var(--lp-card))}
/* reframe builder */
.lm-slots{display:flex;flex-direction:column;gap:8px}
.lm-slot{border:2px dashed var(--lp-border);border-radius:14px;padding:8px 12px;font-size:15px;line-height:1.4;min-height:22px;background:var(--lp-card);transition:background .3s,border-color .3s}
.lm-slot small{display:block;font-size:11.5px;font-weight:700;color:var(--lp-text2);letter-spacing:.02em}
.lm-slot.f{border-style:solid;border-color:var(--lp-good);background:color-mix(in srgb,var(--lp-good) 11%,var(--lp-card))}
.lm-slot.now{border-color:var(--lp-fill)}
.lm-words{display:flex;flex-wrap:wrap;gap:6px 4px;justify-content:center;padding:6px 0;font-family:var(--ff-d,Georgia,serif)}
@media (prefers-reduced-motion: reduce){.lm-in,.lm-w.no{animation:none}.lm-w,.lm-go,.lm-bin,.lm-slot,.lm-scale .beam{transition:none}}
`;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function mk(tag, cls, html){ const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function store(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch (e) { return null; } }
// The end-of-round card, shared by all three games.
// LENA claps on the end card. The cat is drawn by the app, so this adds no image files.
function lenaClap(card){
  if (typeof window.bulanSVG !== 'function' || !card) return;
  const d = mk('div', 'lp-cat'); d.innerHTML = window.bulanSVG(); card.prepend(d);
  const c = d.querySelector('.blcat'); if (!c) return;
  let still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  c.dataset.m = still ? 'happy' : 'clap'; if (still) return;
  c.classList.add('clapx'); setTimeout(() => { c.classList.remove('clapx'); c.dataset.m = 'happy'; }, 2500);
}
function endCard(stage, title, big, lines, again){
  const over = mk('div', 'lp-over');
  over.innerHTML = '<div class="lp-card" role="dialog" aria-label="' + esc(title) + '"><h3>' + esc(title) + '</h3><div class="lp-big">' + esc(big) + '</div>' +
    lines.map(l => '<p>' + esc(l) + '</p>').join('') + '<button type="button" class="lp-tab">Play again</button></div>';
  over.querySelector('button').onclick = () => { over.remove(); again(); };
  if (parseInt(big, 10) > 0) lenaClap(over.querySelector('.lp-card'));
  stage.appendChild(over);
  setTimeout(() => over.querySelector('button').focus(), 60);
}

/* ════ WORD HUNT ═══════════════════════════════════════════════════
   Tap the words that give the trap away. [square brackets] mark them.
   After three misses on one sentence, the trap words get a dashed
   outline as a hint. */
const HUNT = [
  ['I [always] get picked last. [Nobody] wants me on the team.', 'Overgeneralising', 'Try: "I got picked last today."'],
  ['I [never] do anything right.', 'Overgeneralising', 'Try: "This went wrong. Other things go right."'],
  ['I [can\'t] do [anything] right today.', 'Overgeneralising', 'Try: "A few things went wrong today."'],
  ['[Nobody] [ever] listens to me.', 'Overgeneralising', 'Try: "My friend didn\'t listen this time."'],
  ['[Everyone] in class thinks I\'m weird.', 'Mind reading', 'Try: "I don\'t know what they think."'],
  ['She didn\'t text back. She [definitely] hates me.', 'Mind reading', 'Try: "She might be busy."'],
  ['They [all] think I\'m annoying.', 'Mind reading', 'Try: "One person seemed annoyed once."'],
  ['I [should] be better at this by now.', 'Should statements', 'Try: "I\'m still learning this."'],
  ['I [shouldn\'t] feel nervous.', 'Should statements', 'Try: "Feeling nervous before a test is normal."'],
  ['I [have to] be happy [all] the time.', 'Should statements', 'Try: "Everyone has sad days, me too."'],
  ['I [must] get full marks or I\'m [worthless].', 'All-or-nothing thinking', 'Try: "Full marks would be great. Less is still okay."'],
  ['If I\'m not the best, I\'m a [total] [failure].', 'All-or-nothing thinking', 'Try: "I don\'t need to be the best to do well."'],
  ['This test is a [disaster]. My future is [ruined].', 'Catastrophising', 'Try: "This test went badly. It\'s one test."'],
  ['One bad mark and [everything] is [ruined].', 'Catastrophising', 'Try: "One bad mark is one bad mark."'],
  ['I\'m such an [idiot] for forgetting.', 'Labelling', 'Try: "I forgot. Everyone forgets sometimes."'],
  ['I\'m [hopeless] at Maths.', 'Labelling', 'Try: "Maths is hard for me right now."'],
  ['I\'m [just] not a maths person.', 'Labelling', 'Try: "I haven\'t got the hang of this topic yet."'],
  ['I\'ll [definitely] fail tomorrow.', 'Fortune telling', 'Try: "I\'m worried about tomorrow. I can prepare."'],
  ['I\'ll [never] make friends here.', 'Fortune telling', 'Try: "Making friends at a new school takes time."'],
  ['I\'m anxious, so it\'s [obviously] going to go wrong.', 'Emotional reasoning', 'Try: "Feeling anxious doesn\'t decide how it goes."'],
  ['It\'s [all] my fault the group did badly.', 'Personalising', 'Try: "I was one part of the group."'],
  ['[Nothing] good [ever] happens to me.', 'Mental filter', 'Try: "Today was hard. Some good things still happened this week."'],
  ['That A was [only] luck.', 'Discounting the positive', 'Try: "I worked for that A."'],
  ['[Everyone] else has their life sorted.', 'Comparing', 'Try: "Other people struggle too. I just don\'t see it."']
];
// The same sentences in Malay (v75). The trap words sit in different
// places, so these are written out instead of swapped word by word.
const HUNT_MS = [
  ['Saya [selalu] dipilih paling akhir. [Tiada siapa] nak saya dalam pasukan.', 'Terlalu menyamaratakan', 'Cuba: "Hari ini saya dipilih paling akhir."'],
  ['Saya [tak pernah] buat apa-apa dengan betul.', 'Terlalu menyamaratakan', 'Cuba: "Yang ini tak jadi. Ada perkara lain yang jadi."'],
  ['[Semua] yang saya buat hari ini [langsung] tak jadi.', 'Terlalu menyamaratakan', 'Cuba: "Ada beberapa perkara yang tak jadi hari ini."'],
  ['[Tiada siapa] [pernah] dengar cakap saya.', 'Terlalu menyamaratakan', 'Cuba: "Kawan saya tak dengar kali ini."'],
  ['[Semua orang] dalam kelas rasa saya pelik.', 'Membaca fikiran orang', 'Cuba: "Saya tak tahu apa yang mereka fikir."'],
  ['Dia tak balas mesej. Dia [pasti] benci saya.', 'Membaca fikiran orang', 'Cuba: "Mungkin dia sibuk."'],
  ['Mereka [semua] rasa saya menjengkelkan.', 'Membaca fikiran orang', 'Cuba: "Cuma seorang yang pernah nampak terganggu."'],
  ['Saya [patut] dah lebih pandai sekarang.', 'Kenyataan "patut"', 'Cuba: "Saya masih belajar."'],
  ['Saya [tak patut] rasa gementar.', 'Kenyataan "patut"', 'Cuba: "Rasa gementar sebelum ujian itu biasa."'],
  ['Saya [mesti] gembira [sepanjang masa].', 'Kenyataan "patut"', 'Cuba: "Semua orang ada hari sedih, saya pun sama."'],
  ['Saya [mesti] dapat markah penuh atau saya [tak bernilai].', 'Fikiran semua atau tiada', 'Cuba: "Markah penuh memang bagus. Kurang pun tak apa."'],
  ['Kalau saya bukan yang terbaik, saya [gagal] [sepenuhnya].', 'Fikiran semua atau tiada', 'Cuba: "Saya tak perlu jadi yang terbaik untuk buat dengan baik."'],
  ['Ujian ini satu [bencana]. Masa depan saya [musnah].', 'Membayangkan yang paling buruk', 'Cuba: "Ujian ini tak elok. Ia cuma satu ujian."'],
  ['Satu markah teruk dan [semuanya] [musnah].', 'Membayangkan yang paling buruk', 'Cuba: "Satu markah teruk ialah satu markah teruk."'],
  ['Saya memang [bodoh] sebab terlupa.', 'Melabel diri', 'Cuba: "Saya terlupa. Semua orang pernah terlupa."'],
  ['Saya [tiada harapan] dalam Matematik.', 'Melabel diri', 'Cuba: "Matematik susah untuk saya sekarang."'],
  ['Saya [memang] bukan orang matematik.', 'Melabel diri', 'Cuba: "Saya belum faham topik ini lagi."'],
  ['Esok saya [pasti] gagal.', 'Meramal masa depan', 'Cuba: "Saya risau tentang esok. Saya boleh bersedia."'],
  ['Saya [takkan] dapat kawan di sini.', 'Meramal masa depan', 'Cuba: "Buat kawan di sekolah baru ambil masa."'],
  ['Saya cemas, jadi ia [mesti] akan jadi teruk.', 'Menganggap perasaan sebagai bukti', 'Cuba: "Rasa cemas tak menentukan apa yang akan berlaku."'],
  ['[Semuanya] salah saya bila kumpulan dapat markah teruk.', 'Menyalahkan diri sendiri', 'Cuba: "Saya cuma sebahagian daripada kumpulan."'],
  ['[Tak pernah] ada [apa-apa] yang baik berlaku pada saya.', 'Nampak yang negatif sahaja', 'Cuba: "Hari ini susah. Masih ada perkara baik minggu ini."'],
  ['A itu [cuma] nasib.', 'Menolak perkara positif', 'Cuba: "Saya berusaha untuk A itu."'],
  ['[Semua orang] lain hidupnya teratur.', 'Membandingkan diri', 'Cuba: "Orang lain pun bergelut. Saya cuma tak nampak."']
];
const isMs = () => window.LENA_LANG === 'ms';
function parseHunt(s){
  const out = [], re = /\[([^\]]+)\]([^\s\[]*)|(\S+)/g; let m;
  while ((m = re.exec(s))) out.push(m[3] != null ? { t: m[3], k: false } : { t: m[1] + m[2], k: true });
  return out;
}
function wordHunt(stage, ui, level){
  stage.classList.add('lm-stage');
  const timed = level === 'timed', ROUND = 8, TIME = 60;
  const box = mk('div', 'lm'); stage.appendChild(box);
  let deck = [], idx = 0, done = 0, clean = 0, misses = 0, left = TIME, timer = 0, alive = true, busy = false;
  const best = () => +store('lena_hunt_best') || 0;
  function draw(){ if (!deck.length) deck = shuffle(isMs() ? HUNT_MS : HUNT); return deck.pop(); }
  function head(){
    return '<div class="lm-head"><span class="lm-pill">' + (timed ? '⏱ <span class="lm-t">' + fmt(left) + '</span>' : 'Sentence ' + Math.min(idx + 1, ROUND) + ' of ' + ROUND) +
      '</span><span class="lm-pill">Found <b class="lm-score">' + done + '</b></span></div>';
  }
  const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function show(){
    if (!alive || (timed && left <= 0)) return;
    const [text, trap, tip] = draw(), toks = parseHunt(text);
    let need = toks.filter(t => t.k).length; misses = 0; busy = false;
    box.innerHTML = head() + '<p class="lm-q">Tap the words that give the thinking trap away.</p>';
    const card = mk('div', 'lm-card lm-in'); const sent = mk('div', 'lm-sent');
    sent.setAttribute('role', 'group'); sent.setAttribute('aria-label', 'Sentence: ' + toks.map(t => t.t).join(' '));
    const fb = mk('div', 'lm-fb'); fb.hidden = true;
    toks.forEach(t => {
      const b = mk('button', 'lm-w'); b.type = 'button'; b.textContent = t.t;
      b.onclick = () => {
        if (busy || b.classList.contains('found')) return; audio();
        if (t.k) {
          b.classList.add('found'); b.setAttribute('aria-pressed', 'true'); SND.half(); buzz(6);
          if (--need === 0) solved();
        } else {
          misses++; SND.nope(); buzz(20);
          b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
          let note = 'Not that one.';
          if (misses >= 3) { sent.querySelectorAll('.lm-w').forEach((x, i) => { if (toks[i].k && !x.classList.contains('found')) x.classList.add('hint'); }); note = 'Hint: look for words like always, never, everyone or should. They have a dashed outline now.'; }
          fb.className = 'lm-fb warn'; fb.hidden = false; fb.textContent = note; ui.say(note);
        }
      };
      sent.appendChild(b);
    });
    card.appendChild(sent); box.appendChild(card); box.appendChild(fb);
    function solved(){
      busy = true; done++; if (!misses) clean++;
      SND.right(); box.querySelector('.lm-score').textContent = done;
      fb.className = 'lm-fb good lm-in'; fb.hidden = false;
      fb.innerHTML = '<b>' + esc(trap) + '.</b> ' + esc(tip);
      ui.say(trap + '. ' + tip);
      if (timed) { setTimeout(show, 1300); return; }
      idx++;
      const next = mk('button', 'lm-go', idx >= ROUND ? 'See results' : 'Next'); next.type = 'button';
      next.onclick = () => idx >= ROUND ? finish() : show();
      box.appendChild(next); next.focus();
    }
    const first = sent.querySelector('.lm-w'); if (first && idx > 0) first.focus();
  }
  function finish(){
    if (timed) {
      clearInterval(timer); busy = true;
      const nb = done > best(); if (nb) store('lena_hunt_best', done);
      SND.over();
      endCard(stage, 'Time’s up', done, [done === 1 ? 'sentence cleared' : 'sentences cleared', nb && done > 0 ? 'A new best!' : 'Your best: ' + best()], start);
      ui.say('Time is up. You cleared ' + done + '.');
    } else {
      SND.over();
      endCard(stage, 'Round done', clean + ' / ' + ROUND, ['found with no misses', 'Spotting the giveaway word is the first step to catching a trap in your own head.'], start);
      ui.say('Round done. ' + clean + ' of ' + ROUND + ' with no misses.');
    }
  }
  function start(){
    idx = 0; done = 0; clean = 0; left = TIME; clearInterval(timer);
    if (timed) timer = setInterval(() => {
      if (document.hidden || !alive) return;
      left--; const t = box.querySelector('.lm-t'); if (t) t.textContent = fmt(left);
      if (left <= 0) finish();
    }, 1000);
    show();
  }
  ui.say(timed ? 'Clear as many sentences as you can in one minute.' : 'Tap the words that give each thinking trap away.');
  start();
  return () => { alive = false; clearInterval(timer); };
}

/* ════ EVIDENCE COURT ══════════════════════════════════════════════
   For each card the question is the same plain one: "Does this back up
   their thought?" Three answers: backs it up, goes against it, or just a
   feeling. A scale tips as the cards are sorted. Then two short verdicts:
   the original thought, or a fairer one in the character's own words.
   A wrong answer gets a nudge first, then the answer and why. Nobody
   gets stuck.
   kinds: f = backs it up, a = goes against it, n = just a feeling */
const COURT = [
  { who: 'Hana', c: '#E28FA8', th: 'Everyone in class thinks I\'m boring.', fair: 'Some people enjoy being with me.', ev: [
    ['Two classmates checked their phones while she was talking.', 'f', 'A little. People check their phones for lots of reasons.'],
    ['Siti sat with her at lunch today.', 'a', 'Someone chose to spend time with her.'],
    ['She was asked to join a group project.', 'a', 'People wanted her in their group.'],
    ['She feels boring today.', 'n', 'A real feeling, but feelings aren\'t proof.']] },
  { who: 'Arjun', c: '#6C9BD2', th: 'I\'m going to fail SPM.', fair: 'One test was hard, but my marks are improving.', ev: [
    ['He got a D in his last Chemistry test.', 'f', 'One result that fits the worry.'],
    ['His Chemistry marks went up over the past year.', 'a', 'The trend is going the right way.'],
    ['His teacher said he understands the basics.', 'a', 'Someone who knows his work thinks he can do it.'],
    ['He has a bad feeling about the exam.', 'n', 'A worry, not a fact about how the exam will go.']] },
  { who: 'Mei Ling', c: '#9B85D6', th: 'My best friend is angry with me.', fair: 'She might just be busy. I can ask her.', ev: [
    ['Her friend replied with just "ok".', 'f', 'A little. Short replies can mean lots of things.'],
    ['Her friend mentioned a family event this week.', 'a', 'There\'s another reason she might be quiet.'],
    ['They made plans for Saturday two days ago.', 'a', 'Things were fine very recently.'],
    ['Mei Ling feels like the "ok" sounded cold.', 'n', 'A guess about tone. Texts are hard to read.']] },
  { who: 'Danial', c: '#4FAE8B', th: 'I\'m useless at football.', fair: 'I missed one penalty. I\'m still good enough for the team.', ev: [
    ['He missed a penalty in the last match.', 'f', 'One moment that fits the thought.'],
    ['He scored twice in training this week.', 'a', 'Recent proof he can play.'],
    ['The coach picked him for the team.', 'a', 'The coach thinks he\'s good enough.'],
    ['He feels embarrassed about the penalty.', 'n', 'Embarrassment makes sense, but it isn\'t proof.']] },
  { who: 'Wei Jie', c: '#E3A04F', th: 'Nobody wants me in their group.', fair: 'I wasn\'t picked first, but someone did ask me.', ev: [
    ['He wasn\'t picked first for the group project.', 'f', 'A little.'],
    ['Aiman asked him to join his group.', 'a', 'Someone did want him.'],
    ['Most groups were made by people sitting together.', 'a', 'Where people sat decided a lot of it.'],
    ['He feels left out.', 'n', 'That feeling matters, but it isn\'t proof.']] },
  { who: 'Kavitha', c: '#D27C6C', th: 'My presentation was a disaster.', fair: 'I forgot one line, and the rest went okay.', ev: [
    ['She forgot one line in the middle.', 'f', 'A real slip.'],
    ['She finished the whole presentation.', 'a', 'She got through all of it.'],
    ['Two friends said her slides were clear.', 'a', 'Other people saw it differently.'],
    ['Her face felt hot the whole time.', 'n', 'A body feeling, not how the talk actually went.']] },
  { who: 'Siti', c: '#5DA9C9', th: 'My parents think I\'m a disappointment.', fair: 'Mum seemed worried about one report. My parents still show they care.', ev: [
    ['Her mum sighed when she saw the report card.', 'f', 'A little. A sigh could also mean worry or tiredness.'],
    ['Her dad helped her with homework last night.', 'a', 'He\'s putting time into her.'],
    ['Her parents came to her school event.', 'a', 'They showed up for her.'],
    ['Siti feels she let them down.', 'n', 'A heavy feeling, but not proof of what they think.']] },
  { who: 'Aiman', c: '#8AA65A', th: 'I\'m bad at making friends.', fair: 'It\'s early at a new school. I\'ve made friends before.', ev: [
    ['He eats lunch alone some days at his new school.', 'f', 'A little.'],
    ['A classmate borrowed his notes and they chatted.', 'a', 'A friendship can start like that.'],
    ['He had good friends at his old school.', 'a', 'He has made friends before.'],
    ['He feels lonely at lunch.', 'n', 'Loneliness is worth caring about, but it isn\'t proof.']] }
];
const BINS = [['f', '👍', 'Backs it up'], ['a', '👎', 'Goes against it'], ['n', '💭', 'Just a feeling']];
function scaleSvg(f, a){
  const tilt = Math.max(-12, Math.min(12, (a - f) * 6));
  return '<svg class="lm-scale" viewBox="0 0 300 76" role="img" aria-label="' + (isMs() ? 'Penimbang: ' + f + ' menyokong, ' + a + ' menentang' : 'Scale: ' + f + ' backs it up, ' + a + ' goes against it') + '">' +
    '<line x1="150" y1="22" x2="150" y2="68" stroke="var(--lp-text2)" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="122" y1="70" x2="178" y2="70" stroke="var(--lp-text2)" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="beam" style="transform:rotate(' + tilt + 'deg)"><line x1="48" y1="22" x2="252" y2="22" stroke="var(--lp-text2)" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="14" y="27" width="88" height="28" rx="10" fill="color-mix(in srgb,#E0A030 30%,var(--lp-card))"/><text x="58" y="45" text-anchor="middle">👍 ' + f + '</text>' +
    '<rect x="198" y="27" width="88" height="28" rx="10" fill="color-mix(in srgb,var(--lp-good) 22%,var(--lp-card))"/><text x="242" y="45" text-anchor="middle">👎 ' + a + '</text></g></svg>';
}
function court(stage, ui){
  stage.classList.add('lm-stage');
  const box = mk('div', 'lm'); stage.appendChild(box);
  let right = 0, total = 0;
  function header(k, f, a){
    const c = COURT[k];
    return '<div class="lm-head"><span class="lm-pill">Case ' + (k + 1) + ' of ' + COURT.length + '</span><span class="lm-pill">First try <b class="lm-score">' + right + '</b></span></div>' +
      '<div class="lm-who"><div class="lm-av" style="--c:' + c.c + '" aria-hidden="true">' + esc(c.who[0]) + '</div><div class="lm-thought"><small>' + esc(c.who) + ' thinks</small>"' + esc(c.th) + '"</div></div>' +
      scaleSvg(f, a);
  }
  function open(k){
    const c = COURT[k], cards = shuffle(c.ev), tally = { f: 0, a: 0, n: 0 };
    let i = 0;
    function card(){
      const [text, ans, why] = cards[i]; let tries = 0;
      box.innerHTML = header(k, tally.f, tally.a);
      const ev = mk('div', 'lm-card lm-ev lm-in'); ev.textContent = text; box.appendChild(ev);
      box.appendChild(mk('p', 'lm-q', 'Does this back up ' + esc(c.who) + '’s thought?'));
      const bins = mk('div', 'lm-bins'); bins.setAttribute('role', 'group'); bins.setAttribute('aria-label', 'Your answer');
      const fb = mk('div', 'lm-fb'); fb.hidden = true;
      BINS.forEach(([k2, ic, name]) => {
        const b = mk('button', 'lm-bin', '<span class="ic" aria-hidden="true">' + ic + '</span>' + name); b.type = 'button';
        b.onclick = () => {
          audio();
          if (k2 === ans) return settle(b, true);
          tries++; SND.nope();
          if (tries < 2) {
            // a nudge, not the answer
            const nudge = ans === 'n' ? 'Not quite. Is this something that happened, or something ' + c.who + ' feels?' :
              k2 === 'n' ? 'Not quite. This one really happened. Does it make the thought more true, or less?' :
              'Not quite. Does this make the thought more true, or less true?';
            fb.className = 'lm-fb warn lm-in'; fb.hidden = false; fb.textContent = nudge; ui.say(nudge);
          } else settle(bins.querySelector('[data-k="' + ans + '"]'), false);
        };
        b.dataset.k = k2; bins.appendChild(b);
      });
      box.append(bins, fb);
      function settle(b, first){
        if (first && tries === 0) right++;
        total++; tally[ans]++;
        if (first) SND.right();
        bins.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('pick');
        const nm = BINS.find(x => x[0] === ans)[2];
        const msg = first ? 'Yes. ' + why : 'It’s “' + nm + '”. ' + why;
        fb.className = 'lm-fb lm-in ' + (first ? 'good' : 'warn'); fb.hidden = false; fb.textContent = msg; ui.say(msg);
        box.querySelector('.lm-score').textContent = right;
        box.querySelector('.lm-scale').outerHTML = scaleSvg(tally.f, tally.a);
        i++;
        const go = mk('button', 'lm-go', i < cards.length ? 'Next card' : 'See the verdict'); go.type = 'button';
        go.onclick = () => i < cards.length ? card() : verdict();
        box.appendChild(go); go.focus();
      }
      bins.querySelector('button').focus();
      ui.say(text + ' Does this back up ' + c.who + '’s thought?');
    }
    function verdict(){
      box.innerHTML = header(k, tally.f, tally.a);
      const lean = tally.a > tally.f ? 'The scale tips against ' + c.who + '’s thought.' : tally.a === tally.f ? 'The scale is about even.' : 'The scale tips towards the thought, but not all the way.';
      box.appendChild(mk('p', 'lm-q', esc(lean) + ' Which is fairer?'));
      const fb = mk('div', 'lm-fb'); fb.hidden = true;
      shuffle([[c.th, false], [c.fair, true]]).forEach(([t, good]) => {
        const b = mk('button', 'lm-opt'); b.type = 'button'; b.textContent = '“' + t + '”';
        b.onclick = () => {
          audio();
          if (!good) {
            SND.nope(); b.classList.add('warn'); b.disabled = true;
            const m = 'That’s the original thought. Most of the facts go against it. Try the other one.';
            fb.className = 'lm-fb warn lm-in'; fb.hidden = false; fb.textContent = m; ui.say(m); return;
          }
          SND.right(); buzz(10); b.classList.add('good');
          box.querySelectorAll('.lm-opt').forEach(x => x.disabled = true);
          const m = 'Case closed. That fits the evidence.' + (tally.n ? ' The feeling was set aside.' : '');
          fb.className = 'lm-fb good lm-in'; fb.hidden = false; fb.innerHTML = '<b>Case closed.</b> That fits the evidence.' + (tally.n ? ' The feeling was set aside.' : ''); ui.say(m);
          store('lena_court_case', (k + 1) % COURT.length);
          const go = mk('button', 'lm-go', k + 1 < COURT.length ? 'Next case' : 'See results'); go.type = 'button';
          go.onclick = () => k + 1 < COURT.length ? open(k + 1) : endCard(stage, 'All cases closed', right + ' / ' + total, ['cards sorted on the first try', 'Checking the facts, not just the feeling, is the core skill in CBT.'], () => { right = 0; total = 0; store('lena_court_case', 0); open(0); });
          box.appendChild(go); go.focus();
        };
        box.appendChild(b);
      });
      box.appendChild(fb);
      box.querySelector('.lm-opt').focus();
      ui.say(lean + ' Which is fairer?');
    }
    card();
  }
  ui.say('Sort the facts, then pick the fairer thought.');
  open((+store('lena_court_case') || 0) % COURT.length);
  return () => {};
}

/* ════ REFRAME BUILDER ═════════════════════════════════════════════
   Three small steps instead of free building:
     1. tap the word that makes it a trap
     2. pick what's actually true (2 choices)
     3. pick something you can do (2 choices)
   The balanced thought fills two labelled slots as you go.
   trap: word numbers that count as the trap (any one is right).
   true / step: [good, why], [not helpful, why] */
const REFRAME = [
  { t: 'I always fail Maths.', trap: [1], why: '"Always" turns one bad test into every test.',
    tru: [['I failed this test.', 'Exact. It\'s about one test, not your whole life.'], ['I fail at everything.', 'That makes it even bigger. Try the exact one.']],
    step: [['I can ask for help with one topic.', 'Small and doable.'], ['I should just give up.', 'That won\'t help. Pick a step you could really do.']] },
  { t: 'Everyone thinks I\'m weird.', trap: [0], why: '"Everyone" is a guess about a lot of people.',
    tru: [['I don\'t know what everyone thinks.', 'True. You can\'t read minds.'], ['Everyone definitely thinks it.', 'That\'s still a guess. Try the other one.']],
    step: [['I can talk to someone I get on with.', 'A good step towards people who like you.'], ['I\'ll stay quiet forever.', 'That keeps you stuck. Pick the other one.']] },
  { t: 'I\'m a total failure.', trap: [2, 3], why: '"Total failure" labels your whole self from one result.',
    tru: [['I didn\'t do well this time.', 'Exact. It describes what happened, not who you are.'], ['I fail at everything I try.', 'That makes it bigger. Try the exact one.']],
    step: [['I can work out what to try differently.', 'A step you can actually take.'], ['I\'ll stop trying.', 'That won\'t help. Pick the other one.']] },
  { t: 'This presentation will be a disaster.', trap: [2, 5], why: '"Will be a disaster" predicts the worst before it happens.',
    tru: [['I\'m nervous about the presentation.', 'True, and nerves are normal.'], ['It\'s going to go horribly.', 'Still predicting the worst. Try the other one.']],
    step: [['I can practise it once more tonight.', 'A small step that really helps.'], ['I\'ll skip school that day.', 'Avoiding it makes the fear bigger next time.']] },
  { t: 'No reply. She must hate me.', trap: [3, 4], why: '"Must hate me" guesses her feelings from one quiet chat.',
    tru: [['She hasn\'t replied yet.', 'Just the facts.'], ['She\'s ignoring me on purpose.', 'Still a guess. Try the other one.']],
    step: [['I can wait, or ask if she\'s okay.', 'Kind and simple.'], ['I\'ll stop talking to her.', 'That could hurt a friendship over a guess.']] },
  { t: 'I should never make mistakes.', trap: [1, 2], why: '"Should never" is a rule no one can keep.',
    tru: [['Everyone makes mistakes, me too.', 'True for every person alive.'], ['Mistakes mean I\'m bad.', 'That\'s the trap again. Try the other one.']],
    step: [['I can learn from this one.', 'That turns a mistake into something useful.'], ['I\'ll hide my mistakes.', 'Hiding them makes them heavier.']] },
  { t: 'If it\'s not perfect, it\'s worthless.', trap: [3, 5], why: '"Worthless" says anything less than perfect counts for nothing.',
    tru: [['It isn\'t perfect, but it\'s still good work.', 'Fair. Good work counts.'], ['It\'s rubbish.', 'That\'s all-or-nothing again.']],
    step: [['I can hand it in and ask for feedback.', 'Done, and you\'ll learn from it.'], ['I\'ll redo it all night.', 'You need rest more than another redo.']] },
  { t: 'Their bad mood is my fault.', trap: [4, 5], why: '"My fault" takes all the blame for someone else\'s mood.',
    tru: [['Their mood could have lots of causes.', 'True. Lots of things affect a mood.'], ['I always ruin things.', 'That\'s even bigger. Try the other one.']],
    step: [['I can ask if they\'re okay.', 'Kind, and you\'ll find out more.'], ['I\'ll keep apologising.', 'You don\'t need to apologise for their mood.']] },
  { t: 'That A doesn\'t count. It was easy.', trap: [2, 3, 6], why: '"Doesn\'t count" throws away something you earned.',
    tru: [['I got an A because I worked for it.', 'Yes. Give yourself the credit.'], ['It was just luck.', 'That throws your effort away again.']],
    step: [['I can let myself feel proud.', 'You earned it.'], ['I\'ll pretend it didn\'t happen.', 'Your wins deserve to be noticed.']] },
  { t: 'She\'s smarter, so I\'m dumb.', trap: [2, 4], why: '"So I\'m dumb" turns one comparison into a label.',
    tru: [['She\'s good at this. I\'m good at other things.', 'Both can be true.'], ['I\'m the worst in class.', 'That\'s another comparison. Try the other one.']],
    step: [['I can ask her how she studies.', 'Learning from someone, not competing.'], ['I\'ll stop trying in this subject.', 'That won\'t help. Pick the other one.']] }
];
// The same thoughts in Malay (v75). trap counts the Malay words.
const REFRAME_MS = [
  { t: 'Saya selalu gagal Matematik.', trap: [1], why: '"Selalu" menukar satu ujian yang teruk jadi semua ujian.',
    tru: [['Saya gagal ujian ini.', 'Tepat. Ia tentang satu ujian, bukan seluruh hidup awak.'], ['Saya gagal dalam semua benda.', 'Itu jadikan ia lebih besar. Cuba yang tepat.']],
    step: [['Saya boleh minta bantuan untuk satu topik.', 'Kecil dan boleh dibuat.'], ['Saya patut berputus asa sahaja.', 'Itu takkan membantu. Pilih langkah yang awak betul-betul boleh buat.']] },
  { t: 'Semua orang rasa saya pelik.', trap: [0, 1], why: '"Semua orang" ialah tekaan tentang ramai orang.',
    tru: [['Saya tak tahu apa yang semua orang fikir.', 'Betul. Awak tak boleh baca fikiran orang.'], ['Semua orang memang rasa begitu.', 'Itu masih tekaan. Cuba yang satu lagi.']],
    step: [['Saya boleh berbual dengan orang yang saya selesa.', 'Langkah yang baik ke arah orang yang suka awak.'], ['Saya akan diam selama-lamanya.', 'Itu buat awak terus tersekat. Pilih yang satu lagi.']] },
  { t: 'Saya gagal sepenuhnya.', trap: [1, 2], why: '"Gagal sepenuhnya" melabel seluruh diri awak daripada satu keputusan.',
    tru: [['Kali ini saya tak buat dengan baik.', 'Tepat. Ia menerangkan apa yang berlaku, bukan siapa awak.'], ['Saya gagal dalam semua yang saya cuba.', 'Itu jadikan ia lebih besar. Cuba yang tepat.']],
    step: [['Saya boleh fikirkan cara lain untuk dicuba.', 'Langkah yang awak memang boleh ambil.'], ['Saya akan berhenti mencuba.', 'Itu takkan membantu. Pilih yang satu lagi.']] },
  { t: 'Pembentangan ini akan jadi bencana.', trap: [2, 4], why: '"Akan jadi bencana" meramal yang paling buruk sebelum ia berlaku.',
    tru: [['Saya gementar tentang pembentangan itu.', 'Betul, dan rasa gementar itu biasa.'], ['Ia akan jadi teruk sangat.', 'Masih meramal yang paling buruk. Cuba yang satu lagi.']],
    step: [['Saya boleh berlatih sekali lagi malam ini.', 'Langkah kecil yang betul-betul membantu.'], ['Saya akan ponteng sekolah hari itu.', 'Mengelak buat rasa takut lebih besar lain kali.']] },
  { t: 'Dia tak balas. Mesti dia benci saya.', trap: [3, 5], why: '"Mesti dia benci saya" meneka perasaannya daripada satu chat yang senyap.',
    tru: [['Dia belum balas lagi.', 'Fakta sahaja.'], ['Dia sengaja abaikan saya.', 'Masih tekaan. Cuba yang satu lagi.']],
    step: [['Saya boleh tunggu, atau tanya kalau dia okey.', 'Baik dan mudah.'], ['Saya akan berhenti bercakap dengannya.', 'Itu boleh merosakkan persahabatan sebab satu tekaan.']] },
  { t: 'Saya tak patut buat silap langsung.', trap: [1, 2, 5], why: '"Tak patut" dan "langsung" ialah peraturan yang tiada siapa boleh ikut.',
    tru: [['Semua orang buat silap, saya pun sama.', 'Betul untuk semua orang.'], ['Buat silap maksudnya saya teruk.', 'Itu perangkap yang sama lagi. Cuba yang satu lagi.']],
    step: [['Saya boleh belajar daripada yang ini.', 'Itu menukar kesilapan jadi sesuatu yang berguna.'], ['Saya akan sorokkan kesilapan saya.', 'Menyoroknya buat ia lebih berat.']] },
  { t: 'Kalau tak sempurna, ia tak bernilai.', trap: [2, 4, 5], why: '"Tak bernilai" kata apa-apa yang kurang sempurna langsung tak dikira.',
    tru: [['Ia tak sempurna, tapi masih kerja yang baik.', 'Adil. Kerja yang baik tetap dikira.'], ['Ia sampah.', 'Itu fikiran semua atau tiada lagi.']],
    step: [['Saya boleh hantar dan minta maklum balas.', 'Siap, dan awak akan belajar daripadanya.'], ['Saya akan buat semula sepanjang malam.', 'Awak lebih perlukan rehat daripada membuatnya semula.']] },
  { t: 'Mood mereka teruk sebab salah saya.', trap: [4, 5], why: '"Salah saya" mengambil semua kesalahan untuk mood orang lain.',
    tru: [['Mood mereka mungkin ada banyak sebab.', 'Betul. Banyak perkara mempengaruhi mood.'], ['Saya selalu rosakkan keadaan.', 'Itu lebih besar lagi. Cuba yang satu lagi.']],
    step: [['Saya boleh tanya kalau mereka okey.', 'Baik, dan awak akan tahu lebih lanjut.'], ['Saya akan terus minta maaf.', 'Awak tak perlu minta maaf untuk mood mereka.']] },
  { t: 'A itu tak dikira. Soalannya senang.', trap: [2, 3, 5], why: '"Tak dikira" membuang sesuatu yang awak usahakan.',
    tru: [['Saya dapat A sebab saya berusaha.', 'Ya. Beri diri awak pujian.'], ['Itu cuma nasib.', 'Itu membuang usaha awak lagi.']],
    step: [['Saya boleh benarkan diri rasa bangga.', 'Awak memang layak.'], ['Saya akan buat-buat ia tak berlaku.', 'Kejayaan awak patut dihargai.']] },
  { t: 'Dia lebih pandai, jadi saya bodoh.', trap: [2, 5], why: '"Jadi saya bodoh" menukar satu perbandingan jadi satu label.',
    tru: [['Dia pandai dalam ini. Saya pandai dalam perkara lain.', 'Kedua-duanya boleh benar.'], ['Saya paling teruk dalam kelas.', 'Itu satu lagi perbandingan. Cuba yang satu lagi.']],
    step: [['Saya boleh tanya cara dia belajar.', 'Belajar daripada seseorang, bukan bersaing.'], ['Saya akan berhenti mencuba dalam subjek ini.', 'Itu takkan membantu. Pilih yang satu lagi.']] }
];
function reframe(stage, ui){
  stage.classList.add('lm-stage');
  const box = mk('div', 'lm'); stage.appendChild(box);
  let solved = 0, timer = 0;
  function open(k){
    const P = (isMs() ? REFRAME_MS : REFRAME)[k], words = P.t.split(' '), got = { tru: '', step: '' };
    let st = 0;
    function head(){
      const slot = (key, label, now) => '<div class="lm-slot' + (got[key] ? ' f' : now ? ' now' : '') + '"><small>' + label + '</small>' + (got[key] ? esc(got[key]) : '&nbsp;') + '</div>';
      return '<div class="lm-head"><span class="lm-pill">Thought ' + (k + 1) + ' of ' + REFRAME.length + '</span><span class="lm-pill">Rebuilt <b class="lm-score">' + solved + '</b></span></div>' +
        '<div class="lm-who"><div class="lm-av" style="--c:#E3A04F" aria-hidden="true">!</div><div class="lm-thought"><small>Thinking trap</small>"' + esc(P.t) + '"</div></div>' +
        '<div class="lm-slots" aria-label="Your balanced thought">' + slot('tru', 'What’s true', st === 1) + slot('step', 'What I can do', st === 2) + '</div>';
    }
    function step(){
      clearTimeout(timer);
      box.innerHTML = head();
      const fb = mk('div', 'lm-fb'); fb.hidden = true;
      const say = (cls, t) => { fb.className = 'lm-fb lm-in ' + cls; fb.hidden = false; fb.textContent = t; ui.say(t); };
      const next = () => { timer = setTimeout(() => { st++; step(); }, reduced() ? 600 : 1300); };
      if (st === 0) {
        box.appendChild(mk('p', 'lm-q', 'Step 1 of 3 · Tap the word that makes this a trap.'));
        const row = mk('div', 'lm-words'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Words in the thought');
        let miss = 0;
        words.forEach((w, i) => {
          const b = mk('button', 'lm-w'); b.type = 'button'; b.textContent = w;
          b.onclick = () => {
            audio();
            if (P.trap.includes(i)) {
              SND.right(); row.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (P.trap.includes(j)) x.classList.add('found'); });
              say('good', P.why); next();
            } else {
              miss++; SND.nope(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
              if (miss >= 2) { row.querySelectorAll('button').forEach((x, j) => { if (P.trap.includes(j)) x.classList.add('hint'); }); say('warn', 'Here’s a hint. It’s the word with the dashed outline.'); }
              else say('warn', 'Not that one. Look for a word that makes it bigger or harsher than it really is.');
            }
          };
          row.appendChild(b);
        });
        box.append(row, fb);
        row.querySelector('button').focus();
        ui.say('Thinking trap: ' + P.t + '. Step 1 of 3. Tap the word that makes this a trap.');
        return;
      }
      if (st === 3) {
        solved++;
        box.innerHTML = head();
        box.querySelector('.lm-score').textContent = solved;
        say('good', 'Balanced. You made it exact and added a step you can take. That’s the whole skill.');
        fb.innerHTML = '<b>Balanced.</b> You made it exact and added a step you can take. That’s the whole skill.';
        box.appendChild(fb);
        store('lena_reframe_n', (k + 1) % REFRAME.length);
        const go = mk('button', 'lm-go', k + 1 < REFRAME.length ? 'Next thought' : 'See results'); go.type = 'button';
        go.onclick = () => k + 1 < REFRAME.length ? open(k + 1) : endCard(stage, 'All thoughts rebuilt', solved, ['balanced thoughts built', 'Finding a fairer version of a thought gets easier the more you practise.'], () => { solved = 0; store('lena_reframe_n', 0); open(0); });
        box.appendChild(go); go.focus();
        ui.say('Balanced thought: ' + got.tru + ' ' + got.step);
        return;
      }
      const key = st === 1 ? 'tru' : 'step';
      box.appendChild(mk('p', 'lm-q', st === 1 ? 'Step 2 of 3 · Make it exact. What’s actually true?' : 'Step 3 of 3 · Add something you can do.'));
      shuffle([[P[key][0], true], [P[key][1], false]]).forEach(([[t, why], good]) => {
        const b = mk('button', 'lm-opt'); b.type = 'button'; b.textContent = t;
        b.onclick = () => {
          audio();
          if (!good) { SND.nope(); b.classList.add('warn'); b.disabled = true; say('warn', why); return; }
          SND.right(); b.classList.add('good'); box.querySelectorAll('.lm-opt').forEach(x => x.disabled = true);
          got[key] = t; say('good', why); next();
        };
        box.appendChild(b);
      });
      box.appendChild(fb);
      box.querySelector('.lm-opt').focus();
      ui.say(st === 1 ? 'Step 2 of 3. What is actually true?' : 'Step 3 of 3. Add something you can do.');
    }
    step();
  }
  ui.say('Three small steps to a more balanced thought.');
  open((+store('lena_reframe_n') || 0) % REFRAME.length);
  return () => clearTimeout(timer);
}

/* ════ v68: what each game is for, how to play it, where it comes from ══
   The NH Edu-Health clinicians (Dec 2026) asked what each game is meant
   to do and how to play it. The thinking games follow the thinking traps
   used in CBT self-help, so each one names its sources. */
const SRCS = {
  nhsRe: ['NHS Every Mind Matters, Reframing unhelpful thoughts', 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/reframing-unhelpful-thoughts'],
  nhsTr: ['NHS Every Mind Matters, Thought record', 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/thought-record'],
  who: ['World Health Organization, Anxiety disorders fact sheet (2025)', 'https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders'],
  bmc: ['BMC Psychiatry (2021), Promoting helpful attention and interpretation patterns to reduce anxiety and depression in young people', 'https://doi.org/10.1186/s12888-021-03320-0']
};
const AIM = {
  free: 'Helps you <b>calm down</b> and take a break. No thinking needed, no score.',
  thought: 'Helps you <b>spot thinking traps</b> quickly, before they pull you along.',
  words: 'Helps you notice the <b>small words</b> that turn one bad moment into a rule.',
  court: 'Helps you <b>check a thought against the facts</b>, not just how it feels.',
  reframe: 'Helps you turn a harsh thought into a <b>fairer one</b> and a next step.'
};
const HOWTO = {
  free: { steps: ['Pick Pop-it, Bubble wrap or Soap bubbles.', 'Press the bubbles. Drag your finger across a row of bubble wrap to pop lots at once.', 'Keep going as long as you like. There is nothing to win or lose.'],
    why: 'A short break with something for your hands can take the edge off when you feel tense. If you need more, try Breathe or a Guided Tool.', src: [] },
  thought: { steps: ['Thoughts float up the screen.', 'Tap a thought that is a thinking trap, like "I always mess everything up", to pop it.', 'Let the balanced thoughts float away. Popping one costs a life. You have three.'],
    why: 'Thinking traps are habits of thinking that make things feel worse than they are, such as mind reading or catastrophising. CBT self-help teaches that just learning to notice them is the first step to changing them.', src: ['nhsRe', 'bmc'] },
  words: { steps: ['Read the sentence on the card.', 'Tap the words that give the trap away, like always, never, everyone or should.', 'Find them all to see a fairer way to say it.'],
    why: 'Absolute words such as always, never and nobody often turn one bad moment into a rule about your life. Spotting them makes the thought easier to question.', src: ['nhsRe'] },
  court: { steps: ['Read the character\'s thought.', 'For each fact, choose: does it back up the thought, go against it, or is it just a feeling?', 'At the end, pick the fairer thought.'],
    why: 'Checking the evidence for and against a thought is a core CBT skill, the same idea as a thought record. A strong feeling is real, but it is not proof.', src: ['nhsTr', 'who'] },
  reframe: { steps: ['Tap the word in the thought that makes it a trap.', 'Pick the sentence that says what is actually true.', 'Pick one small thing the character could do next.'],
    why: 'Reframing means finding a fairer, more accurate way to see a situation, then a small step to take. It is one of the main skills taught in CBT.', src: ['nhsRe', 'who'] }
};

/* ════ PRACTICE ROUND (v70) ════════════════════════════════════════
   The first time a game is opened it starts with a short practice instead
   of written steps: a finger shows the move, then the player does it.
   Nothing is scored, nothing can be lost, Skip is always there and
   "? How to play" brings it back. English and Malay. */
const FINGER = '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M15 6.5a3.6 3.6 0 0 1 7.2 0V19l9.4 2.3c3 .8 4.700 3 4.500 6l-.6 7.200c-.3 4-3.200 6.500-7.200 6.500h-6.500c-2.600 0-4.800-1-6.300-3.100L7.300 27.600c-1.300-1.900-.9-4 .8-5.100 1.600-1 3.500-.7 4.800.8l2.100 2.400z" fill="#FFD9B0" stroke="#7A4A2B" stroke-width="2" stroke-linejoin="round"/></svg>';
const INTRO = {
  free: { h: ['A rest for your mind', 'Rehat untuk minda'],
    p: ['When you feel tense, doing something small with your hands can help you calm down. Here you just pop bubbles. No thinking needed.', 'Bila rasa tegang, buat sesuatu yang kecil dengan tangan boleh membantu awak bertenang. Di sini, awak cuma pecahkan buih. Tak perlu berfikir.'],
    end: [['Pick Pop-it, Bubble wrap or Soap bubbles at the top.', 'Pop-it has three levels. On Medium and Hard, the bubbles fill back up.', 'There is no score. Stop any time.'], ['Pilih Pop-it, Bubble wrap atau Soap bubbles di bahagian atas.', 'Pop-it ada tiga tahap. Pada Sederhana dan Susah, buih akan terisi semula.', 'Tiada skor. Berhenti bila-bila masa.']],
    why: ['Still tense afterwards? Try Breathe or a Guided Tool.', 'Masih tegang selepas itu? Cuba Bernafas atau Latihan Berpandu.'] },
  thought: { h: ['What is a thinking trap?', 'Apa itu perangkap fikiran?'],
    p: ['Sometimes our mind says things that are much harsher than what really happened. That is a <b>thinking trap</b>. Everyone has them.', 'Kadang-kadang fikiran kita berkata sesuatu yang jauh lebih teruk daripada apa yang sebenarnya berlaku. Itulah <b>perangkap fikiran</b>. Semua orang mengalaminya.'],
    eg: [['⚠️', ['Trap', 'Perangkap'], ['“I always mess everything up.” Too big, too harsh.', '“Saya selalu rosakkan semua benda.” Terlalu besar, terlalu keras.']], ['🌿', ['Fair', 'Adil'], ['“I made a mistake. I can fix it.” Honest, and still kind.', '“Saya buat silap. Saya boleh betulkannya.” Jujur, dan masih baik.']]],
    end: [['Pop the traps. Let the fair thoughts float away.', 'You have three hearts. You lose one if you pop a fair thought or miss a trap.', 'It gets a little faster as you score.'], ['Pecahkan perangkap. Biar fikiran yang adil terapung pergi.', 'Awak ada tiga hati. Satu hilang kalau awak pecahkan fikiran yang adil atau terlepas perangkap.', 'Ia jadi sedikit laju bila markah naik.']],
    why: ['Each trap has a name. Knowing the name makes it easier to notice in your own head.', 'Setiap perangkap ada nama. Bila tahu namanya, lebih mudah perasan dalam fikiran sendiri.'] },
  words: { h: ['Small words, big traps', 'Perkataan kecil, perangkap besar'],
    p: ['One small word can turn a single bad moment into a rule about your whole life. Your job is to find that word.', 'Satu perkataan kecil boleh jadikan satu saat teruk sebagai peraturan untuk seluruh hidup. Tugas awak ialah cari perkataan itu.'],
    eg: [['🔎', ['Look for words like', 'Cari perkataan seperti'], ['always, never, everyone, nobody, must, should', 'selalu, tak pernah, semua orang, tiada siapa, mesti, patut']]],
    end: [['There are 8 sentences. Some have more than one word to find.', 'After each one you see the name of the trap and a fairer way to say it.', 'Stuck? After three misses, the words get a dashed outline.'], ['Ada 8 ayat. Ada ayat yang mempunyai lebih daripada satu perkataan.', 'Selepas setiap ayat, awak nampak nama perangkap dan cara lebih adil untuk menyebutnya.', 'Buntu? Selepas tiga kali salah, perkataan itu dapat garisan putus-putus.']],
    why: ['Next time you hear yourself say “always”, you can stop and ask: is it really always?', 'Lain kali bila awak dengar diri sendiri sebut “selalu”, berhenti dan tanya: betulkah selalu?'] },
  court: { h: ['You are the judge', 'Awak ialah hakim'],
    p: ['A thought can feel true and still be wrong. Someone has a worried thought. You look at the facts, one by one, and decide what each fact tells us.', 'Satu fikiran boleh rasa benar tapi masih salah. Seseorang ada fikiran yang risau. Awak lihat fakta satu demi satu, dan tentukan apa yang ditunjukkan oleh setiap fakta.'],
    eg: [['👍', ['Backs it up', 'Menyokong'], ['It happened, and it makes the thought more likely.', 'Ia berlaku, dan buat fikiran itu lebih mungkin benar.']], ['👎', ['Goes against it', 'Menentang'], ['It happened, and it makes the thought less likely.', 'Ia berlaku, dan buat fikiran itu kurang mungkin benar.']], ['💭', ['Just a feeling', 'Cuma perasaan'], ['It is inside the person. Nobody else could see it happen.', 'Ia dalam diri orang itu. Orang lain tak nampak ia berlaku.']]],
    end: [['Each case is one person’s thought, with four cards to sort.', 'A scale tips as you go, so you can see which side has more facts.', 'If you get one wrong, you get a hint first. Then you pick the fairer thought.'], ['Setiap kes ialah fikiran seorang, dengan empat kad untuk disusun.', 'Penimbang akan condong, jadi awak nampak belah mana ada lebih banyak fakta.', 'Kalau salah, awak dapat petunjuk dahulu. Kemudian awak pilih fikiran yang lebih adil.']],
    why: ['You can do the same with your own worries: what happened, and what is just how I feel?', 'Awak boleh buat perkara sama dengan kerisauan sendiri: apa yang berlaku, dan apa yang cuma perasaan?'] },
  reframe: { h: ['Say it in a fairer way', 'Sebut dengan cara lebih adil'],
    p: ['Reframing means changing a harsh thought into one that is true and kinder. It is not pretending that everything is fine.', 'Membingkai semula bermaksud menukar fikiran yang keras kepada yang benar dan lebih baik. Ia bukan berpura-pura semuanya okey.'],
    eg: [['1️⃣', ['Find the trap word', 'Cari perkataan perangkap'], ['The word that makes it bigger than it is.', 'Perkataan yang jadikan ia lebih besar daripada sebenar.']], ['2️⃣', ['Say what is true', 'Sebut apa yang benar'], ['Only what really happened.', 'Hanya apa yang benar-benar berlaku.']], ['3️⃣', ['Add what you can do', 'Tambah apa yang boleh dibuat'], ['One small step.', 'Satu langkah kecil.']]],
    end: [['There are 10 thoughts to rebuild. You can stop after any of them.', 'You choose between two sentences. If you pick the harsher one, the game tells you why.'], ['Ada 10 fikiran untuk dibina semula. Awak boleh berhenti bila-bila masa.', 'Awak pilih antara dua ayat. Kalau pilih yang lebih keras, permainan beritahu sebabnya.']],
    why: ['It gets easier with practice, and then you can do it with your own thoughts.', 'Ia jadi lebih mudah dengan latihan, dan kemudian awak boleh buat dengan fikiran sendiri.'] }
};
function practice(stage, ui, mode, free, done){
  const ms = window.LENA_LANG === 'ms', T = (en, my) => ms ? my : en;
  stage.classList.add('lm-stage');
  const root = mk('div', 'pr'); root.setAttribute('data-i18n-skip', '');
  root.innerHTML = '<div class="pr-c"><div><small>' + T('Practice, no score', 'Latihan, tiada skor') + '<span class="pr-n"></span></small><span class="pr-t"></span></div><button type="button" class="pr-skip">' + T('Skip', 'Langkau') + '</button></div><div class="pr-area"></div><div class="pr-f">' + FINGER + '</div>';
  stage.appendChild(root);
  const area = root.querySelector('.pr-area'), txt = root.querySelector('.pr-t'), fin = root.querySelector('.pr-f'), timers = new Set(); let alive = true, idle = 0;
  const later = (f, ms2) => { const t = setTimeout(() => { timers.delete(t); if (alive) f(); }, ms2); timers.add(t); return t; };
  const say = (t) => { txt.innerHTML = t; ui.say(txt.textContent); };
  const hide = () => { clearTimeout(idle); fin.style.opacity = '0'; };
  const put = (el, dx) => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(); fin.style.transform = 'translate(' + (r.left - R.left + r.width / 2 - 15 + (dx || 0)) + 'px,' + (r.top - R.top + r.height * (r.height > 90 ? .68 : .52) - 2) + 'px)'; };
  // the finger walks over, presses, and comes back if nothing happens
  function show(el, over){
    if (!alive || !el.isConnected) return;
    fin.style.opacity = '1'; put(el);
    later(() => {
      if (!el.isConnected) return;
      fin.classList.add('tap'); el.classList.add('pr-glow'); later(() => fin.classList.remove('tap'), 240);
      if (over && !reduced()) later(() => put(over), 300);
      if (over) over.classList.add('pr-glow');
      later(() => { fin.style.opacity = '0'; }, over ? 1700 : 1900);
      clearTimeout(idle); idle = later(() => show(el, over), 5200);
    }, reduced() ? 60 : 900);
  }
  const clear = (el) => { hide(); (el ? [el] : area.querySelectorAll('.pr-glow')).forEach(x => x.classList.remove('pr-glow')); };
  const wrong = (b) => { SND.nope(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };
  const seen = (el) => later(() => { const q = el.getBoundingClientRect(); if (q.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); }, 90);
  const part = (n, of) => { root.querySelector('.pr-n').textContent = ' · ' + T(n + ' of ' + of, n + '/' + of); };
  // Explain what just happened, and wait. Reading speed is up to the player.
  function explain(t, next, label){
    clear(); const e = mk('div', 'pr-ex lm-in', '<div class="lm-fb good">' + t + '</div>');
    const go = mk('button', 'lm-go', label || T('Next', 'Seterusnya')); go.type = 'button'; go.onclick = () => { audio(); next(); };
    e.appendChild(go); area.appendChild(e); txt.textContent = T('Here is why.', 'Ini sebabnya.'); ui.say(e.firstChild.textContent); later(() => go.focus({ preventScroll: true }), 80); seen(go);
  }
  // The opening page: what the game is about, in plain words, before any move.
  function intro(){
    const I = INTRO[mode], k = ms ? 1 : 0;
    say(T('First, what is this game about?', 'Mula-mula, permainan ini tentang apa?'));
    area.innerHTML = '';
    const e = mk('div', 'pr-in lm-in', '<h5>' + I.h[k] + '</h5><p>' + I.p[k] + '</p>' + (I.eg ? '<div class="pr-eg">' + I.eg.map(x => '<div><i aria-hidden="true">' + x[0] + '</i><span><b>' + x[1][k] + '</b>' + x[2][k] + '</span></div>').join('') + '</div>' : ''));
    const go = mk('button', 'lm-go', T('Show me how', 'Tunjukkan caranya')); go.type = 'button'; go.onclick = () => { audio(); area.innerHTML = ''; G[mode](); intro0(); };
    e.appendChild(go); area.appendChild(e); seen(go);
  }
  const intro0 = () => later(() => { const q = root.getBoundingClientRect(); if (q.top < 60 || q.top > innerHeight * .55) root.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); }, 60);
  function finish(){
    clear(); SND.right(); buzz(8); root.querySelector('.pr-skip').hidden = true; root.querySelector('.pr-n').textContent = '';
    say(T('You are ready.', 'Awak dah bersedia.'));
    const I = INTRO[mode], k = ms ? 1 : 0; area.innerHTML = '';
    const e = mk('div', 'pr-in lm-in', '<h5>' + T('In the real game', 'Dalam permainan sebenar') + '</h5><ul class="pr-ul">' + I.end[k].map(t => '<li><span>' + t + '</span></li>').join('') + '</ul><p>' + I.why[k] + '</p>');
    const go = mk('button', 'lm-go', T('Start the game', 'Mula bermain')); go.type = 'button'; go.onclick = () => done(true);
    e.appendChild(go); area.appendChild(e); later(() => go.focus({ preventScroll: true }), 80); seen(go);
  }
  const G = {
    free(){
      const cols = ['#9CC9F0', '#A8DDB4', '#C6ACEB', '#F7C58C'];
      const row = mk('div', 'pr-row'); cols.forEach(c => { const b = mk('button', 'lp-b'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', T('Bubble', 'Buih')); row.appendChild(b); });
      area.appendChild(row); let n = 0;
      part(1, 2); say(T('Watch the finger, then <b>press a bubble</b> yourself.', 'Lihat jari, kemudian <b>tekan satu buih</b> sendiri.'));
      later(() => show(row.children[1]), 500);
      row.onclick = (e) => {
        const b = e.target.closest('.lp-b'); if (!b || b.classList.contains('down')) return;
        audio(); SND.popit(); buzz(5); b.classList.add('down'); clear();
        if (++n === 1) later(() => explain(T('<b>Pop!</b> Once a bubble is pressed it stays down. Pop them all and the board flips over.', '<b>Pop!</b> Buih yang ditekan akan kekal di bawah. Pecahkan semua dan papan akan terbalik.'), second), 500);
      };
      function second(){
        row.onclick = null; area.innerHTML = ''; part(2, 2);
        const w = mk('div', 'pr-row w lm-in'), S = Math.min(56, Math.floor((area.clientWidth - 70) / 5));
        for (let i = 0; i < 5; i++){ const b = mk('button', 'lp-w'); b.type = 'button'; b.style.setProperty('--s', S + 'px'); b.setAttribute('aria-label', T('Bubble wrap', 'Balut buih')); w.appendChild(b); }
        area.appendChild(w); let left = 5, down = false;
        say(T('In bubble wrap, <b>drag across the row</b> to pop them all.', 'Dalam balut buih, <b>seret jari merentas baris</b> untuk pecahkan semua.'));
        later(() => show(w.firstElementChild, w.lastElementChild), 500);
        const pop = (b) => { if (!b || b.classList.contains('pop')) return; audio(); SND.wrap(); buzz(4); b.classList.add('pop'); hide(); if (--left === 0) later(() => explain(T('<b>That is it.</b> Slow or fast, both are fine. Listen to the sound as they pop.', '<b>Macam tu.</b> Perlahan atau laju, dua-dua boleh. Dengar bunyinya bila pecah.'), finish), 500); };
        w.onpointerdown = (e) => { down = true; e.preventDefault(); clear(); pop(e.target.closest('.lp-w')); };
        w.onpointermove = (e) => { if (!down) return; const el = document.elementFromPoint(e.clientX, e.clientY); pop(el && el.closest && el.closest('.pr-row.w .lp-w')); };
        w.onpointerup = w.onpointercancel = w.onpointerleave = () => { down = false; };
        w.onclick = (e) => { if (e.detail === 0) { clear(); pop(e.target.closest('.lp-w')); } };
      }
    },
    thought(){
      const sky = mk('div', 'pr-sky'); area.appendChild(sky);
      const D = 136, bub = (t, c) => { const b = mk('button', 'lp-t pr-abs'); b.type = 'button'; b.textContent = t; b.style.setProperty('--d', D + 'px'); b.style.setProperty('--c', c); sky.appendChild(b); return b; };
      // on press, like the real game, so a moving bubble never slips away
      const tap = (b, f) => { b.onpointerdown = (e) => { e.preventDefault(); f(); }; b.onclick = (e) => { if (e.detail === 0) f(); }; };
      const x = () => (sky.clientWidth - D) / 2, at = (b, y) => { b.style.transform = 'translate(' + x() + 'px,' + y + 'px)'; };
      const a = bub(T('I always mess everything up.', 'Saya selalu rosakkan semua benda.'), 'rgba(195,170,233,.9)');
      a.style.transition = 'none'; at(a, 90);
      part(1, 2); say(T('“Always” and “everything” are too big to be true. This is a <b>trap</b>. Tap it.', '“Selalu” dan “semua” terlalu besar untuk jadi benar. Ini <b>perangkap</b>. Tekan.'));
      later(() => show(a), 500);
      tap(a, () => {
        audio(); clear(); SND.right(); buzz(8); a.remove();
        const l = mk('div', 'lp-label good', T('Overgeneralising', 'Terlalu menyamaratakan')); l.style.left = '50%'; l.style.top = '150px'; sky.appendChild(l);
        later(() => { sky.remove(); explain(T('<b>Overgeneralising.</b> That is this trap’s name. It takes one bad moment and says it is always like that. In the game, the name shows each time you pop one.', '<b>Terlalu menyamaratakan.</b> Itu nama perangkap ini. Ia ambil satu saat teruk dan kata ia selalu begitu. Dalam permainan, namanya muncul setiap kali awak pecahkan satu.'), second); }, 1100);
      });
      function second(){
        area.innerHTML = ''; sky.innerHTML = ''; area.appendChild(sky); part(2, 2);
        const b = bub(T('One bad quiz isn’t my whole semester.', 'Satu kuiz teruk bukan seluruh semester saya.'), 'rgba(166,219,179,.95)');
        b.style.transition = 'none'; at(b, sky.clientHeight - 20); void b.offsetWidth; b.style.transition = '';
        say(T('This one is <b>fair</b>. It talks about one quiz, not your whole life. Do not tap it.', 'Yang ini <b>adil</b>. Ia tentang satu kuiz, bukan seluruh hidup. Jangan tekan.'));
        if (reduced()) { b.style.transition = 'none'; at(b, 90); } else later(() => at(b, -D - 10), 60);
        tap(b, () => { audio(); SND.nope(); say(T('Nearly. Fair thoughts can float away on their own.', 'Hampir. Fikiran yang adil boleh terapung pergi sendiri.')); });
        later(() => { sky.remove(); explain(T('<b>Right.</b> Fair thoughts can go past. You only need to catch the traps.', '<b>Betul.</b> Fikiran yang adil boleh berlalu. Awak hanya perlu tangkap perangkap.'), finish); }, 4800);
      }
    },
    words(){
      const sets = [[T('I [always] get picked last.', 'Saya [selalu] dipilih terakhir.'), T('It happened once, but one word says it happens every time. Tap <b>always</b>.', 'Ia berlaku sekali, tapi satu perkataan kata ia berlaku setiap kali. Tekan <b>selalu</b>.'), T('<b>Always</b> is the trap. A fairer way: “I got picked last today.”', '<b>Selalu</b> ialah perangkapnya. Cara lebih adil: “Saya dipilih terakhir hari ini.”')],
        [T('[Nobody] wants me on the team.', '[Semua] orang tak nak saya dalam pasukan.'), T('Now <b>you find it</b>. Which word cannot really be true for every person?', 'Sekarang <b>awak cari</b>. Perkataan mana yang tak mungkin benar untuk setiap orang?'), T('<b>Nobody</b> means not one single person. A fairer way: “Two people picked others first.”', '<b>Semua</b> bermaksud setiap seorang. Cara lebih adil: “Dua orang pilih orang lain dahulu.”')]];
      let i = 0;
      (function next(){
        area.innerHTML = ''; const card = mk('div', 'lm-card lm-in'), sent = mk('div', 'lm-sent'); let key = null, miss = 0;
        parseHunt(sets[i][0]).forEach(t => { const b = mk('button', 'lm-w'); b.type = 'button'; b.textContent = t.t; if (t.k) key = b;
          b.onclick = () => { audio(); if (key.classList.contains('found')) return;
            if (!t.k) { wrong(b); if (++miss >= 2 || i === 0) show(key); return; }
            clear(); b.classList.add('found'); SND.right();
            const t2 = sets[i][2]; i++; later(() => explain(t2, i < sets.length ? next : finish), 450); };
          sent.appendChild(b); });
        card.appendChild(sent); area.appendChild(card); part(i + 1, sets.length); say(sets[i][1]);
        if (i === 0) later(() => show(key), 600);
      })();
    },
    court(){
      const facts = [
        [T('Her friend laughed at her joke at lunch today.', 'Kawannya ketawa dengan lawaknya masa rehat tadi.'), 'a', T('Would a boring person make a friend laugh? This fact <b>goes against</b> her thought. Tap 👎.', 'Adakah orang membosankan buat kawan ketawa? Fakta ini <b>menentang</b> fikirannya. Tekan 👎.'),
          T('<b>Goes against it.</b> It really happened, and it does not fit “everyone thinks I’m boring”.', '<b>Menentang.</b> Ia benar-benar berlaku, dan tak sepadan dengan “semua orang fikir saya membosankan”.')],
        [T('One classmate looked at his phone while she was talking.', 'Seorang rakan sekelas pandang telefon semasa dia bercakap.'), 'f', T('This one fits her thought a little. It <b>backs it up</b>. Tap 👍.', 'Yang ini sepadan sedikit dengan fikirannya. Ia <b>menyokong</b>. Tekan 👍.'),
          T('<b>Backs it up, a little.</b> It is fair to count it. But it is one person, and people look at phones for many reasons.', '<b>Menyokong, sedikit.</b> Memang adil untuk mengiranya. Tapi ia seorang sahaja, dan orang pandang telefon atas banyak sebab.')],
        [T('She feels boring today.', 'Dia rasa membosankan hari ini.'), 'n', T('Now you try. Did this <b>happen</b>, or is it something she <b>feels</b>?', 'Sekarang awak cuba. Adakah ini <b>berlaku</b>, atau sesuatu yang dia <b>rasa</b>?'),
          T('<b>Just a feeling.</b> The feeling is real and it matters. But feeling boring does not prove that people think so.', '<b>Cuma perasaan.</b> Perasaan itu benar dan penting. Tapi rasa membosankan tak membuktikan orang fikir begitu.')]];
      const names = { f: T('Backs it up', 'Menyokong'), a: T('Goes against it', 'Menentang'), n: T('Just a feeling', 'Cuma perasaan') };
      let i = 0;
      (function next(){
        area.innerHTML = '<div class="lm-who"><div class="lm-av" style="--c:#E28FA8" aria-hidden="true">H</div><div class="lm-thought"><small>' + T('Hana thinks', 'Hana fikir') + '</small>' + T('"Everyone in class thinks I’m boring."', '"Semua orang dalam kelas fikir saya membosankan."') + '</div></div><div class="lm-card lm-ev lm-in">' + facts[i][0] + '</div>';
        const bins = mk('div', 'lm-bins'); let key = null, miss = 0;
        BINS.forEach(([k, ic]) => { const b = mk('button', 'lm-bin', '<span class="ic" aria-hidden="true">' + ic + '</span>' + names[k]); b.type = 'button'; if (k === facts[i][1]) key = b;
          b.onclick = () => { audio(); if (key.classList.contains('pick')) return;
            if (b !== key) { wrong(b); if (i < 2 || ++miss >= 2) show(key); else say(T('Not quite. Can a camera see it, or is it inside her?', 'Belum tepat. Boleh kamera nampak, atau ia dalam diri dia?')); return; }
            clear(); b.classList.add('pick'); SND.right();
            const t2 = facts[i][3]; i++; later(() => explain(t2, i < facts.length ? next : finish), 450); };
          bins.appendChild(b); });
        area.appendChild(bins); part(i + 1, facts.length); say(facts[i][2]);
        if (i < 2) later(() => show(key), 900);
      })();
    },
    reframe(){
      const st = [{ q: T('Which word makes it bigger than it is? Tap <b>always</b>.', 'Perkataan mana jadikan ia lebih besar daripada sebenar? Tekan <b>selalu</b>.'), x: T('<b>Always</b> is the trap word. Nobody messes up every single time.', '<b>Selalu</b> ialah perkataan perangkap. Tiada siapa buat silap setiap kali.'), w: T('I [always] mess up.', 'Saya [selalu] buat silap.') },
        { q: T('Which sentence says only <b>what really happened</b>?', 'Ayat mana yang hanya sebut <b>apa yang benar-benar berlaku</b>?'), x: T('<b>One mistake, today.</b> That is exact. “I ruin everything” is another trap.', '<b>Satu kesilapan, hari ini.</b> Itu tepat. “Saya rosakkan semuanya” ialah satu lagi perangkap.'), o: [T('I made one mistake today.', 'Saya buat satu kesilapan hari ini.'), T('I ruin everything.', 'Saya rosakkan semuanya.')] },
        { q: T('Now add one small thing you <b>can do</b>.', 'Sekarang tambah satu perkara kecil yang <b>boleh dibuat</b>.'), x: T('Read it together: <b>“I made one mistake today. I can fix it tomorrow.”</b> True, and it gives you a next step.', 'Baca bersama: <b>“Saya buat satu kesilapan hari ini. Saya boleh betulkannya esok.”</b> Benar, dan ada langkah seterusnya.'), o: [T('I can fix it tomorrow.', 'Saya boleh betulkannya esok.'), T('I should give up.', 'Saya patut mengalah.')] }];
      const got = [T('What’s true', 'Apa yang benar'), T('What I can do', 'Apa yang boleh dibuat')].map(l => ({ l, v: '' })); let i = 0;
      (function next(){
        area.innerHTML = '<div class="lm-who"><div class="lm-av" style="--c:#E3A04F" aria-hidden="true">!</div><div class="lm-thought"><small>' + T('Thinking trap', 'Perangkap fikiran') + '</small>"' + T('I always mess up.', 'Saya selalu buat silap.') + '"</div></div>' +
          (i ? '<div class="lm-slots">' + got.map((g, n) => '<div class="lm-slot' + (g.v ? ' f' : n === i - 1 ? ' now' : '') + '"><small>' + g.l + '</small>' + (g.v || '&nbsp;') + '</div>').join('') + '</div>' : '');
        const c = st[i], box = mk('div', c.w ? 'lm-words' : 'lm-slots'); let key = null;
        const ok = (b) => { clear(); SND.right(); b.classList.add(c.w ? 'found' : 'good'); if (i) got[i - 1].v = c.o[0]; i++; later(() => { if (i > 1) { area.querySelectorAll('.lm-slot').forEach((q, n) => { if (got[n].v) { q.className = 'lm-slot f'; q.lastChild.textContent = got[n].v; } }); box.remove(); } explain(c.x, i < st.length ? next : finish); }, 600); };
        if (c.w) parseHunt(c.w).forEach(t => { const b = mk('button', 'lm-w'); b.type = 'button'; b.textContent = t.t; if (t.k) key = b; b.onclick = () => { audio(); if (key.classList.contains('found')) return; t.k ? ok(b) : (wrong(b), show(key)); }; box.appendChild(b); });
        else c.o.forEach((t, n) => { const b = mk('button', 'lm-opt'); b.type = 'button'; b.textContent = t; if (!n) key = b; b.onclick = () => { audio(); if (key.classList.contains('good')) return; n ? (SND.nope(), b.classList.add('warn'), show(key)) : ok(b); }; n ? box.appendChild(b) : box.prepend(b); });
        area.appendChild(box); part(i + 1, st.length); say(c.q);
        later(() => show(key), i ? 1600 : 700);
      })();
    }
  };
  root.querySelector('.pr-skip').onclick = () => done(false);
  intro();
  return () => { alive = false; clearTimeout(idle); timers.forEach(clearTimeout); timers.clear(); };
}

/* ════ shell ═══════════════════════════════════════════════════════ */
// What each section is, in one or two short sentences.
function introFor(mode, free, level, hstyle){
  if (mode === 'free' && free === 'wrap') return ['#6C9BD2', '\uD83E\uDEE7', 'Bubble wrap', 'Press a bubble and it <b>squishes</b>, then pops. Or <b>drag your finger</b> across a row. Pick the pop sound you like best.'];
  if (mode === 'free' && free === 'soap') return ['#3FA7B8', '\uD83C\uDF08', 'Soap bubbles', 'Touch a bubble to pop it. They <b>keep floating up</b>, so there is no end and no score.'];
  if (mode === 'free') return ['#E28FA8', '\uD83D\uDFE3', 'Pop-it', 'Press a jelly bubble and it <b>squashes</b>, then bursts. Pop them all to flip the board. ' +
    ({ easy: '<b>Easy:</b> no rush at all.', medium: '<b>Medium:</b> popped bubbles fill back up if you\u2019re slow.', hard: '<b>Hard:</b> they refill faster, and dashed bubbles need <b>two presses</b>.' })[level]];
  if (mode === 'thought') return ['#9B85D6', '\uD83D\uDCAD', 'Thought Pop', '<b>Pop the thinking traps</b> before they float away. Let the balanced thoughts go. You have three lives.'];
  if (mode === 'words') return ['#E3A04F', '\uD83D\uDD0E', 'Word Hunt', 'Tap the words that give a thinking trap away, like <b>always</b>, <b>never</b> or <b>should</b>.' +
    (hstyle === 'timed' ? ' Clear as many as you can in <b>one minute</b>.' : '')];
  if (mode === 'court') return ['#4FAE8B', '\u2696\uFE0F', 'Evidence Court', 'Does each fact <b>back up</b> the thought, <b>go against</b> it, or is it <b>just a feeling</b>? Then pick the fairer thought.'];
  return ['#D27C6C', '\uD83E\uDDE9', 'Reframe Builder', 'Three small steps. <b>Find the trap word</b>, say <b>what\u2019s true</b>, then add <b>something you can do</b>.'];
}

function mount(root, opts){
  opts = opts || {};
  if (opts.output) extOut = opts.output;
  if (!document.getElementById('lp-css')) { const st = document.createElement('style'); st.id = 'lp-css'; st.textContent = CSS + MIND_CSS; document.head.appendChild(st); }
  try { muted = localStorage.getItem('lena_pop_muted') === '1'; } catch (e) {}
  try { const ws = localStorage.getItem('lena_pop_wrapsnd'); if (WRAP_SOUNDS[ws]) wrapSound = ws; } catch (e) {}
  root.classList.add('lp');
  root.innerHTML =
    '<div class="lp-top">' +
    '<div class="lp-grp" role="group" aria-labelledby="lp-g1"><span class="lp-gl" id="lp-g1">Relax, no thinking</span><div class="lp-gt">' +
    '<button type="button" class="lp-tab" data-m="free">Free Pop</button></div></div>' +
    '<div class="lp-grp" role="group" aria-labelledby="lp-g2"><span class="lp-gl" id="lp-g2">Think it through</span><div class="lp-gt">' +
    '<button type="button" class="lp-tab" data-m="thought">Thought Pop</button>' +
    '<button type="button" class="lp-tab" data-m="words">Word Hunt</button>' +
    '<button type="button" class="lp-tab" data-m="court">Evidence Court</button>' +
    '<button type="button" class="lp-tab" data-m="reframe">Reframe Builder</button></div></div>' +
    '<span class="lp-sp"></span><button type="button" class="lp-mute"></button></div>' +
    '<div class="lp-sub" role="group" aria-label="Free Pop style">' +
    '<button type="button" class="lp-tab" data-f="popit">Pop-it</button><button type="button" class="lp-tab" data-f="wrap">Bubble wrap</button><button type="button" class="lp-tab" data-f="soap">Soap bubbles</button></div>' +
    '<div class="lp-row2 lp-level" role="group" aria-label="Pop-it level"><span class="lp-lbl">Level</span>' +
    '<button type="button" class="lp-tab" data-l="easy">Easy</button><button type="button" class="lp-tab" data-l="medium">Medium</button><button type="button" class="lp-tab" data-l="hard">Hard</button></div>' +
    '<div class="lp-row2 lp-hunt" role="group" aria-label="Word Hunt style"><span class="lp-lbl">Style</span>' +
    '<button type="button" class="lp-tab" data-h="relaxed">Relaxed</button><button type="button" class="lp-tab" data-h="timed">1 minute</button></div>' +
    '<div class="lp-row2 lp-snd" role="group" aria-label="Pop sound"><span class="lp-lbl">Sound</span>' +
    Object.keys(WRAP_SOUNDS).map(k => '<button type="button" class="lp-tab" data-s="' + k + '">' + WRAP_SOUNDS[k].name + '</button>').join('') + '</div>' +
    '<div class="lp-intro"><span class="ic" aria-hidden="true"></span><div><h4></h4><p class="lp-what"></p></div><div class="lp-acts"><button type="button" class="lp-how lp-tut">? How to play</button><button type="button" class="lp-how lp-why" aria-expanded="false">Why this helps</button></div></div>' +
    '<div class="lp-hw" hidden></div>' +
    '<div class="lp-stage"></div><div class="lp-msg" aria-hidden="true"></div><div class="lp-live" aria-live="polite"></div>';
  const intro = root.querySelector('.lp-intro'), msg = root.querySelector('.lp-msg'), live = root.querySelector('.lp-live');
  const sub = root.querySelector('.lp-sub'), lvl = root.querySelector('.lp-level'), hunt = root.querySelector('.lp-hunt'), snd = root.querySelector('.lp-snd'), mute = root.querySelector('.lp-mute');
  const ui = { say(t){ msg.textContent = t; live.textContent = t; } };
  const hw = root.querySelector('.lp-hw'), whyBtn = root.querySelector('.lp-why');
  // Why this helps: the aim, the reason and the sources, only when asked for.
  function showWhy(open){
    const h = HOWTO[mode];
    hw.hidden = !open; whyBtn.setAttribute('aria-expanded', String(open));
    if (!open) return;
    hw.innerHTML = '<h5>Why ' + intro.querySelector('h4').textContent + ' helps</h5><p class="lp-hw-why">' + AIM[mode] + '</p><p class="lp-hw-why">' + h.why + '</p>' +
      (h.src.length ? '<p class="lp-hw-src">Based on: ' + h.src.map(k => '<a href="' + SRCS[k][1] + '" target="_blank" rel="noopener">' + SRCS[k][0] + '</a>').join('; ') + '</p>' : '') +
      '<details class="lp-hw-st"><summary>Read the steps instead</summary><ol>' + h.steps.map(t => '<li>' + t + '</li>').join('') + '</ol></details>' +
      '<button type="button" class="lp-hw-ok">Close</button>';
    hw.querySelector('.lp-hw-ok').onclick = () => { showWhy(false); whyBtn.focus(); };
  }
  whyBtn.onclick = () => showWhy(hw.hidden);
  root.querySelector('.lp-tut').onclick = () => { showWhy(false); start(true); };
  let stage = root.querySelector('.lp-stage');
  let mode = 'free', free = 'popit', level = 'easy', hstyle = 'relaxed', stop = null;
  const MODES = ['free', 'thought', 'words', 'court', 'reframe'];
  try { const s = JSON.parse(localStorage.getItem('lena_pop_mode') || 'null'); if (s) { mode = MODES.includes(s.m) ? s.m : 'free'; hstyle = s.h === 'timed' ? 'timed' : 'relaxed'; free = ['wrap', 'soap'].includes(s.f) ? s.f : 'popit'; level = ['medium', 'hard'].includes(s.l) ? s.l : 'easy'; } } catch (e) {}
  // opts.mode opens a particular section, e.g. from a shortcut elsewhere in LENA
  if (opts.mode && MODES.includes(opts.mode)) mode = opts.mode;
  function paintMute(){ mute.textContent = muted ? '\uD83D\uDD07' : '\uD83D\uDD0A'; mute.setAttribute('aria-label', muted ? 'Sound off. Turn sound on.' : 'Sound on. Turn sound off.'); }
  function mark(sel, attr, val){ root.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === val))); }
  function start(learn){
    learn = learn === true || store('lena_pop_tut_' + mode) !== '1';
    // a fresh stage each time, so no listeners from the last mode linger
    if (stop) stop();
    const fresh = document.createElement('div'); fresh.className = 'lp-stage';
    stage.replaceWith(fresh); stage = fresh;
    mark('[data-m]', 'm', mode); mark('[data-f]', 'f', free); mark('[data-l]', 'l', level); mark('[data-s]', 's', wrapSound); mark('[data-h]', 'h', hstyle);
    sub.hidden = mode !== 'free'; lvl.hidden = !(mode === 'free' && free === 'popit'); snd.hidden = !(mode === 'free' && free === 'wrap'); hunt.hidden = mode !== 'words';
    // the thinking games show feedback inside the card, so the line under
    // the stage would only repeat it. Screen readers still hear it.
    msg.hidden = learn || ['words', 'court', 'reframe'].includes(mode);
    const [tint, icon, title, text] = introFor(mode, free, level, hstyle);
    intro.style.setProperty('--tint', tint);
    intro.querySelector('.ic').textContent = icon; intro.querySelector('h4').textContent = title; intro.querySelector('.lp-what').innerHTML = text;
    intro.querySelector('.lp-what').hidden = learn;
    showWhy(false);
    intro.classList.remove('in'); void intro.offsetWidth; intro.classList.add('in');
    if (learn) {
      // the picks below are for the real game
      [sub, lvl, snd, hunt].forEach(x => { x.hidden = true; });
      stop = practice(stage, ui, mode, free, () => { store('lena_pop_tut_' + mode, '1'); start(); });
      setTimeout(() => { if (stage.isConnected) intro.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }, 60);
      return;
    }
    stop = mode === 'thought' ? thoughts(stage, ui) : mode === 'words' ? wordHunt(stage, ui, hstyle) : mode === 'court' ? court(stage, ui) : mode === 'reframe' ? reframe(stage, ui) : free === 'soap' ? soapMode(stage, ui) : free === 'wrap' ? wrapMode(stage, ui) : popit(stage, ui, level);
    try { localStorage.setItem('lena_pop_mode', JSON.stringify({ m: mode, f: free, l: level, h: hstyle })); } catch (e) {}
  }
  root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; start(); });
  root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { free = b.dataset.f; start(); });
  root.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { hstyle = b.dataset.h; start(); });
  root.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = b.dataset.l; start(); });
  // Picking a sound plays it straight away, so this row doubles as the sound test.
  root.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    wrapSound = b.dataset.s; mark('[data-s]', 's', wrapSound);
    try { localStorage.setItem('lena_pop_wrapsnd', wrapSound); } catch (e) {}
    // a preview plays even when the game is muted, since you asked to hear it
    const hear = () => { if (audio()) WRAP_SOUNDS[wrapSound].play(); };
    hear(); setTimeout(hear, 170);
  });
  mute.onclick = () => { muted = !muted; try { localStorage.setItem('lena_pop_muted', muted ? '1' : '0'); } catch (e) {} paintMute(); };
  paintMute(); start();
  // v75: these two keep their own Malay sentences, so begin again if the
  // language is changed while one of them is open
  new MutationObserver(() => { if (stage.isConnected && ['words', 'reframe'].includes(mode)) start(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  return { stop(){ if (stop) stop(); stop = null; } };
}

window.LenaPop = { mount };
})();
