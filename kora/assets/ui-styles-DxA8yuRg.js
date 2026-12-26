const a=`
:root{
  --petrolDeep:#0B2A36; --petrolSurface:rgba(18,59,75,.9); --petrolSolid:#123B4B; --petrolMuted:#1B4E60;
  --sandCream:#F2ECE1; --sandPrimary:var(--sandCream); --sandSecondary:#A8C0C7; --lagoonTeal:#34BFA6; --ochreGold:#E6AD47; --coralRed:#E86A58;
  --paper:#F2E8D5; --leather:#6B4C38; --ink:#2C211B; --brass:#C9963E;
  --hair:rgba(242,236,225,.12); --hairStrong:rgba(242,236,225,.22);
  --serif:"New York","Iowan Old Style","Palatino Linotype",Georgia,serif;
  --sans:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --bar:clamp(40px, 2.6vmin + 24px, 54px); --gap:clamp(8px, 1.2vmin, 14px); --edge:clamp(10px, 1.6vmin, 20px);
  --stop:clamp(50px, 4.6vmin + 28px, 74px); --ic:calc(var(--stop) * .7); --shutter:clamp(58px, 4vmin + 40px, 80px);
  --fs:clamp(13px, .3vmin + 11.5px, 16px);
  --safe-t:env(safe-area-inset-top,0px); --safe-b:env(safe-area-inset-bottom,0px); --safe-l:env(safe-area-inset-left,0px); --safe-r:env(safe-area-inset-right,0px);
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body,#root{margin:0;height:100%;overflow:hidden;background:#e9dcc6;font-family:var(--sans);color:var(--sandCream);overscroll-behavior:none;-webkit-user-select:none;user-select:none}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0}
button:focus-visible{outline:2px solid var(--lagoonTeal);outline-offset:2px}
.num{font-variant-numeric:tabular-nums}
.k-stage{position:fixed;inset:0}
.k-stage canvas{display:block;width:100%;height:100%}
.k-ui{position:fixed;inset:0;pointer-events:none}
.k-ui *{pointer-events:auto}
.k-ui .pass{pointer-events:none}
.k-ui .surf,.k-ui .dock{transition:opacity 1.4s ease}.k-ui.quiet .surf:not(.mit-szene):not(.mit-lot),.k-ui.quiet .dock{opacity:.55}.k-ui.quiet .k-toast-rail,.k-ui.quiet .msg,.k-ui.quiet .k-toast{display:none!important}.k-ui.quiet .surf:hover,.k-ui.quiet .dock:hover{opacity:1;transition-duration:.2s}
/* Kunstharz-Glas: halbtransparent, oben eine helle "Meniskus"-Kante, innen leichte Tiefe – wie die Wasserwand des Dioramas */
.surf{position:relative;background:linear-gradient(180deg,rgba(32,84,102,.74) 0%,rgba(18,59,75,.84) 46%,rgba(12,44,57,.9) 100%);border:.5px solid rgba(242,236,225,.15);backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);
  box-shadow:inset 0 1px 0 rgba(236,248,244,.22),inset 0 -10px 18px -8px rgba(3,18,24,.45),inset 0 0 0 .5px rgba(52,191,166,.06),0 12px 30px -6px rgba(6,26,33,.38),0 2px 6px rgba(6,26,33,.18)}
.surf > *{position:relative;z-index:1}
.surf::before{content:"";position:absolute;inset:1px 1px auto 1px;height:42%;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,0));pointer-events:none}

/* Obere Leiste – drei Elemente auf exakt einer Höhe */
.k-top{position:absolute;top:calc(var(--edge) + var(--safe-t));left:calc(var(--edge) + var(--safe-l));right:calc(var(--edge) + var(--safe-r));height:var(--bar);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:var(--gap);pointer-events:none}
.k-top > *{pointer-events:auto}
.plaque{justify-self:start;height:var(--bar);border-radius:calc(var(--bar) * .32);font-size:var(--fs);display:flex;align-items:center;gap:10px;padding:0 14px;position:relative;overflow:hidden;white-space:nowrap;min-width:0;max-width:100%}
.plaque b{font-weight:600;font-size:1.05em}
.plaque span{color:var(--sandSecondary);font-size:.95em}
.plaque .pct{color:var(--sandCream);font-size:13px;margin-left:2px}
.plaque .prog{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(242,236,225,.08)}
.plaque .prog i{display:block;height:100%;background:var(--lagoonTeal);transition:width .8s ease}
.channel{justify-self:center;height:var(--bar);border-radius:999px;display:flex;align-items:center;gap:10px;padding:0 18px;white-space:nowrap;font-family:var(--serif);font-style:italic;font-size:14px;color:var(--ochreGold);letter-spacing:.02em}
.channel .dash{width:14px;height:.5px;background:var(--ochreGold);opacity:.7}
.channel.idle{color:var(--sandSecondary)}
.channel.idle .dash{background:var(--sandSecondary)}
.channel .wave{width:46px;height:18px}
.channel .wave path{stroke:var(--lagoonTeal);stroke-width:1.6;fill:none;stroke-linecap:round;animation:kWave 1.1s ease-in-out infinite alternate}
.channel .wave path:nth-child(2){animation-delay:.18s;opacity:.6}
@keyframes kWave{from{transform:scaleY(.35)}to{transform:scaleY(1)}}
.channel .wave path{transform-origin:50% 50%}
.capsule{justify-self:end;height:var(--bar);border-radius:999px;display:flex;align-items:center;white-space:nowrap;position:relative}
.capsule > button,.capsule > .val{height:100%;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:var(--fs)}
.capsule .sep{width:.5px;height:22px;background:var(--hairStrong);padding:0}
.capsule svg{width:18px;height:18px;color:var(--ochreGold)}
.capsule .fp{color:var(--ochreGold);font-weight:600}
.capsule .muted{color:var(--sandSecondary)}
.menu{position:absolute;top:calc(var(--bar) + 8px);right:0;font-size:var(--fs);border-radius:16px;padding:6px;display:grid;gap:2px;min-width:170px;z-index:3;animation:kDrop .22s ease}
.menu button{display:flex;align-items:center;gap:10px;height:42px;padding:0 12px;border-radius:10px;font-size:14px;text-align:left}
.menu button svg{width:18px;height:18px;color:var(--sandSecondary)}
.menu button.on{background:rgba(52,191,166,.16);color:var(--lagoonTeal)}
.menu button.on svg{color:var(--lagoonTeal)}
@keyframes kDrop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}

/* Papier-Logbuch-Infokarte / Bordfunk: kompakter, seitlich oben-rechts statt mittig über dem Spiel (Designbook Schritt 4) */
.msg{position:absolute;top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);right:calc(var(--edge) + var(--safe-r));left:auto;transform:none;width:min(340px,calc(100% - 28px));border-radius:10px;padding:10px 34px 11px 14px;border-left:4px solid var(--brass);animation:kMsgSide .34s cubic-bezier(.2,.8,.2,1);z-index:5}
.msg.hint{border-left-color:var(--lagoonTeal)}
.msg p{margin:0;font-family:var(--serif);font-style:normal;font-size:calc(var(--fs) - .5px);line-height:1.4;color:var(--ink)}
@keyframes kMsg{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes kMsgSide{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}

/* Linke Tiefen- & Höhenskala – als Querschnitt: oben Luft, unten Wasserblock mit Meniskus bei 0 m */
.depth{position:absolute;left:calc(var(--edge) + var(--safe-l));top:50%;transform:translateY(-50%);width:calc(var(--ic) + 80px);border-radius:calc(var(--ic) * .5 + 10px);padding:10px;overflow:hidden}
.depth::after{content:"";position:absolute;left:0;right:0;bottom:0;top:calc(10px + var(--stop) * 1.5);background:linear-gradient(180deg,rgba(52,191,166,.2) 0%,rgba(20,90,104,.18) 45%,rgba(4,24,32,.42) 100%);border-top:1px solid rgba(170,236,224,.5);box-shadow:0 -1px 8px rgba(120,220,205,.18);pointer-events:none}
.depth .scale{position:relative;z-index:1}
.depth .scale > .rail,.depth .rail{position:absolute;right:10px;top:calc(var(--stop) * .5);bottom:calc(var(--stop) * .5);width:.5px;background:var(--hairStrong)}
.depth .tick{position:absolute;right:10px;height:.5px;background:var(--hairStrong)}
.depth .tick.s{width:5px}.depth .tick.l{width:11px}
.depth .stop{position:relative;display:flex;align-items:center;gap:8px;height:var(--stop);width:100%;text-align:left}
.depth .stop .ic{width:var(--ic);height:var(--ic);flex:none;border-radius:50%;display:grid;place-items:center;color:var(--sandSecondary);transition:background .3s,color .3s,box-shadow .3s}
.depth .stop .ic svg{width:52%;height:52%}
.depth .stop.on .ic{background:radial-gradient(circle at 50% 30%,#5fd6c0,var(--lagoonTeal) 60%,#249a86);color:var(--petrolDeep);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 4px 12px rgba(52,191,166,.35)}
.depth .stop .lab{font-size:calc(var(--fs) - 2.5px);color:var(--sandSecondary);white-space:nowrap}
.depth .stop.on .lab{color:var(--sandCream);font-weight:600}
.depth .cursor{position:absolute;right:5px;width:11px;height:11px;border-radius:50%;background:var(--ochreGold);box-shadow:0 0 0 3px rgba(230,173,71,.22);transition:top .7s cubic-bezier(.4,0,.2,1)}

/* Unten: Dock + Auslöser */
.dock{position:absolute;left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b));height:calc(var(--bar) + 4px);border-radius:999px;display:flex;align-items:center;padding:0 4px}
.dock button{height:calc(var(--bar) - 4px);display:flex;align-items:center;gap:8px;padding:0 14px;border-radius:999px;font-size:var(--fs);position:relative;z-index:1}
.dock button.on{background:rgba(242,236,225,.09)}
.dock .sep{width:.5px;height:22px;background:var(--hairStrong)}
.dock svg{width:18px;height:18px;color:var(--ochreGold)}
.dock .cnt{color:var(--sandSecondary)}
.shutter-btn{position:absolute;right:calc(var(--edge) + var(--safe-r));bottom:calc(var(--edge) + var(--safe-b) - 2px);width:var(--shutter);height:var(--shutter);border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 28%,#2a6176 0%,#143f50 55%,#0b2a36 100%);border:.5px solid rgba(242,236,225,.2);box-shadow:inset 0 1px 0 rgba(236,248,244,.28),inset 0 0 0 5px rgba(11,42,54,.0),inset 0 0 0 6px rgba(242,236,225,.5),inset 0 -8px 14px rgba(3,18,24,.45),0 12px 28px -6px rgba(6,26,33,.45)}

.build-pal{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 14px);z-index:6;width:min(300px,78vw);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:6px}
.place-bar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 14px);z-index:6;display:flex;align-items:center;gap:10px;width:max-content;max-width:min(560px,calc(100% - 24px));padding:9px 10px 9px 14px;border-radius:16px;color:var(--sandCream);font-size:13px;line-height:1.3}
.place-bar .dot{flex:none;width:10px;height:10px;border-radius:50%;background:#ff7a6b;box-shadow:0 0 0 3px rgba(255,122,107,.25)}
.place-bar.ok .dot{background:#7be0a0;box-shadow:0 0 0 3px rgba(123,224,160,.28)}
.place-bar .txt{min-width:0}
.k-ui:has(.build-pal) .walk-act,.k-ui:has(.place-bar) .walk-act,.k-ui:has(.place-bar) .walk-mini,.k-ui:has(.place-bar) .dive-seeds{display:none}
.place-bar button{flex:none;padding:7px 12px;border-radius:12px;background:rgba(242,236,225,.12);color:var(--sandCream);font-size:12px;white-space:nowrap}
.build-pal .hd{font-size:13px;color:var(--sandCream);padding:2px 4px}.build-pal .hd small{display:block;opacity:.6;font-size:11px}
.build-pal button{display:grid;grid-template-columns:1fr auto;text-align:left;gap:2px 8px;padding:8px 10px;border-radius:12px;background:rgba(242,236,225,.08);color:var(--sandCream)}
.build-pal button:disabled{opacity:.4}
.build-pal button em{font-style:normal;color:var(--ochreGold)}
.build-pal button small{grid-column:1/3;opacity:.7;font-size:11px;line-height:1.3}
.shutter-btn svg{width:40%;height:40%;color:var(--sandCream)}
.shutter-btn:active{transform:scale(.95)}
.walk-chip{position:absolute;left:calc(var(--edge) + var(--safe-l));top:calc(var(--edge) + var(--safe-t) + 112px);display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:12px;background:rgba(10,38,46,.62);color:#fff;font-size:12px;flex-wrap:wrap;max-width:230px;pointer-events:none}
.walk-chip .bar{width:84px;height:7px;border-radius:5px;background:rgba(255,255,255,.22);overflow:hidden}
.walk-chip .bar i{display:block;height:100%;background:#9fe3a4;border-radius:5px;transition:width .2s}
.walk-chip .bar.st{width:100%;height:4px}.walk-chip .bar.st i{background:#ffd23a}
.walk-stick{position:absolute;left:calc(var(--edge) + var(--safe-l) + 6px);bottom:calc(var(--edge) + var(--safe-b) + 70px);width:116px;height:116px;border-radius:50%;background:rgba(14,58,72,.38);border:.5px solid rgba(242,236,225,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);touch-action:none;display:grid;place-items:center}
.walk-stick i{width:46px;height:46px;border-radius:50%;background:rgba(242,236,225,.9);box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none}
.walk-mini{position:absolute;left:calc(var(--edge) + var(--safe-l) + 138px);bottom:calc(var(--edge) + var(--safe-b) + 70px);padding:8px 12px;border-radius:999px;border:.5px solid rgba(242,236,225,.28);background:rgba(14,58,72,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;font-size:12px;touch-action:none}
.walk-mini.run{bottom:calc(var(--edge) + var(--safe-b) + 116px)}
.walk-mini.on{background:rgba(95,212,192,.85);color:#0b3340}
.walk-act{position:absolute;right:calc(var(--edge) + var(--safe-r));bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 16px);min-width:112px;height:48px;padding:0 22px;border-radius:999px;border:.5px solid rgba(242,236,225,.28);background:linear-gradient(180deg,rgba(40,110,126,.88),rgba(14,58,72,.94));backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);color:#f2ece1;font-weight:600;font-size:15px;letter-spacing:.01em;box-shadow:0 6px 18px rgba(4,24,32,.4),inset 0 1px 0 rgba(255,255,255,.14);touch-action:manipulation;transition:transform .12s,background .2s}

.dive-seeds{position:absolute;right:calc(var(--edge) + var(--safe-r));bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 128px);display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:60vw;pointer-events:auto}
.dive-seeds button{padding:7px 13px;border-radius:999px;border:.5px solid rgba(242,236,225,.28);background:rgba(14,58,72,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#f2ece1;font-size:12px;touch-action:manipulation}
.dive-seeds button.on{background:rgba(95,212,192,.85);color:#0b3340;border-color:rgba(255,255,255,.5)}
.dive-seeds em{font-style:normal;opacity:.75;margin-left:6px;font-size:11px}
.walk-act:active{transform:scale(.96)}.walk-act::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--lagoonTeal,#5fd4c0);margin-right:10px;box-shadow:0 0 0 3px rgba(95,212,192,.25)}.walk-act.heavy::before{background:#f0b34a;box-shadow:0 0 0 3px rgba(240,179,74,.28)}.walk-act.dive::before{background:#7fd0ff;box-shadow:0 0 0 3px rgba(127,208,255,.25)}


.k-signal{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 6px;border-radius:999px;font-size:13px;border:.5px solid rgba(230,173,71,.5)}
.k-signal i{width:24px;height:24px;border-radius:50%;background:var(--ochreGold);position:relative;display:block}
.k-signal i::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1.5px solid var(--ochreGold);animation:kPulse 1.6s infinite}
@keyframes kPulse{from{opacity:.9;transform:scale(.8)}to{opacity:0;transform:scale(1.6)}}

/* Laden */
.k-load{position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(120% 90% at 50% 0%,#1a5263 0%,#123B4B 50%,#0B2A36 100%);z-index:10;transition:opacity .9s ease}
.k-load.out{opacity:0;pointer-events:none}
.k-load .box{text-align:center;padding:24px}
.k-load .eyebrow{font-size:12px;letter-spacing:.32em;color:var(--lagoonTeal);margin-bottom:10px}
.k-load h1{font-family:var(--serif);font-weight:500;font-size:clamp(34px,6vw,54px);margin:0 0 8px;line-height:1.05}
.k-load p{color:var(--sandSecondary);margin:0 0 26px;font-size:15px}
.k-load .bar{width:220px;height:3px;border-radius:3px;background:rgba(242,236,225,.12);margin:0 auto 14px;overflow:hidden}
.k-load .bar i{display:block;height:100%;width:40%;background:var(--lagoonTeal);animation:kBar 1.4s ease-in-out infinite}
.k-load small{color:var(--sandSecondary);font-family:var(--serif);font-style:italic}
@keyframes kBar{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}

/* Fotomodus (Block A1 & A2: Sucher-Overlay, Vignette, leichte Linsen-Wölbung, Fahrzeug-Rahmen, Blendeneffekt) */
.k-photo{position:fixed;inset:0;pointer-events:none;overflow:hidden}
.k-photo .vf-veh{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
.k-photo .vf-balloon{transform-origin:50% 0%;animation:kBasketSway 5.6s ease-in-out infinite}
@keyframes kBasketSway{0%,100%{transform:rotate(-0.85deg) translateY(0px)}50%{transform:rotate(0.85deg) translateY(4px)}}
.k-photo .vf-vignette{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse 76% 72% at 50% 50%,transparent 56%,rgba(6,24,31,.26) 84%,rgba(4,16,22,.52) 100%)}
.k-photo .vf-lens{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:.85}
.k-photo .frame{position:absolute;left:50%;top:50%;width:min(86vw,calc(70vh * 4 / 3));aspect-ratio:4/3;transform:translate(-50%,-50%);box-shadow:0 0 0 200vmax rgba(6,26,33,.30),inset 0 0 28px rgba(4,16,22,.28);border-radius:14px}
.k-photo .frame b{position:absolute;width:28px;height:28px;border:2.2px solid var(--sandCream);opacity:.92}
.k-photo .frame b:nth-child(2){left:-1px;top:-1px;border-right:0;border-bottom:0;border-top-left-radius:10px}
.k-photo .frame b:nth-child(3){right:-1px;top:-1px;border-left:0;border-bottom:0;border-top-right-radius:10px}
.k-photo .frame b:nth-child(4){left:-1px;bottom:-1px;border-right:0;border-top:0;border-bottom-left-radius:10px}
.k-photo .frame b:nth-child(5){right:-1px;bottom:-1px;border-left:0;border-top:0;border-bottom-right-radius:10px}
.k-photo .frame .grid{position:absolute;inset:0;opacity:.68;background:linear-gradient(90deg,transparent calc(33.33% - .25px),var(--hair) calc(33.33% - .25px),var(--hair) calc(33.33% + .25px),transparent calc(33.33% + .25px),transparent calc(66.66% - .25px),var(--hair) calc(66.66% - .25px),var(--hair) calc(66.66% + .25px),transparent calc(66.66% + .25px)),linear-gradient(transparent calc(33.33% - .25px),var(--hair) calc(33.33% - .25px),var(--hair) calc(33.33% + .25px),transparent calc(33.33% + .25px),transparent calc(66.66% - .25px),var(--hair) calc(66.66% - .25px),var(--hair) calc(66.66% + .25px),transparent calc(66.66% + .25px))}
.k-photo .vf-reticle{position:absolute;left:50%;top:50%;width:58px;height:44px;transform:translate(-50%,-50%);transition:transform .22s ease,opacity .22s ease;opacity:.75}
.k-photo .vf-reticle.on{transform:translate(-50%,-50%) scale(.88);opacity:1}
.k-photo .vf-reticle i{position:absolute;width:11px;height:11px;border:1.8px solid var(--sandCream);transition:border-color .2s}
.k-photo .vf-reticle.on i{border-color:var(--lagoonTeal)}
.k-photo.busy .vf-reticle i{border-color:var(--ochreGold)}
.k-photo .vf-reticle i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}
.k-photo .vf-reticle i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}
.k-photo .vf-reticle i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}
.k-photo .vf-reticle i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
.k-photo .vf-reticle span{position:absolute;left:50%;top:50%;width:4px;height:4px;border-radius:50%;background:var(--sandCream);transform:translate(-50%,-50%);opacity:.85}
.k-photo .vf-reticle.on span{background:var(--lagoonTeal)}
.k-photo .vf-meta{position:absolute;left:14px;right:14px;top:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:11.5px;letter-spacing:.05em;color:rgba(242,236,225,.82);text-shadow:0 1px 4px rgba(4,16,22,.78)}
.k-photo .vf-meta span{padding:2px 8px;border-radius:999px;background:rgba(11,42,54,.52);border:.5px solid rgba(242,236,225,.16)}
.k-photo .top{position:absolute;top:calc(12px + var(--safe-t));left:50%;transform:translateX(-50%);height:var(--bar);border-radius:999px;padding:0 18px;font-size:13px;pointer-events:auto;display:flex;gap:10px;align-items:center;white-space:nowrap;color:var(--sandSecondary)}
.k-photo .top em{font-family:var(--serif);color:var(--ochreGold)}
.k-photo .controls{position:absolute;bottom:calc(16px + var(--safe-b));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:14px;pointer-events:auto}
.k-photo .focal{display:flex;gap:2px;padding:4px;border-radius:999px}
.k-photo .focal button{height:38px;padding:0 13px;border-radius:999px;font-size:13px}
.k-photo .focal button.on{background:var(--ochreGold);color:var(--petrolDeep);font-weight:600}
.k-photo .shutter{flex:none;aspect-ratio:1;width:74px;height:74px;min-width:74px;border-radius:50%;background:var(--sandCream);box-shadow:inset 0 0 0 5px var(--sandCream),inset 0 0 0 8px var(--petrolSolid),0 8px 24px rgba(6,26,33,.3)}
.k-photo .shutter:active{transform:scale(.94)}
.k-photo .close{width:46px;height:46px;border-radius:50%;display:grid;place-items:center}
.k-photo .close svg{width:20px;height:20px}
@media (max-width:640px){.k-ui:has(.k-funk) .mchip{opacity:0!important;pointer-events:none!important}.k-photo .controls{left:0;right:0;transform:none;display:grid;grid-template-columns:1fr auto 1fr;gap:12px 0;padding:0 16px;align-items:center}.k-photo .focal{grid-column:1/-1;justify-self:center}.k-photo .focal button{height:44px;min-width:52px;padding:0 10px}.k-photo .focal .mm{display:none}.k-photo .shutter{grid-column:2}.k-photo .close{grid-column:3;justify-self:end}.k-photo .desc{bottom:calc(172px + var(--safe-b));width:max-content;max-width:min(88vw,460px)}.k-photo .lock{white-space:nowrap;max-width:94%}.k-photo .top>em,.k-photo .top{font-size:12px}
.k-ui .r13-cel-leiste,.r13-cel-leiste{bottom:calc(100px + env(safe-area-inset-bottom))!important}}
.k-shutter-iris{position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0%,rgba(6,22,29,.94) 12%);animation:kIris .26s cubic-bezier(.3,0,.2,1) forwards}
@keyframes kIris{0%{opacity:0;transform:scale(3.6)}42%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(3.8)}}
.k-flash{position:fixed;inset:0;background:rgba(242,236,225,.92);animation:kFlash .42s ease forwards;pointer-events:none}
@keyframes kFlash{from{opacity:.78}to{opacity:0}}

/* Karten & Panels */
.k-modal{position:fixed;inset:0;display:grid;place-items:center;background:rgba(6,26,33,.42);padding:18px;z-index:5;animation:kFade .3s ease}
@keyframes kFade{from{opacity:0}to{opacity:1}}
.k-card{background:var(--petrolSurface);border:.5px solid var(--hair);border-radius:22px;width:min(780px,100%);max-height:calc(100% - 20px);overflow:auto;display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:22px;padding:22px;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
@media (max-width:640px){.k-card{grid-template-columns:1fr}}
.polaroid{background:#fbf6ea;color:#2a2a26;padding:12px 12px 14px;border-radius:4px;box-shadow:0 12px 30px rgba(0,0,0,.28);transform:rotate(-1.5deg)}
.polaroid img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;border-radius:2px;background:#cfd8d4}
.polaroid .cap{font-family:"Bradley Hand","Segoe Print",var(--serif);font-size:17px;margin-top:10px;display:flex;justify-content:space-between;gap:8px}
.polaroid .cap small{font-family:var(--sans);font-size:11px;color:#6d6a60;align-self:center;font-variant-numeric:tabular-nums}
.k-info h2{font-family:var(--serif);font-weight:500;font-size:28px;margin:4px 0 2px;line-height:1.1}
.k-info .latin{font-family:var(--serif);font-style:italic;color:var(--lagoonTeal);margin-bottom:12px}
.k-info p{margin:0 0 12px;line-height:1.55;font-size:15px;color:#e6e0d4}
.k-info .tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.k-info .tag{font-size:12px;padding:4px 10px;border-radius:999px;background:rgba(52,191,166,.15);color:var(--lagoonTeal)}
.k-info .tag.gold{background:rgba(230,173,71,.16);color:var(--ochreGold)}
.k-info .threat{border-left:1.5px solid var(--coralRed);padding-left:12px;color:#ecd2c9;font-size:14px}
.k-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
.k-btn{height:44px;padding:0 18px;border-radius:999px;background:rgba(242,236,225,.09);font-size:14px}
/* Grundmaß für Symbole in Knöpfen: ohne Größenangabe füllte das SVG sonst die ganze Karte */
:where(.k-btn)>svg{width:18px;height:18px;flex:none;vertical-align:-4px}
:where(.k-btn):has(>svg){display:inline-flex;align-items:center;justify-content:center;gap:8px}
.k-btn.primary{background:var(--lagoonTeal);color:var(--petrolDeep);font-weight:600}
.k-panel{position:fixed;top:calc(var(--edge) + var(--safe-t) + var(--bar) + 10px);bottom:calc(var(--edge) + var(--shutter) + 10px + var(--safe-b));right:calc(var(--edge) + var(--safe-r));width:min(440px,calc(100% - 28px));background:var(--petrolSurface);border:.5px solid var(--hair);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;z-index:4;animation:kSlide .35s cubic-bezier(.2,.8,.2,1);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
@keyframes kSlide{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
.k-panel header{display:flex;justify-content:space-between;align-items:center;padding:16px 16px 10px;border-bottom:.5px solid var(--hair)}
.k-panel header h3{margin:0;font-family:var(--serif);font-weight:500;font-size:22px}
.k-panel header small{display:block;color:var(--sandSecondary);font-size:12.5px;margin-top:2px}
.k-panel .body{overflow:auto;padding:12px 16px 16px}
.k-x{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:rgba(242,236,225,.07)}
.k-x svg{width:18px;height:18px}
.lex-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}
.lex-item{border-radius:14px;background:rgba(242,236,225,.05);border:.5px solid var(--hair);padding:8px;text-align:left;display:flex;flex-direction:column;gap:6px}
.lex-item .ph{aspect-ratio:4/3;border-radius:8px;background:rgba(6,26,33,.45);display:grid;place-items:center;overflow:hidden;color:var(--sandSecondary);font-family:var(--serif);font-size:24px}
.lex-item .ph img{width:100%;height:100%;object-fit:cover}
.lex-item .nm{font-size:13px;line-height:1.25}
.lex-item .rar{font-size:11px;color:var(--sandSecondary)}
.lex-item.seen .rar{color:var(--ochreGold)}
.seg{display:inline-flex;padding:3px;border-radius:999px;background:rgba(6,26,33,.45);border:.5px solid var(--hair);margin-bottom:12px}
.seg button{height:32px;padding:0 13px;border-radius:999px;font-size:13px;color:var(--sandSecondary)}
.seg button.on{background:var(--sandCream);color:var(--petrolDeep)}
.refph{aspect-ratio:4/3;border-radius:6px;display:grid;place-items:center;text-align:center;padding:16px;background:repeating-linear-gradient(45deg,rgba(242,236,225,.04) 0 10px,transparent 10px 20px),rgba(6,26,33,.5);color:var(--sandSecondary);font-size:13px;line-height:1.45;border:.5px solid var(--hair)}
.meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 12px}
.meter{background:rgba(242,236,225,.05);border:.5px solid var(--hair);border-radius:14px;padding:10px 12px}
.meter b{display:block;font-size:20px;font-variant-numeric:tabular-nums;font-weight:600}
.meter small{color:var(--sandSecondary);font-size:12px}
.meter .track{height:3px;border-radius:3px;background:rgba(242,236,225,.1);margin-top:8px;overflow:hidden}
.meter .track i{display:block;height:100%;background:var(--lagoonTeal)}
.chain{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:start;padding:12px 0;border-top:.5px solid var(--hair)}
.chain .dot{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(52,191,166,.14);color:var(--lagoonTeal)}
.chain .dot svg{width:16px;height:16px}
.chain .c{font-size:14px}
.chain .e{font-size:13px;color:var(--lagoonTeal);margin-top:3px}
.chain .e::before{content:"→ ";color:var(--sandSecondary)}
.empty{color:var(--sandSecondary);font-family:var(--serif);font-style:italic;padding:14px 0}


/* Phase 2: Aufträge, Fracht, Werft, Wetter, Foto-Stempel */
.capsule .rp{color:var(--lagoonTeal);font-weight:600}
.mchip{position:absolute;left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 66px);display:flex;align-items:center;gap:10px;max-width:min(360px,calc(100% - 90px));padding:9px 14px 9px 12px;border-radius:16px;text-align:left}
.mchip svg{width:18px;height:18px;color:var(--ochreGold);flex:none}
.mchip .t{display:grid;gap:2px;min-width:0}.mchip b{font-size:13.5px;font-weight:600}
.mchip small{color:var(--sandSecondary);font-size:12px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mchip{width:min(360px,calc(100% - 90px));min-height:58px;contain:layout}.mchip .t b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mchip .n{margin-left:auto;min-width:32px;text-align:right}
.dock button{position:relative}
.mchip .n{color:var(--ochreGold);font-size:13px}
.cargo{position:absolute;left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 14px);display:flex;align-items:center;gap:10px;padding:6px 8px 6px 14px;border-radius:999px;font-size:13px}
.cargo svg{width:18px;height:18px;color:var(--ochreGold)}
.cargo .g{width:90px;height:6px;border-radius:6px;background:rgba(242,236,225,.12);overflow:hidden}
.cargo .g i{display:block;height:100%;background:var(--lagoonTeal);transition:width .5s}
.cargo.warn .g i{background:var(--coralRed)}
.cargo.warn{box-shadow:0 0 0 1.5px rgba(232,106,88,.55),0 12px 30px -6px rgba(6,26,33,.38)}
.k-btn.small{height:32px;padding:0 13px;font-size:13px}
.k-btn.small.on{background:rgba(120,200,170,.28);border-color:rgba(150,225,195,.6)}
.k-btn.wide{width:100%;margin:6px 0 10px}
.k-btn:disabled{opacity:.45;cursor:default}
.k-worlds{position:absolute;left:50%;bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 14px);transform:translateX(-50%);width:min(300px,calc(100% - 28px));border-radius:14px;padding:6px;display:grid;gap:4px;z-index:6}
.k-worlds button{display:grid;gap:2px;text-align:left;padding:10px 12px;border-radius:10px;color:inherit;background:transparent}
.k-worlds button.on{background:rgba(255,255,255,.1)}.k-worlds small{color:var(--sandSecondary);font-size:12px}
.k-toast{position:absolute;right:calc(var(--edge) + var(--safe-r));bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 18px);left:auto;transform:none;width:min(330px,calc(100% - 28px));border-radius:10px;padding:10px 36px 10px 14px;display:grid;gap:2px;background:var(--paper)!important;color:var(--ink)!important;border:1.5px solid var(--leather)!important;border-left:5px solid var(--brass)!important;box-shadow:0 8px 24px rgba(11,42,54,.36)!important;animation:kMsgSide .34s cubic-bezier(.2,.8,.2,1);z-index:6}
.wcard.locked{opacity:.5;cursor:not-allowed;filter:grayscale(.6)}.depth .stop.locked{opacity:.38;filter:grayscale(.7)}.k-toast,.msg{cursor:pointer}.k-toast .xbtn,.msg .xbtn{position:absolute;top:5px;right:6px;width:24px;height:24px;border:0;border-radius:50%;background:rgba(44,33,27,.08);color:var(--ink);font-size:15px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}.k-toast b{font-size:13.5px;color:var(--ink);font-weight:700}.k-toast span{font-size:12.5px;color:var(--leather);line-height:1.38}
.k-report-btn{position:absolute;left:50%;bottom:calc(var(--edge) + var(--safe-b));transform:translateX(-50%);height:44px;padding:0 18px;border-radius:999px;color:var(--ochreGold);font-size:14px}
.mis{border:.5px solid var(--hair);border-radius:14px;margin:8px 0;background:rgba(242,236,225,.04);overflow:hidden}
.mis.done{opacity:.65}
.mis .hd{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;width:100%;padding:11px 12px;text-align:left}
.mis .hd.static{cursor:default}
.mis .ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(230,173,71,.14);color:var(--ochreGold)}
.mis.done .ic{background:rgba(52,191,166,.16);color:var(--lagoonTeal)}
.mis .ic svg{width:16px;height:16px}
.mis .tt{display:grid;gap:2px}.mis .tt b{font-size:14.5px}.mis .tt small{color:var(--sandSecondary);font-size:12.5px;line-height:1.35}
.mis .pr{color:var(--sandSecondary);font-size:13px}
.mis .bar{height:3px;background:rgba(242,236,225,.08)}.mis .bar i{display:block;height:100%;background:var(--ochreGold)}
.mis.done .bar i{background:var(--lagoonTeal)}
.why{padding:6px 14px 14px;display:grid;gap:8px}
.why h5{margin:6px 0 2px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--lagoonTeal);font-weight:600}
.why p{margin:0;font-size:13.5px;line-height:1.5;color:#e6e0d4}
.why .rw{color:var(--ochreGold)}
.quiz .opt{display:block;width:100%;text-align:left;margin:5px 0;padding:10px 12px;border-radius:10px;background:rgba(242,236,225,.07);font-size:13.5px}
.quiz .opt.ok{background:rgba(52,191,166,.22)}.quiz .opt.no{background:rgba(232,106,88,.22)}
.quiz .expl{color:var(--sandSecondary);font-style:italic;font-family:var(--serif)}
h4.sub{margin:18px 0 6px;font-family:var(--serif);font-weight:500;font-size:16px}
h4.sub small{color:var(--sandSecondary);font-family:var(--sans);font-size:12px}
.up{border:.5px solid var(--hair);border-radius:14px;padding:12px;margin:8px 0;background:rgba(242,236,225,.04);display:grid;gap:8px;justify-items:start}
.up.owned{border-color:rgba(52,191,166,.4)}
.up .tt{display:grid;gap:2px}.up .tt b{font-size:15px}.up .tt small{color:var(--ochreGold);font-size:12px}
.up p{margin:0;font-size:13.5px;line-height:1.5;color:#e6e0d4}
.up .ok{display:inline-flex;align-items:center;gap:6px;color:var(--lagoonTeal);font-size:13.5px}.up .ok svg{width:16px;height:16px}
.receipt{border:.5px solid rgba(52,191,166,.4);border-radius:14px;padding:12px;margin:8px 0;background:rgba(52,191,166,.07)}
.receipt h4{margin:0 0 8px;font-family:var(--serif);font-weight:500;font-size:16px}
.receipt .row{display:grid;grid-template-columns:12px 1fr;gap:10px;margin:8px 0;align-items:start}
.receipt .row i{width:12px;height:12px;border-radius:4px;margin-top:3px}
.receipt .row b{font-size:13.5px;display:block}.receipt .row small{color:var(--sandSecondary);font-size:12.5px;line-height:1.4}
.receipt .tot{display:flex;justify-content:space-between;gap:10px;margin-top:10px;padding-top:8px;border-top:.5px solid var(--hair);font-weight:600;font-size:14px;color:var(--ochreGold)}
.meters.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.proof div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.proof figure{margin:0}.proof img{width:100%;border-radius:8px;aspect-ratio:4/3;object-fit:cover}.proof figcaption{font-size:12px;color:var(--sandSecondary);margin-top:4px}
.k-photo .chips{position:absolute;left:50%;top:calc(var(--bar) + 26px + var(--safe-t));transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:min(92vw,720px)}
.k-photo .chip{padding:6px 12px;border-radius:999px;font-size:12.5px;background:rgba(11,42,54,.78);border:.5px solid var(--hairStrong);animation:kFade .3s}
.k-photo .chip.stamp{color:var(--ochreGold);border-color:rgba(230,173,71,.5)}.k-photo .chip.warn{color:var(--coralRed)}
.k-photo .lock{position:absolute;left:50%;top:38px;transform:translateX(-50%);border-radius:999px;padding:6px 14px;display:flex;align-items:center;gap:10px;font-size:13px}
.shutter-btn.near{animation:kNear 1.1s ease-in-out infinite}
@keyframes kNear{0%,100%{box-shadow:0 0 0 0 rgba(242,236,225,0)}50%{box-shadow:0 0 0 10px rgba(242,236,225,.35),0 0 22px 6px rgba(120,220,210,.55)}}
.k-photo.busy .ring{border-color:var(--ochreGold);box-shadow:0 0 26px rgba(240,190,90,.8);animation:kAF .45s ease-in-out infinite alternate}
@keyframes kAF{from{transform:translate(-50%,-50%) scale(1.25)}to{transform:translate(-50%,-50%) scale(.92)}}
.k-photo.busy .shutter{opacity:.55}
.k-photo .spot{position:absolute;inset:0;transition:background .25s;pointer-events:none}
.k-photo .ring{position:absolute;border:2px solid var(--sandCream);border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 18px rgba(255,244,214,.55);transition:left .2s,top .2s,width .2s,height .2s;pointer-events:none}
.k-photo .desc{position:absolute;left:50%;bottom:calc(102px + var(--safe-b));transform:translateX(-50%);max-width:min(80vw,460px);font-size:12.5px;line-height:1.35;text-align:center;padding:7px 12px;border-radius:12px;background:rgba(6,26,33,.65);color:var(--sandCream)}
.k-photo .lock i{width:70px;height:4px;border-radius:4px;background:rgba(242,236,225,.15);overflow:hidden}.k-photo .lock u{display:block;height:100%;background:var(--sandSecondary)}
.k-photo .lock.good u{background:var(--lagoonTeal)}
.stamps{display:grid;gap:6px;margin:6px 0 12px}.stamp{padding:8px 10px;border-radius:10px;background:rgba(230,173,71,.1);border-left:2px solid var(--ochreGold)}
.stamp b{font-size:13px;display:flex;justify-content:space-between;gap:8px}.stamp em{font-style:normal;color:var(--ochreGold)}.stamp small{display:block;color:var(--sandSecondary);font-size:12px;margin-top:2px}
.reffig{margin:0 0 14px}.reffig img{width:100%;border-radius:6px;aspect-ratio:4/3;object-fit:cover}.reffig figcaption{font-size:11.5px;color:var(--sandSecondary);margin-top:6px;line-height:1.4}.reffig a{color:var(--lagoonTeal)}
.behav{font-size:14px}
.k-lchip{position:absolute;left:calc(var(--edge) + var(--safe-l,0px) + 4px);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);display:flex;gap:10px;align-items:center;height:36px;padding:0 14px;border-radius:999px;font-size:13px;color:var(--sandPrimary)}
.k-lchip b{font-weight:600;color:var(--lagoonTeal)}.k-lchip.paused b{color:var(--ochreGold)}.k-lchip .num{font-variant-numeric:tabular-nums}
.k-quiz{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100% - 28px));border-radius:20px;padding:16px 18px;display:grid;gap:10px;z-index:6;animation:kMsg .4s cubic-bezier(.2,.8,.2,1)}
.k-quiz header{display:flex;justify-content:space-between;align-items:center}.k-quiz header small{color:var(--lagoonTeal);letter-spacing:.04em}
.k-quiz h4{margin:0;font-family:var(--serif);font-weight:500;font-size:20px;line-height:1.3}
.k-quiz .opts{display:grid;gap:8px}.k-quiz .opt{min-height:46px;text-align:left;padding:10px 14px;border-radius:14px;background:rgba(242,236,225,.08);border:.5px solid var(--hair);font-size:14px;display:flex;justify-content:space-between;gap:8px;align-items:center}
.k-quiz .opt.right{background:rgba(63,183,166,.28);border-color:var(--lagoonTeal)}.k-quiz .opt.wrong{background:rgba(232,118,90,.25)}.k-quiz .opt.dim{opacity:.55}
.k-quiz .why{margin:0;font-size:13px;line-height:1.5;color:var(--sandSecondary)}.k-quiz .why b{color:var(--sandPrimary)}
.k-lesson .goals{margin:0 0 10px;padding-left:18px;font-size:14px;line-height:1.5}.k-lesson .note{font-size:13px;color:var(--sandSecondary);line-height:1.5}.k-lesson .goals li{display:list-item;list-style:disc;padding:3px 0;border:0}
.k-lesson .phases{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 10px}.k-lesson .phases div{background:rgba(242,236,225,.06);border-radius:12px;padding:8px;display:grid;gap:2px;text-align:center}.k-lesson .phases b{color:var(--lagoonTeal)}.k-lesson .phases span{font-size:12px}
.k-lesson .card{border:.5px solid var(--hair);border-radius:14px;padding:12px 14px;margin:8px 0;background:rgba(242,236,225,.04)}.k-lesson .card h4{margin:0 0 6px;font-family:var(--serif);font-weight:500;font-size:17px}.k-lesson .card p{margin:4px 0;font-size:14px;line-height:1.5}
.k-lesson .lclock{display:grid;gap:8px}.k-lesson .lclock b{font-size:34px;font-family:var(--serif);font-weight:500;display:block}.k-lesson .lclock small{color:var(--lagoonTeal)}
.k-lesson .lclock .bar{display:flex;gap:4px}.k-lesson .lclock .bar i{height:6px;border-radius:3px;background:rgba(242,236,225,.12);overflow:hidden;position:relative}.k-lesson .lclock .bar i.on{background:rgba(63,183,166,.25)}.k-lesson .lclock .bar u{display:block;height:100%;background:var(--lagoonTeal)}
.k-lesson .task{display:flex;gap:10px;align-items:flex-start;margin:8px 0;font-size:14px;line-height:1.45}.k-lesson .task input{margin-top:3px;width:18px;height:18px}
.k-lesson .row{display:flex;gap:8px;margin-top:8px}.k-lesson .row.wrap{flex-wrap:wrap}
.k-lesson .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.k-lesson .stats div{background:rgba(242,236,225,.06);border-radius:12px;padding:8px;display:grid;gap:2px;text-align:center}.k-lesson .stats b{font-size:18px}.k-lesson .stats small{font-size:11px;color:var(--sandSecondary)}
.k-lesson .refl{display:grid;gap:4px;margin:8px 0;font-size:14px}.k-lesson textarea{width:100%;background:rgba(242,236,225,.07);border:.5px solid var(--hair);border-radius:10px;color:inherit;padding:8px;font:inherit;resize:vertical}
.k-report{display:none}

/* Handwerk-Look: matte Tonplatten statt Glas – leichtgewichtige Körnung ohne feTurbulence-Filter-CPU-Last */
:root{--sans:"Gill Sans","Avenir Next","Trebuchet MS","Segoe UI",Roboto,Arial,sans-serif;
  --grain:repeating-linear-gradient(135deg,rgba(255,255,255,.025) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(0,0,0,.03) 0 1px,transparent 1px 5px)}
.surf{background:var(--grain),#274548;background-blend-mode:soft-light,normal;border:2px solid #14292b;backdrop-filter:none;-webkit-backdrop-filter:none;
  box-shadow:0 4px 0 #0e1f21,0 12px 16px -10px rgba(0,0,0,.5)}
.surf::before{display:none}
.plaque,.dock,.capsule,.channel,.cargo,.menu{border-radius:12px!important}
.dock button,.menu button{border-radius:8px}
.depth{border-radius:16px}
.depth::after{background:linear-gradient(180deg,rgba(60,150,150,.18),rgba(6,30,34,.38));border-top:1px solid rgba(190,225,215,.35)}
.depth .stop.on .ic{background:#d6a443;color:#26200f;box-shadow:0 3px 0 #8a6521}
.depth .cursor{box-shadow:none;background:#d6a443}
.channel{font-style:normal;font-family:var(--sans);letter-spacing:.02em}
.channel .wave path{stroke:#c9bd9a}
.msg{background:var(--paper)!important;background-image:var(--grain)!important;border:1.5px solid var(--leather)!important;border-left:5px solid var(--brass)!important;box-shadow:0 8px 22px rgba(11,42,54,.32)!important;border-radius:10px!important;transform:none}
.msg.hint{border-left-color:var(--lagoonTeal)!important}
.msg p{color:var(--ink);font-style:normal;font-family:var(--serif);font-size:calc(var(--fs) - .5px)}
/* Einheitliche Linien-Icons in Buttons, Badges, Stickern und Dialogen */
.k-pill-btn svg,.k-name-badge svg,.k-dlg-who i svg,.k-dlg-foot i svg,.k-tip-ic svg,.k-btn.small svg,.ypin svg,.stk i svg,.mchip .xbtn svg{width:17px;height:17px;display:block;flex:none}
.k-pill-btn,.k-name-badge,.k-btn.small{display:inline-flex;align-items:center;justify-content:center;gap:7px}
.k-dlg-who i,.k-dlg-foot i,.k-tip-ic,.stk i,.ypin{display:inline-flex;align-items:center;justify-content:center}
.stk i svg{width:20px;height:20px;color:var(--ochreGold)}
.ypin svg{width:20px;height:20px;color:var(--ochreGold)}
.k-btn{border-radius:9px;background:#3b5d5f;border:2px solid #14292b;box-shadow:0 3px 0 #0e1f21;transition:transform .08s,box-shadow .08s}
.k-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #0e1f21}
.k-btn.primary{background:#d6a443;color:#26200f;border-color:#6b4d17;box-shadow:0 3px 0 #6b4d17}
.k-btn.small.on{background:#d6a443;color:#26200f;border-color:#6b4d17;box-shadow:0 3px 0 #6b4d17}
.cargo .g{border-radius:3px;background:rgba(0,0,0,.28)}
.cargo .g i{background:#c9bd9a;border-radius:2px}
.plaque .prog i{background:#d6a443}
.k-panel{border-radius:12px;background:var(--grain),#274548;border:2px solid #14292b;backdrop-filter:none;box-shadow:0 4px 0 #0e1f21,0 14px 20px -10px rgba(0,0,0,.5)}
.k-panel header{border-bottom:2px solid #14292b}
.k-panel header h3{font-weight:600;letter-spacing:.01em}

/* Fotomodus: Ausschnitt bleibt bedienbar (ziehen, zoomen), nur Bedienelemente fangen Berührungen */
.k-photo,.k-photo .frame,.k-photo .frame *{pointer-events:none!important}
.k-photo .top,.k-photo .controls,.k-photo .controls *{pointer-events:auto!important}
/* Fokus: Ballon = leichte Vignette mit unscharfem Rand, U-Boot = stärker; die Mitte bleibt scharf */
.focusfx{display:none}
.focusfx-tint{position:fixed;inset:0;pointer-events:none!important;opacity:0;transition:opacity .9s ease}
.focusfx-tint.air{opacity:1;background:radial-gradient(ellipse 70% 66% at 50% 52%,transparent 55%,rgba(18,28,26,.14) 100%)}
.focusfx-tint.underwater{opacity:1;background:radial-gradient(ellipse 68% 64% at 50% 52%,transparent 34%,rgba(4,30,44,.5) 100%)}
.hide-ui .focusfx,.hide-ui .focusfx-tint{display:none}
@media print{
  body *{visibility:hidden}.k-report,.k-report *{visibility:visible}
  .k-report{display:block;position:fixed;inset:0;background:#fff;color:#111;padding:24px;overflow:auto}
  .k-report h1{font-family:var(--serif);font-size:26px}.k-report .rg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.k-report img{width:100%;border-radius:4px}.k-report figcaption{font-size:11px}
}
@media (max-width:520px){.mchip small{display:none}.cargo .g{width:56px}}
@media (max-width:760px){
  .plaque span.reg{display:none}
  .capsule .lbl{display:none}
  .channel .txt{display:none}
  .channel{padding:0 14px}
}
@media (max-width:560px){
  .k-top{grid-template-columns:auto auto auto;justify-content:space-between;gap:8px}
  .plaque{padding:0 12px}
  .plaque .pct{display:none}
  .channel{padding:0 15px}
  .channel span,.channel .dash{display:none}
  .channel.idle::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ochreGold);box-shadow:0 0 0 3px rgba(230,173,71,.18)}
  .capsule > button,.capsule > .val{padding:0 11px}
}
@media (max-width:520px){
  .depth{width:calc(var(--ic) + 32px);padding:8px 6px}
  .depth .stop .lab{display:none}
  .dock button span{display:none}
}
/* Querformat auf kleinen Geräten: Skala etwas kompakter */
@media (max-height:520px){ :root{--stop:clamp(44px, 9vh, 58px)} .msg{width:min(460px,calc(100% - 220px))} }
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* Seekarte (Block 3): ruhig, Designbook-Tokens, responsiv für Hoch- & Querformat */
.k-map{width:min(820px,calc(100% - 28px));max-height:calc(100% - 28px)}.k-map .body{padding-bottom:12px}
.k-map-grid{display:grid;grid-template-columns:minmax(0,1fr) 232px;gap:14px;align-items:start}
.k-map-main{min-width:0}
.k-map-side{display:flex;flex-direction:column;gap:10px;min-width:0}
.k-map .mapctl{display:flex;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap}
.k-map .seg{display:inline-flex;border-radius:12px;overflow:hidden;border:1px solid var(--hairStrong);background:var(--petrolDeep)}
.k-map .seg button{padding:8px 12px;min-height:40px;font-size:13px;color:var(--sandSecondary);background:transparent;min-width:40px;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:background .18s,color .18s}
.k-map .seg button svg{width:16px;height:16px}
.k-map .seg button+button{border-left:1px solid var(--hair)}
.k-map .seg button.on{background:var(--lagoonTeal);color:var(--petrolDeep);font-weight:600}
.k-map .seg button:hover:not(.on){background:var(--petrolMuted);color:var(--sandCream)}
.k-map .mapwrap{border-radius:16px;border:1px solid var(--hairStrong);box-shadow:0 12px 26px rgba(11,42,54,.45),inset 0 0 0 1px var(--hair);overflow:hidden;background:var(--petrolDeep);aspect-ratio:1;touch-action:none;width:min(100%,56vh);margin:0 auto}
.k-map canvas{display:block;width:100%;height:100%;cursor:crosshair}
.k-map .maplegend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px;list-style:none;padding:8px 10px;margin:0;border-radius:12px;background:rgba(11,42,54,.55);border:1px solid var(--hair);font-size:12px;color:var(--sandCream)}
.k-map .maplegend li{display:flex;align-items:center;gap:6px}
.k-map .ml-ic{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--petrolDeep);border:1px solid var(--hairStrong)}
.k-map .ml-ic svg{width:12px;height:12px}
.k-map .ml-ic.coral{color:var(--coralRed);border-color:rgba(232,106,88,.5)}
.k-map .ml-ic.gold{color:var(--ochreGold);border-color:rgba(230,173,71,.5)}
.k-map .ml-ic.teal{color:var(--lagoonTeal);border-color:rgba(52,191,166,.5)}
.k-map .mapqual{display:flex;justify-content:space-between;gap:6px;padding:6px 10px;border-radius:10px;background:rgba(11,42,54,.42);border:1px solid var(--hair);font-size:11.5px;color:var(--sandSecondary)}
.k-map .mapqual span{display:flex;align-items:center;gap:5px}
.k-map .mapqual i{display:inline-block;width:9px;height:9px;border-radius:50%}
.k-map .mapsecs{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow-y:auto;padding-right:2px}
.k-map .secrow{display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:9px;background:rgba(11,42,54,.45);border:1px solid var(--hair);font-size:12px;text-align:left;color:var(--sandCream);min-height:40px}
.k-map .secrow-main{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) auto 46px auto;align-items:center;gap:6px;padding:4px 2px;text-align:left;color:inherit;cursor:pointer}
.k-map .secrow-schutz{flex:none;font-size:11.5px;padding:0 8px;color:var(--lagoonTeal);font-weight:600}
.k-funk{position:absolute;z-index:30;top:calc(8px + var(--safe-t));left:50%;transform:translateX(-50%);width:min(440px,calc(100% - 720px));display:flex;align-items:flex-start;border-radius:16px;color:var(--sandCream);box-shadow:0 8px 22px rgba(4,18,24,.35);animation:kFunkIn .35s cubic-bezier(.2,.8,.2,1) both;pointer-events:auto}
@keyframes kFunkIn{from{opacity:0;margin-top:-26px}to{opacity:1;margin-top:0}}
.k-funk .k-funk-tx{all:unset;box-sizing:border-box;flex:1;min-width:0;cursor:pointer;display:flex;gap:10px;align-items:flex-start;padding:9px 2px 11px 11px}
.k-funk .k-funk-tx:focus-visible{outline:2px solid #e6ad47;outline-offset:-3px;border-radius:14px}
.k-funk-ic{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(95,212,192,.16);color:#7fe3d2}.k-funk-ic svg{width:19px;height:19px}
.k-funk.wichtig .k-funk-ic{background:rgba(230,173,71,.2);color:#f2c46a}
.k-funk-in{min-width:0;display:grid;gap:2px;font-size:14px;line-height:1.36}.k-funk-in b{font-weight:700;margin-right:6px}.k-funk-in em{font-style:normal;opacity:.85}
.k-funk-in small{display:flex;align-items:center;gap:3px;font-size:11.5px;letter-spacing:.02em;color:#7fe3d2}.k-funk.wichtig .k-funk-in small{color:#f2c46a}
.k-funk-in small i{width:2.5px;border-radius:2px;background:currentColor;height:5px;animation:kFunkP 1s ease-in-out 5 alternate}.k-funk-in small i:first-of-type{margin-left:5px}.k-funk-in small i:nth-of-type(2){animation-delay:.2s;height:8px}.k-funk-in small i:nth-of-type(3){animation-delay:.4s;height:6px}
@keyframes kFunkP{from{transform:scaleY(.5)}to{transform:scaleY(1.25)}}
.k-funk-zu{all:unset;box-sizing:border-box;cursor:pointer;flex:none;width:44px;height:44px;display:grid;place-items:center;font-size:22px;line-height:1;opacity:.75;color:var(--sandCream)}.k-funk-zu:focus-visible{outline:2px solid #e6ad47;outline-offset:-4px;border-radius:12px}
.k-funk-knopf{position:absolute;z-index:22;top:calc(var(--edge) + var(--safe-t) + 72px);right:calc(var(--edge) + var(--safe-r));width:44px;height:44px;border:0;border-radius:50%;display:grid;place-items:center;color:#7fe3d2;cursor:pointer;pointer-events:auto}.k-funk-knopf svg{width:20px;height:20px}.k-funk-knopf .neu{position:absolute;top:3px;right:3px;width:10px;height:10px;border-radius:50%;background:#e6ad47}
.k-funk-hinten{position:absolute;inset:0;z-index:39;pointer-events:auto}
.k-funk-liste{position:absolute;z-index:40;top:calc(8px + var(--safe-t));left:50%;transform:translateX(-50%);width:min(460px,calc(100% - 20px));max-height:min(62vh,560px);display:flex;flex-direction:column;border-radius:18px;color:var(--sandCream);pointer-events:auto;box-shadow:0 14px 40px rgba(4,18,24,.5);animation:kFunkIn .28s cubic-bezier(.2,.8,.2,1) both}
.k-funk-liste header{display:flex;align-items:center;gap:10px;padding:8px 4px 8px 12px;border-bottom:1px solid rgba(242,236,225,.12)}.k-funk-liste header b{flex:1;font-size:17px}
.k-funk-liste ol{list-style:none;margin:0;padding:4px 14px 14px;overflow:auto;overscroll-behavior:contain}.k-funk-liste li{padding:9px 0 9px 12px;border-left:3px solid rgba(95,212,192,.35);margin-top:8px}.k-funk-liste li.wichtig{border-left-color:#e6ad47}.k-funk-liste li small{font-size:11.5px;opacity:.7}.k-funk-liste li p{margin:1px 0 0;font-size:14px;line-height:1.4}.k-funk-liste li b{margin-right:6px}
.k-blick{position:absolute;z-index:29;left:50%;bottom:24%;transform:translateX(-50%);max-width:calc(100% - 32px);padding:10px 18px;border-radius:14px;background:rgba(8,34,42,.82);color:#f2ece1;display:grid;gap:1px;text-align:center;font-size:16px;pointer-events:none;animation:kFunkIn .4s both}.k-blick small{color:#7fe3d2;font-size:12px}
@media (max-width:1079px){.k-funk{left:var(--edge);right:calc(var(--edge) + var(--bar) + 10px);width:auto;transform:none}}
@media (max-width:640px){.schlank .r15-we{top:calc(var(--edge) + var(--safe-t) + 78px)!important;right:auto;left:calc(var(--edge) + var(--safe-l));transform:none;width:min(280px,calc(100% - 84px))}}
@media (prefers-reduced-motion:reduce){.k-funk,.k-funk-liste,.k-blick,.k-funk-in small i{animation:none}}
.umschlag .k-funk,.umschlag .k-funk-knopf{display:none}
.k-name-lab{font-size:14px;color:var(--sandCream);margin-bottom:-4px}.k-namewrap.tippt{align-items:flex-start;padding-top:calc(16px + var(--safe-t))}
.k-ui .cargo.ringmode{padding:7px 12px 7px 8px;gap:10px}.k-ui .cargo.ringmode .cring,.k-ui .cargo.ringmode .cring svg:first-child{width:44px;height:44px}.k-ui .cargo.ringmode .cring svg:last-child{width:20px;height:20px}
@media (max-width:640px){.k-ui .cargo.ringmode{gap:6px;padding-right:8px}.k-ui .cargo.ringmode .k-btn.small{padding-left:10px;padding-right:10px;gap:5px}}
.cargo .ctx{display:grid;line-height:1.1}.cargo .ctx small{font-size:12px;opacity:.8}.cargo .ctx b{font-size:18px}
.k-ui.quiet .cargo.surf{opacity:1}.cargo.neu .cring{animation:kFrachtNeu .6s cubic-bezier(.2,.8,.2,1)}@keyframes kFrachtNeu{40%{transform:scale(1.18)}}
@media (prefers-reduced-motion:reduce){.cargo.neu .cring{animation:none}}
.k-stand{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:10px}.k-stand small{flex:1 0 100%;text-align:center;font-size:13px;color:#f2ece1;opacity:.85}
.secrow{flex-wrap:wrap}.secauftrag{flex:1 0 100%;display:flex;flex-wrap:wrap;gap:2px 12px;padding:0 4px 5px;font-size:12.5px;color:var(--sandSecondary)}.secauftrag b{color:var(--lagoonTeal);font-weight:600}.secfehlt{flex:1 0 100%;margin:2px 0 8px;padding:8px 12px;list-style:none;font-size:14px;line-height:1.5;background:rgba(6,26,33,.35);border-radius:10px}.secfehlt li{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.secfehlt small{color:#e6ad47;margin-left:auto}.secfehlt small.da{color:#5fd4c0}
.k-map .secrow-go{flex:none;height:32px;padding:0 9px;font-size:11.5px}
.k-map .secrow.cur{border-color:var(--lagoonTeal);background:rgba(52,191,166,.12)}
.k-map .secname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.k-map .sectier{font-size:10.5px;color:var(--sandSecondary)}
.k-map .secbar{height:5px;border-radius:99px;background:rgba(242,236,225,.12);overflow:hidden}
.k-map .secbar i{display:block;height:100%;border-radius:99px}
.k-map .secpct{font-size:11px;color:var(--sandSecondary);min-width:30px;text-align:right}
.k-map .maphint{display:block;color:var(--sandSecondary);font-size:11.5px;margin-top:2px}
@media (max-width:740px),(orientation:portrait){
  .k-map{width:min(540px,calc(100% - 20px))}
  .k-map-grid{grid-template-columns:1fr;gap:10px}
  .k-map .mapwrap{width:min(100%,44vh)}
  .k-map .maplegend{grid-template-columns:repeat(3,minmax(0,1fr))}
  .k-map .mapsecs{max-height:110px}
}
@media (max-height:520px) and (orientation:landscape){
  .k-map{width:min(860px,calc(100% - 16px));top:8px!important;bottom:8px!important;max-height:calc(100% - 16px)}
  .k-map-grid{grid-template-columns:minmax(0,1fr) 200px}
  .k-map-main{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start}
  .k-map .mapctl{flex-direction:column;justify-content:flex-start;margin:0}
  .k-map .seg-icons{display:grid;grid-template-columns:1fr 1fr}
  .k-map .mapwrap{width:min(100%,calc(100vh - 112px))}
}
.k-dev{position:fixed;right:calc(var(--edge) + var(--safe-r,0px));top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);width:250px;opacity:.94;z-index:7;display:grid;gap:4px;padding:8px 10px;border-radius:12px;background:rgba(20,41,43,.88);border:2px solid #14292b;font-size:12px}
.k-dev b{font-size:16px}.k-dev .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.k-dev .bar i{display:block;height:100%}
.k-dev small{opacity:.8}.k-dev .devhead{display:flex;justify-content:space-between;align-items:baseline}.k-dev .devgraph{width:100%;height:84px;display:block;border-radius:6px;background:rgba(0,0,0,.22)}

.k-job{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 124px);z-index:6;min-width:220px;padding:9px 14px;border-radius:14px;display:grid;gap:6px;font-size:13px;text-align:center}
.k-job .bar{height:7px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}.k-job .bar i{display:block;height:100%;background:#a8f090;transition:width .2s}

.goal{position:fixed;left:0;top:0;z-index:3;display:block;width:0;height:0;padding:0;border:0;background:none;color:#fff3cf;pointer-events:none;will-change:transform}
.goal .pin,.goal .edge{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;pointer-events:auto;cursor:pointer}
.goal .pin{transform:translate(-50%,-100%);animation:goalBob 1.3s ease-in-out infinite}
.goal .pin svg{width:26px;height:34px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}
.goal{--gc:#ffd470;transition:opacity .4s}.goal.l-underwater{opacity:.68}
.goal .pin path{fill:var(--gc);stroke:#14292b;stroke-width:1.6}.goal .pin circle{fill:#14292b}
.goal .pin b,.goal .edge b{margin-top:1px;padding:1px 7px;border-radius:999px;background:rgba(20,41,43,.78);box-shadow:inset 0 0 0 1px var(--gc);font-size:11px;font-weight:700;letter-spacing:.02em;white-space:nowrap}
.goal .pin b{position:absolute;top:-17px;left:50%;transform:translateX(-50%)}
.goal .edge{transform:translate(-50%,-50%)}
.goal .arrow{width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:22px solid var(--gc);filter:drop-shadow(0 0 5px rgba(0,0,0,.6));transform:rotate(var(--ang,0rad))}
/* Eine Akzentfarbe (Gold) für Fahrzeuge in der Leiste und alle Auftragsziele; unter Wasser etwas transparenter */
.depth .stop,.depth .gmark{--lc:#ffd470}.depth .gmark.l-underwater{opacity:.7}
.depth .stop .ic{color:var(--sandSecondary)}
.depth .stop.on .ic{background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--lc) 70%,#fff),var(--lc) 62%,color-mix(in srgb,var(--lc) 70%,#14292b));color:var(--petrolDeep)}
.depth .stop.tgt:not(.on) .ic{box-shadow:0 0 0 2px var(--lc),0 0 10px color-mix(in srgb,var(--lc) 60%,transparent);animation:kTgt 1.6s ease-in-out infinite}
.depth .gmark{position:absolute;right:-1px;width:0;height:0;border-top:7px solid transparent;border-bottom:7px solid transparent;border-right:9px solid var(--lc);filter:drop-shadow(0 0 4px color-mix(in srgb,var(--lc) 70%,transparent));transition:top .5s cubic-bezier(.4,0,.2,1)}
@keyframes kTgt{0%,100%{opacity:.75}50%{opacity:1}}
@keyframes goalBob{0%,100%{transform:translate(-50%,-100%)}50%{transform:translate(-50%,calc(-100% - 5px))}}

/* ---- Ladebildschirm: gebleichtes Riff, das unter Sonnenstrahlen wieder Farbe bekommt ---- */
.k-load{overflow:hidden;background:linear-gradient(180deg,#2d8a96 0%,#1b6377 34%,#0f3f52 72%,#0b2a36 100%);transition:opacity 1s ease}
.k-load .box{position:relative;z-index:3;margin-top:-14vh}
.k-load .logo{width:84px;height:84px;border-radius:22px;margin-bottom:14px;box-shadow:0 6px 0 #0e1f21,0 14px 24px -8px rgba(0,0,0,.5)}
.k-load .bar{width:min(260px,70vw)}
.k-load .bar i{width:0;animation:none;transform:none;transition:width .5s ease;border-radius:3px;background:linear-gradient(90deg,#e6ad47,#34bfa6)}
.k-load .rays{position:absolute;inset:-10% -10% 30% -10%;z-index:1;pointer-events:none;opacity:calc(.35 + var(--p,0) * .65);transform-origin:50% -10%}
.k-load .rays i{position:absolute;top:-10%;height:130%;width:14%;background:linear-gradient(180deg,rgba(255,236,170,.55),rgba(255,236,170,0) 85%);transform-origin:50% 0;filter:blur(3px);animation:kRay 7s ease-in-out infinite alternate}
.k-load .rays i:nth-child(1){left:6%;rotate:16deg}.k-load .rays i:nth-child(2){left:26%;rotate:7deg;width:9%;animation-delay:-2s}
.k-load .rays i:nth-child(3){left:44%;rotate:-1deg;width:18%;animation-delay:-4s}.k-load .rays i:nth-child(4){left:66%;rotate:-9deg;width:10%;animation-delay:-1s}
.k-load .rays i:nth-child(5){left:82%;rotate:-17deg;animation-delay:-3s}
.k-load .motes{position:absolute;inset:0;z-index:2;pointer-events:none}
.k-load .motes b{position:absolute;bottom:-4%;width:5px;height:5px;border-radius:50%;background:rgba(255,244,214,.55);animation:kMote linear infinite}
.k-load .reef{position:absolute;left:0;right:0;bottom:calc(5vh - 6px);z-index:2;display:flex;justify-content:center;align-items:flex-end;gap:clamp(0px,1.6vw,18px);padding:0 2vw}
.k-load .coral{flex:0 1 auto;max-width:13vw;height:auto;overflow:visible;filter:drop-shadow(0 4px 0 rgba(8,28,36,.55))}
.k-load .coral .bl{opacity:1}
.k-load .coral .co{transition:opacity .6s ease}
.k-load .sand{position:absolute;left:-5%;right:-5%;bottom:-8px;height:calc(5vh + 14px);z-index:2;background:linear-gradient(180deg,#d9c79b,#b9a273);border-radius:50% 50% 0 0/40% 40% 0 0;box-shadow:0 -4px 0 #e6d6ad inset}
@keyframes kRay{0%{opacity:.55;transform:skewX(-3deg)}100%{opacity:1;transform:skewX(4deg)}}
@keyframes kMote{0%{transform:translate(0,0);opacity:0}15%{opacity:.8}100%{transform:translate(18px,-105vh);opacity:0}}
@media (max-height:480px){.k-load .logo{display:none}.k-load .box{margin-top:-8vh}.k-load p{display:none}.k-load h1{font-size:30px}}

/* ---- Start- und Hauptmenü ---- */
.k-menu{position:fixed;inset:0;z-index:11;display:grid;place-items:center;padding:calc(12px + var(--safe-t)) 12px calc(12px + var(--safe-b));background:rgba(8,30,38,.5);animation:kFade .5s}
.k-menu.title{background:linear-gradient(180deg,rgba(8,30,38,.25),rgba(8,30,38,.62))}
.k-menu .sheet{width:min(560px,100%);max-height:100%;overflow:auto;padding:18px 20px 20px;border-radius:18px!important;display:grid;gap:12px;position:relative}
.k-menu header{display:flex;align-items:center;gap:14px}
.k-menu header img{width:64px;height:64px;border-radius:16px;box-shadow:0 4px 0 #0e1f21}
.k-menu h2{margin:0;font-family:var(--serif);font-weight:500;font-size:28px;line-height:1.1}
.k-menu header small{color:var(--sandSecondary);font-size:13px}
.k-menu h3{margin:4px 0 0;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--ochreGold);font-weight:600}
.k-menu .x{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:rgba(242,236,225,.09)}
.k-menu .x svg{width:18px;height:18px}
.k-menu .go{background:var(--lagoonTeal);color:var(--petrolDeep);font-weight:700;font-size:17px;height:54px;border-radius:14px;box-shadow:0 4px 0 #1b7a6a}
.k-menu .go:active{transform:translateY(2px);box-shadow:0 2px 0 #1b7a6a}
.k-menu .wgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.k-menu .wcard{position:relative;display:grid;gap:3px;align-content:start;text-align:left;padding:12px;border-radius:12px;background:rgba(242,236,225,.07);border:2px solid transparent;color:inherit;min-height:112px}
.k-menu .wcard b{font-family:var(--serif);font-weight:500;font-size:16px}.k-menu .wcard span{font-size:12px;color:var(--ochreGold)}
.k-menu .wcard small{font-size:11.5px;line-height:1.35;color:var(--sandSecondary)}
.k-menu .wcard.on{border-color:var(--lagoonTeal);background:rgba(52,191,166,.14)}
.k-menu .wcard em{position:absolute;top:8px;right:8px;font-style:normal;font-size:10.5px;color:var(--lagoonTeal)}
.k-menu .row{display:flex;gap:8px;flex-wrap:wrap}.k-menu .row .k-btn{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;padding-inline:10px;white-space:nowrap}
.k-menu .row svg{width:18px;height:18px;color:var(--ochreGold)}
.k-menu .row.set{justify-content:space-between;align-items:center;font-size:14px;padding:2px 2px}
.k-menu .row.set small{display:block;color:var(--sandSecondary);font-size:11.5px}
.k-menu .row.set .seg{margin:0}.k-menu .row.set .k-btn{flex:none;min-width:64px}
.k-menu .about{justify-self:start;font-size:12.5px;color:var(--sandSecondary);text-decoration:underline;padding:4px 2px}
.k-menu .aboutp{margin:0;font-size:13px;line-height:1.5;color:var(--sandSecondary)}
@media (max-width:560px){.k-menu .wgrid{grid-template-columns:1fr}.k-menu .wcard{min-height:0}}
@media (max-height:520px){.k-menu .sheet{padding:12px 14px;gap:8px}.k-menu header img{width:44px;height:44px}.k-menu h2{font-size:22px}.k-menu .wcard small{display:none}.k-menu .wcard{min-height:0}}

/* ---- Schlankes HUD ---- */
.k-top{grid-template-columns:minmax(0,1fr) auto auto!important}
.k-top .lhs{display:flex;gap:8px;min-width:0;justify-self:start;max-width:100%}
.menubtn{width:var(--bar);height:var(--bar);flex:none;display:grid;place-items:center;border-radius:12px!important}
.menubtn svg{width:20px;height:20px;color:var(--ochreGold)}
.k-more{position:absolute;left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 14px);padding:6px;display:grid;gap:2px;min-width:210px;border-radius:12px!important;z-index:6}
.k-more button{display:flex;align-items:center;gap:12px;height:44px;padding:0 12px;border-radius:8px;font-size:var(--fs);color:inherit;text-align:left}
.k-more button:hover,.k-more button[aria-pressed="false"]{background:rgba(242,236,225,.06)}
.k-more svg{width:18px;height:18px;color:var(--ochreGold)}.k-more em{margin-left:auto;font-style:normal;color:var(--sandSecondary);font-size:12px}

/* ---- Luft, Lupe, Quellen ---- */
@media (max-width:640px){.airpill span{display:none}}
.airpill{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 10px);display:flex;align-items:center;gap:8px;padding:0 14px;height:var(--bar);border-radius:12px!important;font-size:13px;overflow:hidden;z-index:3}
.airpill svg{width:18px;height:18px;color:var(--ochreGold)}.airpill b{color:var(--ochreGold)}
.airpill i{position:absolute;left:0;bottom:0;height:3px;width:var(--q);background:linear-gradient(90deg,#c0553a,#e6ad47,#34bfa6)}
.lupe-dim{position:absolute;inset:0;z-index:7;background:radial-gradient(60% 50% at 50% 55%,rgba(6,22,28,0) 0%,rgba(6,22,28,.55) 100%);animation:kFade .5s}
.lupe{position:absolute;z-index:8;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;padding:16px;border-radius:16px!important;display:grid;grid-template-columns:150px 1fr;gap:14px;animation:lupeIn .45s cubic-bezier(.2,1.2,.4,1)}
.lupe .k-x{position:absolute;top:8px;right:8px}
.lupe .vis{position:relative;align-self:start;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#e8f1ee,#9db6b3);border:4px solid #14292b;box-shadow:inset 0 0 22px rgba(0,0,0,.35);overflow:hidden;display:grid;place-items:center}
.lupe .vis svg{width:130%;height:auto}
.particle .float{animation:pFloat 4s ease-in-out infinite;transform-origin:100px 70px}
.particle .jig{animation:pJig 2.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.lupe h4{margin:2px 0 6px;font-family:var(--serif);font-weight:500;font-size:22px}.lupe h4 i{font-style:normal;color:var(--ochreGold);font-size:15px;margin-left:6px}
.lupe small{color:var(--sandSecondary);font-size:11.5px;letter-spacing:.04em}
.lupe p{margin:4px 0;font-size:13.5px;line-height:1.45}.lupe p b{color:var(--ochreGold)}
.lupe .k-btn{margin-top:6px}
@media (max-width:520px){.lupe{grid-template-columns:1fr}.lupe .vis{width:120px;justify-self:center}}


/* ---- Tutorial & Würfel ---- */
.k-tut{position:fixed;inset:0;z-index:12;display:grid;place-items:center;padding:calc(10px + var(--safe-t)) 10px calc(10px + var(--safe-b));background:rgba(8,30,38,.62);animation:kFade .35s}
.k-tut .sheet{position:relative;width:min(560px,100%);max-height:100%;overflow:auto;padding:18px 18px 14px;border-radius:18px!important;display:grid;gap:10px;justify-items:center;text-align:center}
.k-tut .x{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(242,236,225,.08)}
.k-tut .x svg{width:18px;height:18px}
.k-tut .eyebrow{color:var(--ochreGold);letter-spacing:.14em;text-transform:uppercase;font-size:11px}
.k-tut h2{margin:0;font-family:var(--serif);font-weight:500;font-size:clamp(22px,5vw,28px)}
.k-tut .lead{margin:0;max-width:46ch;font-size:14px;line-height:1.5;color:var(--sandSecondary)}
.k-tut .ticon{display:flex;gap:10px;color:var(--ochreGold);padding:14px 20px;border-radius:20px;background:rgba(242,236,225,.07)}.k-tut .ticon svg{width:44px;height:44px}
.k-tut .ttips{list-style:none;margin:0;padding:0;display:grid;gap:6px;text-align:left;font-size:13.5px}.k-tut .ttips li{display:flex;gap:8px;align-items:flex-start}.k-tut .ttips svg{width:16px;height:16px;flex:none;margin-top:2px;color:var(--lagoonTeal)}
.k-tut .tnav{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin-top:6px}
.k-tut .dots{display:flex;gap:6px}.k-tut .dots i{width:7px;height:7px;border-radius:50%;background:rgba(242,236,225,.22);transition:all .25s}.k-tut .dots i.done{background:var(--lagoonTeal)}.k-tut .dots i.on{background:var(--ochreGold);width:20px;border-radius:4px}
.k-tut .k-btn.dim{opacity:.7}
.tcube-wrap{position:relative;width:100%;display:grid;justify-items:center;gap:8px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;filter:saturate(calc(.55 + var(--h)*.6))}
.tcube-wrap:active{cursor:grabbing}
.tcube-wrap{perspective:900px;padding-top:34px}
.tcube{position:relative;width:var(--S);height:var(--S);margin:46px 0 78px;transform-style:preserve-3d}
.tf{position:absolute;inset:0;backface-visibility:hidden;border:2px solid #14292b;border-radius:6px;overflow:hidden;box-shadow:inset 0 0 0 2px rgba(255,255,255,.08)}
.tf.top{transform:rotateX(90deg) translateZ(calc(var(--S)/2))}
.tf.front{transform:translateZ(calc(var(--S)/2))}.tf.back{transform:rotateY(180deg) translateZ(calc(var(--S)/2))}
.tf.right{transform:rotateY(90deg) translateZ(calc(var(--S)/2))}.tf.left{transform:rotateY(-90deg) translateZ(calc(var(--S)/2))}
.tface{width:100%;height:100%;display:block}
.tact{cursor:pointer;outline:none}.tact:focus-visible circle:last-child{stroke:var(--ochreGold);stroke-width:2}
.tring{fill:none;stroke:#fff;stroke-width:2;stroke-dasharray:4 5;opacity:.85;transform-box:fill-box;transform-origin:center;animation:tRing 1.6s ease-in-out infinite}
.tact.ok .tring{display:none}
.tbob{animation:tBob 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.tfish{animation:tSwim 4s ease-in-out infinite alternate}
.tsmoke{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;transform-style:preserve-3d}
.tsmoke b{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#58514a,#1d1915);opacity:0;animation:tSmoke 4.5s ease-out infinite}
.tsmoke b.steam{background:radial-gradient(circle at 40% 35%,#fff,#d9e3e0);animation-duration:6s}
.theat{position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,rgba(255,150,60,.5),transparent);pointer-events:none;transition:opacity .6s;mix-blend-mode:screen}
.tmeters{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(360px,100%)}
.tm small{display:block;text-align:left;font-size:11px;color:var(--sandSecondary);margin-bottom:3px}.tm div{height:7px;border-radius:4px;background:rgba(242,236,225,.12);overflow:hidden}.tm i{display:block;height:100%;transition:width .5s,background .5s}
.tstate{font-family:var(--serif);font-size:18px;color:var(--sandCream);display:flex;gap:10px;align-items:baseline}.tstate b{color:var(--ochreGold);font-size:16px}
.thint{margin:0;font-size:13px;color:var(--sandSecondary);min-height:2.6em;max-width:40ch}
@keyframes tRing{0%,100%{transform:scale(.88);opacity:.9}50%{transform:scale(1.12);opacity:.4}}
@keyframes tBob{0%,100%{transform:translateY(-1.5px) rotate(-6deg)}50%{transform:translateY(2px) rotate(6deg)}}
@keyframes tSwim{0%{transform:translateX(-10px)}100%{transform:translateX(10px)}}
@keyframes tSmoke{0%{opacity:0;transform:translate(0,0) scale(.5)}15%{opacity:.85}100%{opacity:0;transform:translate(14px,-86px) scale(2.1)}}
@media (max-height:640px){.tcube{margin:30px 0 24px}.tcube-wrap{padding-top:10px}}
@media (prefers-reduced-motion:reduce){.tring,.tbob,.tfish,.tsmoke b{animation:none}}

/* ---- Ereignisse (Wetter-Katastrophen) ---- */
.ping{position:relative}.ping::after{content:'';position:absolute;top:6px;right:6px;width:9px;height:9px;border-radius:50%;background:var(--ochreGold);box-shadow:0 0 0 0 rgba(230,173,71,.7);animation:kPing 1.8s infinite}
@keyframes kPing{70%{box-shadow:0 0 0 10px rgba(230,173,71,0)}100%{box-shadow:0 0 0 0 rgba(230,173,71,0)}}
.evfx{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:var(--evk,0)}
.evfx.heat{background:radial-gradient(120% 90% at 50% 0%,rgba(255,170,60,.34),rgba(255,110,40,.12) 55%,rgba(255,90,30,.22));mix-blend-mode:soft-light;animation:evShim 3.6s ease-in-out infinite alternate}
.evfx.aurora{background:linear-gradient(180deg,rgba(60,255,160,.30) 0%,rgba(140,80,240,.20) 22%,rgba(0,0,0,0) 48%),radial-gradient(60% 30% at 30% 0%,rgba(80,255,180,.28),transparent);mix-blend-mode:screen;animation:evAur 5s ease-in-out infinite alternate}
@keyframes evAur{0%{filter:hue-rotate(0)}100%{filter:hue-rotate(40deg) brightness(1.2)}}
.evfx.flood{background:linear-gradient(180deg,rgba(90,100,110,.28),rgba(110,84,56,.24));mix-blend-mode:multiply}
@keyframes evShim{0%{filter:blur(0)}100%{filter:blur(1.5px) saturate(1.2)}}
.evchip{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 8px);display:flex;align-items:center;gap:10px;padding:6px 10px 9px 6px;border-radius:14px!important;z-index:3;max-width:calc(100% - 24px);overflow:hidden;animation:kFade .4s}
.evchip{transition:top .35s ease,padding .25s ease}.evchip.air-low{top:calc(var(--edge) + var(--safe-t) + var(--bar) * 2 + 18px)}.evchip.low{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 128px)}.evchip.uw-compact{padding:5px 11px 5px 7px;gap:7px;max-width:220px;border-radius:999px!important;top:calc(var(--edge) + var(--safe-t) + var(--bar) + 46px)}.evchip.uw-compact .ic{width:24px;height:24px;border-radius:50%}.evchip.uw-compact .ic svg{width:14px;height:14px}.evchip.uw-compact .tx b{font-size:12px}
.evchip .ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:rgba(242,236,225,.08);color:var(--ochreGold);flex:none}
.evchip .ic svg,.evcard .ei svg{width:22px;height:22px}
.evchip .tx{display:grid;gap:1px;min-width:0;flex:1 1 auto;cursor:pointer}.evchip .k-btn{flex:none;white-space:nowrap;width:auto;min-width:0}.evchip .tx b{font-size:13.5px}.evchip .tx small{color:var(--sandSecondary);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.evchip i{position:absolute;left:0;bottom:0;height:3px;background:linear-gradient(90deg,#e6ad47,#c0553a);transition:width .4s linear}
.evchip.ev-noise i,.evchip.ev-aurora i{background:linear-gradient(90deg,#34bfa6,#8a6fe0)}
.evcard{position:absolute;z-index:8;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;padding:16px;border-radius:16px!important;animation:lupeIn .45s cubic-bezier(.2,1.2,.4,1)}
.evcard .k-x{position:absolute;top:8px;right:8px}
.evcard h4{display:flex;align-items:center;gap:10px;margin:2px 0 8px;font-family:var(--serif);font-weight:500;font-size:22px}.evcard .ei{color:var(--ochreGold);display:grid}
.evcard small{color:var(--sandSecondary);font-size:11.5px;letter-spacing:.04em}
.evcard p,.why .evq p{margin:4px 0;font-size:13.5px;line-height:1.45}.evcard h5,.evq h5{margin:10px 0 2px;color:var(--ochreGold);font-size:12px;letter-spacing:.05em;text-transform:uppercase}
.evq{display:grid;gap:6px;margin-top:6px}.evq .k-btn{justify-content:flex-start;text-align:left;height:auto;min-height:36px;padding:6px 12px;white-space:normal}
.evq .k-btn.ok{background:rgba(52,191,166,.3)}.evq .k-btn.bad{background:rgba(192,85,58,.3)}.evq .ex{color:var(--sandSecondary)}
.evdev{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
@media (max-width:640px){.evchip{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 6px)}}
@keyframes lupeIn{0%{opacity:0;transform:translate(-50%,-46%) scale(.9)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}
@keyframes pFloat{0%,100%{transform:translateY(-4px) rotate(-3deg)}50%{transform:translateY(5px) rotate(3deg)}}
@keyframes pJig{0%{transform:translate(-2px,1px) scale(.97)}100%{transform:translate(2px,-1px) scale(1.04)}}
.srccard{position:absolute;z-index:8;left:50%;bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 18px);transform:translateX(-50%);width:min(440px,calc(100% - 24px));max-height:60%;overflow:auto;padding:14px 16px;border-radius:16px!important;animation:kFade .3s}
.srccard .k-x{position:absolute;top:8px;right:8px}
.srccard h4{margin:2px 0 6px;font-family:var(--serif);font-weight:500;font-size:20px}.srccard small{color:var(--ochreGold);font-size:11.5px;letter-spacing:.08em;text-transform:uppercase}
.srccard p{margin:4px 0;font-size:13.5px;line-height:1.45}.srccard p.ok{color:var(--lagoonTeal)}.srccard p.ok svg{width:16px;height:16px;vertical-align:-3px}
.srcs{margin-top:8px}.srcs h5{margin:0 0 4px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--sandSecondary)}
.srcs ul{margin:0;padding-left:18px;font-size:12.5px;line-height:1.5}.srcs a{color:var(--lagoonTeal);text-decoration:underline;-webkit-user-select:text;user-select:text}
.aqi{display:grid;gap:6px;padding:10px 12px;border-radius:12px;background:rgba(242,236,225,.07);margin-bottom:6px}
.aqi div:first-child{display:flex;align-items:baseline;gap:8px}.aqi b{font-size:26px;color:var(--ochreGold)}.aqi span{color:var(--sandSecondary);font-size:13px}
.aqi .meter{height:8px;border-radius:6px;background:rgba(0,0,0,.3);overflow:hidden}.aqi .meter i{display:block;height:100%;background:linear-gradient(90deg,#c0553a,#e6ad47,#34bfa6);transition:width .8s}
.srcrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 2px;border-bottom:.5px solid var(--hair)}
.srcrow b{display:block;font-size:14px}.srcrow small{color:var(--sandSecondary);font-size:12px}.srcrow.clean{opacity:.7}.srcrow svg{width:18px;height:18px;color:var(--lagoonTeal)}
.pvis{width:150px;margin:0 auto;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#e8f1ee,#9db6b3);border:4px solid #14292b;overflow:hidden;display:grid;place-items:center}.pvis svg{width:130%}
.real{margin-top:6px;padding:8px 10px;border-radius:10px;background:rgba(52,191,166,.1)}.real h5{margin:0 0 3px}
.muted{color:var(--sandSecondary)}
@media (max-width:560px){.mchip small{display:none}.mchip{bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 58px);padding:7px 12px;min-height:44px}.msg{cursor:pointer}.msg p{font-size:calc(var(--fs) - .5px);line-height:1.36}.k-dev{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 96px);width:210px}.k-dev .devgraph{height:64px}}

.mchip{padding:0;gap:0}.mchip .main{all:unset;box-sizing:border-box;flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:9px 6px 9px 12px;cursor:pointer;min-height:58px}
.mchip .xbtn{position:static;flex:none;margin:0 8px 0 0;width:26px;height:26px;align-self:center}
.mchip.mini{width:44px;min-width:44px;min-height:44px;height:44px;padding:0;justify-content:center;cursor:pointer}.mchip.mini svg{margin:auto}

/* ===== SPHERIUM-Plattform: gemeinsame Tokens + Shell (überschreibbar durch spherium-shell.css) ===== */
:root{--spherium-glass:rgba(18,34,42,.84);--spherium-edge:rgba(255,255,255,.16);--spherium-blur:14px;--spherium-pill:999px;--spherium-accent:#14B8A6;--spherium-bg:#F4F2EC;--spherium-ink:#eef4f2}
.surf{background:var(--spherium-glass);border:1px solid var(--spherium-edge);-webkit-backdrop-filter:blur(var(--spherium-blur));backdrop-filter:blur(var(--spherium-blur))}
.k-ui .num,.k-ui .fp{font-variant-numeric:tabular-nums}
.k-top{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important}
.k-top .lhs{display:flex;gap:8px;min-width:0;justify-self:start}.k-top .rhs{display:flex;gap:8px;justify-self:end;align-items:center;min-width:0}
.brand{pointer-events:auto;height:var(--bar);border-radius:var(--spherium-pill);display:flex;align-items:center;gap:9px;padding:0 16px 0 12px;color:var(--spherium-ink);letter-spacing:.09em;font-size:calc(var(--fs) - 1px);white-space:nowrap;cursor:pointer}
.brand b{font-weight:700}.brand span{opacity:.75}
.brand .logo{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7be3d4,var(--spherium-accent) 55%,#0b6b63);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35)}
.k-top .plaque{border-radius:var(--spherium-pill)}.k-top .plaque .reg{display:none}
.biomes{pointer-events:auto;height:var(--bar);border-radius:var(--spherium-pill);display:flex;align-items:center;gap:2px;padding:4px;justify-self:center}
.biomes button{height:calc(var(--bar) - 10px);padding:0 14px;border-radius:var(--spherium-pill);color:rgba(238,244,242,.7);font-size:var(--fs);white-space:nowrap;transition:background .2s,color .2s}
.biomes button.on{background:rgba(20,184,166,.22);color:#fff;box-shadow:inset 0 0 0 1px rgba(20,184,166,.5)}
.k-top:has(.bm-list){z-index:12}.biomes .bm-cur{min-height:40px;min-width:44px}@media (max-width:640px){.msg{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 58px)}}.biomes{position:relative}.biomes .bm-cur{font-weight:600;color:#fff}.biomes .bm-list{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:2px;padding:6px;min-width:190px;height:auto;border-radius:18px;z-index:30;align-items:stretch}.biomes .bm-list button{text-align:left;justify-content:flex-start}.biomes button.locked{opacity:.4;cursor:not-allowed}.biomes button.going{animation:pulse 1.2s ease-in-out infinite}
.lang{pointer-events:auto;height:var(--bar);border-radius:var(--spherium-pill);display:flex;align-items:center;padding:4px;gap:2px}
.lang button{height:calc(var(--bar) - 10px);padding:0 10px;border-radius:var(--spherium-pill);color:rgba(238,244,242,.6);font-size:calc(var(--fs) - 1px);font-weight:600}
.lang button.on{background:rgba(255,255,255,.14);color:#fff}
.k-top .menubtn{border-radius:50%}
@keyframes pulse{50%{opacity:.5}}
.channel{position:absolute;top:calc(var(--bar) + 10px);left:50%;transform:translateX(-50%)}
.reliefpill{position:absolute;pointer-events:auto;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 18px);padding:0 18px;height:40px;border-radius:999px;color:#fff;font:600 13px var(--font);letter-spacing:.04em;background:linear-gradient(180deg,#1fc7b4,#0e9f8f);border:1px solid rgba(255,255,255,.35);cursor:pointer}
.backpill{position:absolute;pointer-events:auto;left:calc(var(--edge) + var(--safe-l) + 104px);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);height:calc(var(--bar) - 6px);padding:0 14px;border-radius:var(--spherium-pill);color:var(--spherium-ink);font-size:calc(var(--fs) - 1px);letter-spacing:.08em;cursor:pointer;z-index:2}
.orbitbtn{position:absolute;pointer-events:auto;left:calc(var(--edge) + var(--safe-l));top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);height:calc(var(--bar) - 6px);padding:0 14px 0 10px;border-radius:var(--spherium-pill);display:flex;align-items:center;gap:7px;color:var(--spherium-ink);font-size:calc(var(--fs) - 1px);cursor:pointer;z-index:2}
.orbitbtn svg{width:18px;height:18px}.orbitbtn.on{background:rgba(20,184,166,.28);box-shadow:inset 0 0 0 1px rgba(20,184,166,.6)}
@media (max-width:900px){.brand span,.k-top .plaque .prog{display:none}.biomes button{padding:0 9px;font-size:calc(var(--fs) - 1px)}.k-top .plaque{display:none}}
@media (max-width:620px){.brand b{display:none}.lang{display:none}}

/* ---------- Spherium-Hauptmenü: Kugel im Hintergrund, Biome als Beschriftungen ---------- */
.sp-menu{position:fixed;inset:0;z-index:11;pointer-events:none;color:#0e3a46;font-family:var(--sans);animation:kFade .8s}
.sp-menu::before{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 45%,rgba(244,242,236,0) 40%,rgba(244,242,236,.55) 100%),linear-gradient(180deg,rgba(244,242,236,.55),rgba(244,242,236,0) 22%,rgba(244,242,236,0) 62%,rgba(244,242,236,.78));pointer-events:none}
.sp-menu button{color:inherit}
.sp-top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:calc(14px + var(--safe-t)) calc(18px + var(--safe-r)) 0 calc(18px + var(--safe-l))}
.sp-brand{display:flex;align-items:center;gap:11px;pointer-events:auto}
.sp-brand img{width:36px;height:36px;border-radius:10px;box-shadow:0 2px 10px rgba(14,58,70,.25)}
.sp-brand b{display:block;font-weight:600;letter-spacing:.34em;font-size:15px}
.sp-brand small{display:block;letter-spacing:.06em;font-size:11.5px;opacity:.62;margin-top:2px}
.sp-acts{display:flex;align-items:center;gap:8px;pointer-events:auto}
.sp-fp{font-size:12.5px;padding:7px 12px;border-radius:99px;background:rgba(255,255,255,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(14,58,70,.1)}
.sp-ic{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(14,58,70,.1);transition:transform .2s,background .2s}
.sp-ic:hover{background:rgba(255,255,255,.85);transform:scale(1.06)}.sp-ic svg{width:20px;height:20px}
.sp-labels{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.sp-lbl{position:absolute;left:0;top:0;width:0;height:0;will-change:transform,opacity;transition:opacity .15s}
.sp-lbl .dot{position:absolute;left:-5px;top:-5px;width:10px;height:10px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 3px rgba(255,255,255,.85),0 0 0 4px var(--ac);transition:transform .25s}
.sp-lbl .ln{position:absolute;left:0;top:-.5px;height:1px;width:26px;background:var(--ac);transform-origin:0 50%;transform:rotate(var(--ang,0rad));opacity:.8}
.sp-lbl .txt{position:absolute;left:0;top:0;display:grid;gap:1px;padding:7px 12px 8px;border-radius:12px;background:rgba(255,255,255,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(14,58,70,.1);box-shadow:0 6px 18px -8px rgba(14,58,70,.35);text-align:left;white-space:nowrap;
  transform:translate(calc(var(--dx) * 30px + (var(--dx) - 1) * 50%),calc(var(--dy) * 30px - 50%));transition:background .25s,box-shadow .25s,scale .25s;pointer-events:auto}
.sp-lbl[data-side="r"] .txt{transform:translate(calc(max(var(--dx),.35) * 30px),calc(var(--dy) * 30px - 50% + var(--cy,0px)))}
.sp-lbl[data-side="l"] .txt{transform:translate(calc(min(var(--dx),-.35) * 30px - 100%),calc(var(--dy) * 30px - 50% + var(--cy,0px)));text-align:right}
.sp-lbl .txt b{font-family:var(--serif);font-weight:500;font-size:15px;letter-spacing:.01em}
.sp-lbl .txt small{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ac);filter:brightness(.7) saturate(1.2)}
.sp-lbl .txt:hover{background:rgba(255,255,255,.95)}
.sp-lbl.on .txt{background:#fff;box-shadow:0 10px 28px -8px rgba(14,58,70,.5),0 0 0 2px var(--ac);scale:1.07}
.sp-lbl.on .dot{transform:scale(1.5)}
.sp-lbl.lock .txt{opacity:.62}
.sp-lbl.here .dot::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:1.5px solid var(--ac);animation:spPing 2.4s ease-out infinite}
@keyframes spPing{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.5);opacity:0}}
.sp-foot{position:absolute;left:0;right:0;bottom:0;display:grid;place-items:end center;padding:0 16px calc(22px + var(--safe-b));pointer-events:none}
.sp-intro{display:grid;gap:10px;justify-items:center;text-align:center;pointer-events:auto}
.sp-intro p{margin:0;font-size:13px;letter-spacing:.03em;opacity:.7}
.sp-btn{height:46px;padding:0 22px;border-radius:99px;font-weight:600;font-size:14.5px;letter-spacing:.02em;background:rgba(255,255,255,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(14,58,70,.14);transition:transform .2s,background .2s,box-shadow .2s}
.sp-btn:hover{background:#fff;transform:translateY(-1px)}
.sp-btn.pri{background:#0e3a46;color:#f4f2ec;border-color:#0e3a46;box-shadow:0 10px 24px -10px rgba(14,58,70,.7)}
.sp-btn.pri:hover{background:#13495a}
.sp-btn.big{height:56px;padding:0 38px;font-size:16.5px;letter-spacing:.04em}
.sp-btn:disabled{opacity:.45;cursor:not-allowed;transform:none}
.sp-card{pointer-events:auto;width:min(460px,100%);padding:20px 22px 18px;border-radius:22px;background:rgba(255,255,255,.82);backdrop-filter:blur(18px) saturate(1.2);-webkit-backdrop-filter:blur(18px) saturate(1.2);border:1px solid rgba(14,58,70,.1);box-shadow:0 24px 50px -22px rgba(14,58,70,.55);position:relative;overflow:hidden;animation:spUp .45s cubic-bezier(.2,.8,.2,1)}
.sp-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--ac)}
@keyframes spUp{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}
.sp-ctop{display:flex;justify-content:space-between;align-items:center}
.sp-zone{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--ac);filter:brightness(.68) saturate(1.2);font-weight:600}
.sp-ctop em{font-style:normal;font-size:11px;padding:3px 9px;border-radius:99px;background:rgba(14,58,70,.08)}
.sp-card h2{margin:4px 0 6px;font-family:var(--serif);font-weight:500;font-size:30px;line-height:1.1}
.sp-card p{margin:0 0 14px;font-size:14px;line-height:1.5;opacity:.78}
.sp-btns{display:flex;gap:8px;flex-wrap:wrap}.sp-btns .sp-btn{flex:1 1 auto}
.sp-sheetwrap{position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(14,58,70,.28);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);pointer-events:auto;animation:kFade .3s}
.sp-sheet{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;padding:20px 22px 22px;border-radius:22px;background:rgba(252,250,246,.96);border:1px solid rgba(14,58,70,.12);box-shadow:0 30px 60px -20px rgba(14,58,70,.6);display:grid;gap:12px;color:#0e3a46}
.sp-sheet h3{margin:0;font-family:var(--serif);font-weight:500;font-size:22px}
.sp-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(14,58,70,.08)}.sp-x svg{width:17px;height:17px}
.sp-sheet .row{display:flex;gap:8px;flex-wrap:wrap}
.sp-sheet .row .k-btn,.sp-sheet .k-btn{background:rgba(14,58,70,.08);color:#0e3a46;box-shadow:none;border:1px solid rgba(14,58,70,.12);border-radius:99px}
.sp-sheet .row .k-btn{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;padding-inline:10px;white-space:nowrap;height:40px}
.sp-sheet .row svg{width:18px;height:18px;color:#0e3a46}
.sp-sheet .k-btn.on{background:#0e3a46;color:#f4f2ec}
.sp-sheet .row.set{justify-content:space-between;align-items:center;font-size:14px;padding:2px}
.sp-sheet .row.set small{display:block;opacity:.6;font-size:11.5px}
.sp-sheet .seg{display:flex;gap:2px;padding:3px;border-radius:99px;background:rgba(14,58,70,.08)}
.sp-sheet .seg button{padding:6px 12px;border-radius:99px;font-size:13px}
.sp-sheet .seg button.on{background:#0e3a46;color:#f4f2ec}
.sp-sheet .about{font-size:13px;text-decoration:underline;opacity:.7;justify-self:start}
.sp-sheet .aboutp{margin:0;font-size:13px;line-height:1.5;opacity:.75}
@media (max-height:640px){.sp-card{padding:14px 18px 14px;border-radius:18px}.sp-card h2{font-size:24px;margin:2px 0 4px}.sp-card p{font-size:13px;margin:0 0 10px}.sp-btn{height:40px}.sp-foot{padding-bottom:calc(14px + var(--safe-b))}}
@media (max-width:640px){.sp-brand small{display:none}.sp-lbl .txt{padding:5px 9px 6px}.sp-lbl .txt b{font-size:13.5px}.sp-card h2{font-size:25px}}

/* Wolkendecke im Ballon: nur der Ausschnitt in der Mitte ist sichtbar, alles Ungeladene bleibt unter den Wolken */
.k-iris{position:fixed;inset:0;pointer-events:none!important;opacity:0;transition:opacity 1.6s ease;z-index:0;overflow:hidden}
.k-iris.on{opacity:1}
.k-iris::before{content:"";position:absolute;inset:-2%;background:radial-gradient(ellipse 50% 48% at 50% 50%,rgba(247,250,252,0) 70%,rgba(247,250,252,.1) 88%,rgba(247,250,252,.26) 100%)}
.k-iris i{position:absolute;left:var(--x);top:var(--y);width:calc(30vmax * var(--s));height:calc(18vmax * var(--s));margin:calc(-9vmax * var(--s)) 0 0 calc(-15vmax * var(--s));border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.5),rgba(255,255,255,.26) 55%,rgba(255,255,255,0));filter:blur(8px);opacity:.55;animation:irisDrift 16s ease-in-out infinite alternate;pointer-events:none!important}
@keyframes irisDrift{from{transform:translate(-2.2vmax,.6vmax) scale(1)}to{transform:translate(2.2vmax,-.6vmax) scale(1.08)}}
/* Kleine/flache Fenster: Tiefenanzeige als schmale Icon-Leiste, Missions-/Frachtleiste rücken daneben, nichts überlappt */
@media (max-height:440px){
.depth{width:calc(var(--ic) + 20px);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);transform:none;padding:6px}
.depth .stop .lab{display:none}
.depth .stop{height:34px}
.mchip,.cargo{left:calc(var(--edge) + var(--safe-l) + var(--ic) + 32px)}
.mchip{width:min(360px,calc(100% - var(--ic) - 150px))}
}
/* Ladescreen im Spherium-Look: Creme, Glas-Globus, feine Typografie */
.k-load{background:radial-gradient(110% 80% at 50% 8%,#fbfaf6 0%,#F4F2EC 55%,#e6e9e4 100%)!important;color:#0e3a46}
.k-load .box{margin-top:0!important}
.k-load .eyebrow{color:#0e3a46;letter-spacing:.5em;font-size:13px;font-weight:600;margin-bottom:12px;opacity:.85}
.k-load h1{color:#0e3a46;font-weight:500;font-size:clamp(30px,5vw,46px)}
.k-load p{color:#0e3a46;opacity:.6;margin-bottom:22px}
.k-load small{color:#0e3a46;opacity:.55}
.k-load .bar{background:rgba(14,58,70,.12);width:min(240px,66vw)}
.k-load .bar i{background:linear-gradient(90deg,#14B8A6,#0e8f83)}
.k-load .orb{position:absolute;left:50%;top:50%;width:min(78vmin,560px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;
 background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.9),rgba(20,184,166,.16) 38%,rgba(14,58,70,.1) 72%,rgba(14,58,70,.02));box-shadow:inset 0 0 0 1px rgba(14,58,70,.1),0 40px 90px -40px rgba(14,58,70,.35);animation:orbBreath 6s ease-in-out infinite alternate}
.k-load .orb i{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(14,58,70,.12);animation:orbSpin 18s linear infinite}
.k-load .orb i:nth-child(2){transform:scaleX(.55);animation-duration:26s;animation-direction:reverse}
.k-load .orb i:nth-child(3){transform:scaleY(.4);border-color:rgba(20,184,166,.28);animation:none}
@keyframes orbSpin{to{rotate:360deg}}
@keyframes orbBreath{from{transform:translate(-50%,-50%) scale(.985)}to{transform:translate(-50%,-50%) scale(1.015)}}
.capsule .val{position:relative}
.fpd{position:absolute;right:2px;top:100%;margin-top:4px;font-weight:700;font-size:15px;pointer-events:none;text-shadow:0 2px 0 #0e1f21;animation:fpd 1.6s ease-out forwards}
.fpd.up{color:#a8e890}.fpd.dn{color:#f0c060}
@keyframes fpd{0%{opacity:0;transform:translateY(-6px) scale(.8)}15%{opacity:1;transform:translateY(0) scale(1.15)}70%{opacity:1}100%{opacity:0;transform:translateY(14px)}}
@media (prefers-reduced-motion:reduce){.fpd{animation:none}}

.diary .seg{display:flex;gap:4px;padding:3px;border-radius:999px;background:rgba(242,236,225,.07);margin-bottom:12px}
.diary .seg button{flex:1;height:34px;border-radius:999px;font-size:13.5px;color:var(--sandSecondary)}
.diary .seg button.on{background:var(--lagoonTeal);color:var(--petrolDeep);font-weight:600}
.dstats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.dstats>div{background:rgba(242,236,225,.05);border:.5px solid var(--hair);border-radius:14px;padding:10px 12px}
.dstats b{display:block;font-size:19px;font-variant-numeric:tabular-nums;font-weight:600}
.dstats small{color:var(--sandSecondary);font-size:12px}
.stagebar{display:flex;gap:3px;height:26px;border-radius:9px;overflow:hidden;margin-top:6px}
.stagebar i{display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;color:var(--petrolDeep);min-width:24px}
.st0{background:#a8c0c7}.st1{background:var(--ochreGold)}.st2{background:var(--lagoonTeal)}
.stagelegend{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 4px;font-size:12px;color:var(--sandSecondary)}
.stagelegend u{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.bykind{list-style:none;margin:6px 0 0;padding:0}
.bykind li{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:.5px solid var(--hair);font-size:14px}
.bykind b{font-variant-numeric:tabular-nums}
.goals{list-style:none;margin:0;padding:0}
.goals li{display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:start;padding:11px 0;border-top:.5px solid var(--hair)}
.goals li:first-child{border-top:0}
.goals .tick{width:22px;height:22px;border-radius:50%;border:1.5px solid var(--hairStrong);display:grid;place-items:center;font-size:13px;font-weight:700;margin-top:1px}
.goals li.done .tick{background:var(--lagoonTeal);border-color:var(--lagoonTeal);color:var(--petrolDeep)}
.goals li.done{opacity:.72}
.goals b{display:block;font-size:14.5px;font-weight:600}
.goals small{display:block;color:var(--sandSecondary);font-size:12.5px;margin-top:2px}
.goals .track{height:4px;border-radius:4px;background:rgba(242,236,225,.1);margin-top:8px;overflow:hidden}
.goals .track i{display:block;height:100%;background:var(--lagoonTeal)}
.goals em{font-style:normal;font-size:12px;color:var(--sandSecondary);white-space:nowrap;margin-top:2px}

/* Aufgeräumtes Layout: nichts überdeckt sich im Hochformat oder auf kleinen Querformat-Geräten */
@media (max-aspect-ratio:1/1){
  .mchip{max-width:calc(100% - var(--shutter) - var(--edge) * 3 - var(--safe-l) - var(--safe-r))}
  .cargo{max-width:calc(100% - var(--shutter) - var(--edge) * 3 - var(--safe-l) - var(--safe-r))}
  .k-toast{bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 170px)}
  .k-job{bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 200px)}
  .depth{top:46%}
}
@media (max-height:520px) and (min-aspect-ratio:1/1){
  .mchip,.cargo{left:calc(var(--edge) + var(--safe-l) + var(--ic) + 104px)}
  .mchip{bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 62px);max-width:min(320px,calc(100% - var(--ic) - var(--shutter) - 220px))}
  .k-toast{bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 118px)}
}

/* Block A: Sprachumschalter, Charaktervorstellung / Namenseingabe & Sprechblasen-Dialoge */
.k-lang-seg{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:rgba(8,38,46,.65);border:.5px solid var(--hairStrong)}
.k-lang-seg button{border:0;background:transparent;color:var(--sandSecondary);font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;cursor:pointer}
.k-lang-seg button.on{background:var(--lagoonTeal);color:var(--petrolDeep)}

.k-namewrap{position:fixed;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:calc(20px + var(--safe-b)) 18px;pointer-events:auto;z-index:25;background:linear-gradient(180deg,rgba(6,26,33,0) 45%,rgba(6,26,33,.36) 100%)}
.k-namecard{width:min(420px,94vw);padding:18px 20px 18px;border-radius:24px;border:1px solid rgba(95,212,192,.38);box-shadow:0 18px 46px rgba(6,26,33,.45);display:flex;flex-direction:column;gap:10px;animation:kFade .35s ease}
.k-name-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.k-name-badge{font-size:12.5px;font-weight:600;color:var(--lagoonTeal);letter-spacing:.04em}
.k-namecard h2{margin:2px 0 0;font-family:var(--serif);font-size:21px;font-weight:500;color:var(--sandCream)}
.k-name-row{display:flex;align-items:center;gap:8px;background:rgba(6,26,33,.62);border:1px solid rgba(95,212,192,.35);border-radius:14px;padding:4px 12px}
.k-name-row input{flex:1;background:transparent;border:0;outline:0;color:var(--sandCream);font-size:18px;font-weight:600;padding:8px 0}
.k-name-cnt{font-size:11.5px;color:var(--sandSecondary);font-variant-numeric:tabular-nums}
.k-namecard small{font-size:12px;color:var(--sandSecondary)}
.k-name-acts{display:flex;align-items:center;gap:10px;margin-top:4px}
.k-name-go{flex:1;height:44px;border:0;border-radius:999px;background:linear-gradient(180deg,#52d4c2,#2aa89b);color:#06232b;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 6px 18px rgba(42,168,155,.35)}
.k-name-go:active{transform:scale(.97)}
.k-name-skip{height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--hairStrong);background:rgba(11,42,54,.65);color:var(--sandSecondary);font-size:13px;cursor:pointer}

.k-dlg-wrap{position:fixed;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:0 18px calc(28px + var(--safe-b));pointer-events:auto;z-index:26;cursor:pointer}
.k-dlg-wrap.right{justify-content:flex-end;padding-right:min(6vw,48px)}
.k-dlg-wrap.left{justify-content:flex-start;padding-left:min(6vw,48px)}
@media (max-width:680px){.k-dlg-wrap.right,.k-dlg-wrap.left{justify-content:center;padding-left:16px;padding-right:16px}}
.k-dlg{position:relative;width:min(440px,92vw);padding:16px 20px 14px;border-radius:24px;border:1px solid rgba(95,212,192,.42);box-shadow:0 16px 42px rgba(6,26,33,.46),inset 0 1px 0 rgba(255,255,255,.12);animation:kDlgIn .32s cubic-bezier(.22,1,.36,1)}
.k-dlg::after{content:'';position:absolute;top:-10px;width:18px;height:18px;background:rgba(11,42,54,.88);border-left:1px solid rgba(95,212,192,.42);border-top:1px solid rgba(95,212,192,.42);transform:rotate(45deg)}
.k-dlg.right::after{left:46px}
.k-dlg.left::after{right:46px}
@keyframes kDlgIn{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
.k-dlg-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.k-dlg-who{display:inline-flex;align-items:center;gap:8px;background:rgba(52,191,166,.16);border:1px solid rgba(95,212,192,.3);border-radius:999px;padding:3px 12px 3px 8px}
.k-dlg-who i{font-style:normal;font-size:15px}
.k-dlg-who b{font-size:13.5px;color:var(--lagoonTeal);letter-spacing:.02em}
.k-dlg-meta{display:flex;align-items:center;gap:8px}
.k-dlg-meta em{font-style:normal;font-size:11.5px;color:var(--sandSecondary)}
.k-dlg-skip{border:0;background:rgba(242,236,225,.08);color:var(--sandSecondary);font-size:11.5px;padding:4px 10px;border-radius:999px;cursor:pointer}
.k-dlg-skip:hover{color:var(--sandCream);background:rgba(242,236,225,.16)}
.k-dlg-txt{margin:0;min-height:46px;font-size:16px;line-height:1.48;color:var(--sandCream);font-weight:500}
.k-caret{color:var(--lagoonTeal);animation:kBlink .7s infinite}
@keyframes kBlink{50%{opacity:0}}
.k-dlg-foot{margin-top:8px;display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:11.5px;color:var(--sandSecondary);opacity:.55;transition:opacity .25s}
.k-dlg-foot.ready{opacity:1;color:var(--ochreGold)}
.k-dlg-foot.ready i{animation:kNudge .85s ease-in-out infinite alternate}
@keyframes kNudge{from{transform:translateX(0)}to{transform:translateX(4px)}}

/* Block B: Füllring-Cargo-HUD, pulsierendes Werft-Signal, Piktogramm-Missionen & Sammel-Sticker */
.cargo.ringmode{gap:8px;padding:6px 12px 6px 8px}
.cargo.ringmode.full{border-color:rgba(255,107,87,.75);box-shadow:0 0 0 2px rgba(255,107,87,.25);animation:kFullPulse 1.3s ease-in-out infinite}
@keyframes kFullPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
.cargo .cring{position:relative;width:36px;height:36px;display:grid;place-items:center;flex:none}
.cargo .cring svg:first-child{position:absolute;inset:0;width:36px;height:36px}
.cargo .cring svg:last-child{width:16px;height:16px}
.dock button.yard-ping{position:relative;color:var(--ochreGold)}
.dock button .y-bang{position:absolute;top:-5px;right:4px;width:18px;height:18px;border-radius:50%;background:#ffd24a;color:#08262e;font-style:normal;font-weight:800;font-size:12px;display:grid;place-items:center;box-shadow:0 0 0 3px rgba(255,210,74,.28);animation:kBang 1.1s ease-in-out infinite}
@keyframes kBang{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
.goal.yard .edge,.goal.yard .pin{color:#ffd24a}
.goal.yard .ypin{font-style:normal;font-size:20px;filter:drop-shadow(0 2px 6px rgba(0,0,0,.45));animation:kBang 1.2s ease-in-out infinite;display:block}
.mchip.picto .mic{font-size:20px;line-height:1;flex:none}
.mchip.picto .pdots{display:flex;gap:5px;margin-top:4px}
.mchip.picto .pdots i{width:9px;height:9px;border-radius:50%;background:rgba(242,236,225,.18);border:1px solid rgba(242,236,225,.32);display:block}
.mchip.picto .pdots i.on{background:var(--lagoonTeal);border-color:var(--lagoonTeal);box-shadow:0 0 6px rgba(52,191,166,.55)}
.mchip.picto .pbar{display:block;height:5px;width:110px;border-radius:4px;background:rgba(242,236,225,.14);margin-top:5px;overflow:hidden}
.mchip.picto .pbar i{display:block;height:100%;background:var(--lagoonTeal)}
.sticker-bar{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.sticker-bar .stk{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 6px;border-radius:14px;background:rgba(6,26,33,.45);border:1px dashed rgba(242,236,225,.16);opacity:.42;filter:grayscale(.85);text-align:center}
.sticker-bar .stk.got{opacity:1;filter:none;border-style:solid;border-color:rgba(95,212,192,.45);background:rgba(52,191,166,.12)}
.sticker-bar .stk i{font-style:normal;font-size:22px;line-height:1.1}
.sticker-bar .stk small{font-size:11px;color:var(--sandSecondary)}

/* Block 3: Lade- und Startbildschirm im warmen Clay-/Charakterstil */
.k-load.k-load-clay{background:linear-gradient(180deg,#8fd5d6 0%,#3fa9ae 42%,#196a78 78%,#0e3b46 100%)!important;color:var(--sandCream);overflow:hidden}
.k-load-clouds{position:absolute;inset:0 0 55% 0;pointer-events:none;z-index:1}
.k-load-clouds i{position:absolute;top:14%;width:150px;height:44px;border-radius:999px;background:rgba(248,242,226,.55);box-shadow:34px -12px 0 8px rgba(248,242,226,.55),-26px 4px 0 -4px rgba(248,242,226,.45);animation:kCloudDrift 26s linear infinite}
.k-load-clouds i:nth-child(1){left:10%;top:11%}
.k-load-clouds i:nth-child(2){left:62%;top:18%;transform:scale(.82);animation-duration:34s;animation-delay:-10s}
.k-load-clouds i:nth-child(3){left:34%;top:6%;transform:scale(.68);opacity:.7;animation-duration:42s;animation-delay:-18s}
@keyframes kCloudDrift{0%{transform:translateX(-18vw)}100%{transform:translateX(118vw)}}
.k-load-waves{position:absolute;left:-8%;right:-8%;bottom:-14px;height:22vh;pointer-events:none;z-index:1}
.k-load-waves i{position:absolute;left:0;right:0;bottom:0;height:100%;border-radius:46% 54% 0 0/36% 42% 0 0;background:rgba(15,59,69,.58);border-top:3px solid rgba(154,235,222,.35);animation:kWaveBob 4.8s ease-in-out infinite alternate}
.k-load-waves i:nth-child(2){height:68%;background:rgba(8,38,46,.72);border-top-color:rgba(95,212,192,.28);animation-duration:3.6s;animation-direction:alternate-reverse}
@keyframes kWaveBob{from{transform:translateY(0) scaleX(1.02)}to{transform:translateY(10px) scaleX(1)}}
.k-load-clay .k-load-card{position:relative;z-index:3;width:min(490px,92vw);padding:22px 24px 20px;border-radius:26px!important;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;border:2px solid rgba(95,212,192,.45)!important;box-shadow:0 8px 0 #0d2329,0 24px 50px rgba(4,20,28,.55)!important}
.k-load-clay .eyebrow{color:var(--lagoonTeal)!important;font-size:11.5px;letter-spacing:.34em;margin:2px 0 0;opacity:1}
.k-load-clay h1{color:var(--sandCream)!important;font-family:var(--serif);font-size:clamp(26px,5vw,36px);margin:0 0 4px;font-weight:600}
.k-kora-svg{filter:drop-shadow(0 5px 0 rgba(8,28,36,.45));flex:none}
.k-kora-3d{width:164px;height:176px;margin:-4px auto 4px;border-radius:22px;background:radial-gradient(circle at 50% 42%,rgba(52,191,166,.22),rgba(11,42,54,.68) 76%);border:1px solid var(--hairStrong);box-shadow:inset 0 1px 0 rgba(242,236,225,.14),0 10px 24px rgba(11,42,54,.36);overflow:hidden;flex:none}
.k-reef-3d{width:100%;max-width:440px;height:196px;margin:2px auto 6px;border-radius:20px;background:linear-gradient(180deg,#1a687a 0%,#0f4354 58%,#082531 100%);border:1.5px solid rgba(95,212,192,.36);box-shadow:inset 0 1px 0 rgba(242,236,225,.18),0 10px 24px rgba(4,18,26,.42);overflow:hidden;flex:none}
.k-reef-prog{width:100%;max-width:440px;height:7px;border-radius:999px;background:rgba(6,26,33,.68);border:1px solid rgba(95,212,192,.28);overflow:hidden;margin:2px 0 4px}
.k-reef-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#ded7c8 0%,#e6ad47 38%,#34bfa6 100%);transition:width .35s ease}
.k-wave-arm{transform-origin:62px 56px;animation:kArmWave 1.1s ease-in-out infinite alternate}
@keyframes kArmWave{from{transform:rotate(-8deg)}to{transform:rotate(18deg)}}
.k-boat-track{position:relative;width:100%;max-width:290px;height:14px;border-radius:999px;background:rgba(6,26,33,.65);border:1.5px solid rgba(95,212,192,.35);margin:22px 0 6px;overflow:visible}
.k-boat-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#e6ad47,#3fb3ae,#5fd4c0);transition:width .45s ease}
.k-boat-ship{position:absolute;top:-22px;transform:translateX(-50%);transition:left .45s ease;animation:kBoatBob 1.6s ease-in-out infinite;pointer-events:none}
@keyframes kBoatBob{0%,100%{margin-top:0;transform:translateX(-50%) rotate(-3deg)}50%{margin-top:-4px;transform:translateX(-50%) rotate(3deg)}}
.k-load-status{font-size:13.5px;font-weight:600;color:var(--ochreGold);margin-top:4px}
.k-load-tip{margin-top:8px;padding:9px 14px;border-radius:14px;background:rgba(6,26,33,.48);border:1px solid rgba(242,236,225,.14);display:flex;align-items:center;gap:9px;font-size:13px;color:var(--sandCream);line-height:1.35;width:100%;justify-content:center}
.k-load-tip .k-tip-ic{font-size:18px;line-height:1;flex:none}

/* Startbildschirm im Heimathafen-Charakterstil */
.sp-menu.k-title-clay{background:linear-gradient(180deg,rgba(8,34,42,.38) 0%,rgba(8,34,42,0) 26%,rgba(8,34,42,0) 64%,rgba(8,34,42,.52) 100%);pointer-events:none}
.sp-menu.k-title-clay .sp-top,.sp-menu.k-title-clay .sp-foot,.sp-menu.k-title-clay .sp-sheetwrap{pointer-events:auto}
.k-title-logo{display:inline-flex;align-items:center;gap:11px;padding:8px 16px 8px 10px;border-radius:18px!important;color:var(--sandCream)}
.k-title-logo b{display:block;font-family:var(--serif);font-size:19px;font-weight:600;line-height:1.1;color:var(--sandCream)}
.k-title-logo small{display:block;font-size:11.5px;color:var(--lagoonTeal);letter-spacing:.04em}
.k-title-foot{padding-bottom:calc(18px + var(--safe-b))!important;display:flex;justify-content:center}
.k-title-panel{width:min(480px,92vw);padding:16px 18px 18px;border-radius:24px!important;border:2px solid rgba(95,212,192,.38)!important;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.k-title-sub{margin:0;font-size:14px;color:var(--sandCream);opacity:.92;line-height:1.4}
.k-title-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%}
.k-pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:0 20px;border-radius:999px;border:1.5px solid rgba(242,236,225,.35);background:rgba(15,59,69,.92);color:#f2ece1!important;font-weight:600;font-size:15px;cursor:pointer;box-shadow:0 4px 0 #0a1f24,0 10px 20px rgba(4,20,28,.35);transition:transform .1s,box-shadow .1s}
.k-pill-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #0a1f24}
.k-pill-btn.pri{background:linear-gradient(180deg,#52d4c2,#2aa89b);color:#06232b!important;border-color:#1c7d73;font-weight:700;padding:0 26px;box-shadow:0 4px 0 #155c55,0 12px 24px rgba(42,168,155,.32)}
.k-pill-btn.pri:active{transform:translateY(2px);box-shadow:0 2px 0 #155c55}
@media (max-height:520px){.k-load-clay .k-load-card{padding:14px 16px;gap:4px}.k-kora-svg{width:64px;height:64px}.k-kora-3d{width:118px;height:126px}.k-reef-3d{height:132px}.k-title-panel{padding:12px 14px;gap:8px}.k-pill-btn{min-height:40px;font-size:14px;padding:0 16px}}

/* Block 2: Ruhige Sektor-Pill mit Wasserqualität-Ring (ersetzt Zonen-Pill oben) */
.secpill{display:inline-flex;align-items:center;gap:9px;height:var(--bar);padding:0 14px 0 8px;border-radius:14px!important;color:var(--sandCream);cursor:pointer;white-space:nowrap}
.secpill .sring{position:relative;width:28px;height:28px;display:grid;place-items:center;flex:none}
.secpill .sring svg{position:absolute;inset:0;width:28px;height:28px}
.secpill .sring em{font-style:normal;font-size:9.5px;font-weight:700;color:var(--sandCream)}
.secpill .sname{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left}
.secpill .sname b{font-size:13px;font-weight:600;color:var(--sandCream)}
.secpill .sname small{font-size:10.5px;color:var(--sandSecondary)}
/* Block 0.5 (Runde 9): Feste Benachrichtigungs-Spalte (max. 2 Karten, kein Überlappen mit Panels/Dev-Box) */
.k-toast-rail{position:absolute;top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);right:calc(var(--edge) + var(--safe-r));width:min(330px,calc(100% - 28px));display:flex;flex-direction:column;gap:8px;z-index:6;pointer-events:none}
.k-toast-rail.dev-open{right:calc(var(--edge) + var(--safe-r) + 286px)}
.k-toast-rail .msg,.k-toast-rail .k-toast{position:relative!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;width:100%!important;pointer-events:auto;margin:0}
@media (max-width:640px){.k-toast-rail{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 54px);width:min(300px,calc(100% - 24px))}.k-toast-rail.dev-open{right:calc(var(--edge) + var(--safe-r))}}

/* Block A/B/C/H/I (Runde 9): Biom-Pille, Kompass, Lexikon-Flip & Slots, Einstellungen, Barrierefreiheit */
.uw-biome-pill,.compass-pill{position:absolute;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--sandCream);letter-spacing:.03em;pointer-events:none;z-index:4}
.uw-biome-pill{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 10px)}
.compass-pill{bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 54px);color:var(--ochreGold)}
.mira-card{background:rgba(11,42,54,.55);border:1px solid rgba(95,212,192,.32);border-radius:14px;padding:11px 13px;display:grid;gap:4px}
.mira-card b{font-size:13.5px;color:var(--sandCream)}
.mira-card small{font-size:12px;color:var(--lagoonTeal)}
.mira-card p{margin:3px 0 0;font-size:12.5px;line-height:1.4;color:var(--sandSecondary)}
.lex-slots{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}
.lex-slot{padding:4px 9px;border-radius:999px;font-size:11.5px;background:rgba(11,42,54,.45);border:1px dashed rgba(242,236,225,.26);color:rgba(242,236,225,.55)}
.lex-slot.got{background:rgba(230,173,71,.22);border:1px solid var(--ochreGold);color:var(--sandCream);font-weight:600}
@keyframes kCardFlip{from{opacity:0;transform:perspective(700px) rotateY(-12deg) translateY(6px)}to{opacity:1;transform:none}}
.lex-flip{animation:kCardFlip .32s cubic-bezier(.2,.8,.2,1)}
.set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:6px 2px;border-bottom:1px solid rgba(242,236,225,.08);font-size:13.5px}
.set-row select{background:rgba(11,42,54,.8);color:var(--sandCream);border:1px solid rgba(95,212,192,.35);border-radius:10px;padding:6px 10px;min-height:38px}
.set-row input[type="range"]{width:128px;accent-color:var(--lagoonTeal)}
.set-row input[type="checkbox"]{width:22px;height:22px;accent-color:var(--lagoonTeal)}
.k-ui.fs-lg{--fs:17px}
.k-ui.cb-protan{filter:contrast(1.06) hue-rotate(-14deg)}
.k-ui.cb-deutan{filter:contrast(1.06) hue-rotate(14deg) saturate(1.12)}
.k-ui.cb-tritan{filter:contrast(1.06) hue-rotate(28deg)}
.k-ui.reduce-motion *,.k-ui.reduce-motion *::before,.k-ui.reduce-motion *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.05s!important}

/* Abschnitt 7 (Runde 9 Assets): Freigestellte 512×512 Lexikon-PNGs für Artenkarten, Sammelalbum & Korallen-Palette */
.lex-item .ph.art{background:radial-gradient(circle at 50% 44%,rgba(52,191,166,.22),rgba(6,26,33,.66) 76%);padding:6px}
.lex-item .ph img.lex-art{object-fit:contain;filter:drop-shadow(0 4px 10px rgba(4,16,22,.55))}
.lex-item .ph img.lex-art.sil,.lex-portrait-stage img.sil,.lex-cmp-box img.sil{filter:brightness(.14) contrast(1.25) drop-shadow(0 2px 6px rgba(4,16,22,.4));opacity:.68}
.lex-portrait-card{margin:10px 0 16px;padding:12px;border-radius:16px;background:radial-gradient(circle at 50% 34%,rgba(52,191,166,.22),rgba(8,31,40,.72) 78%);border:1px solid rgba(95,212,192,.28);display:grid;gap:10px}
.lex-portrait-stage{height:188px;display:grid;place-items:center;padding:4px}
.lex-portrait-stage img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 10px 22px rgba(4,16,22,.55))}
.lex-portrait-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--sandCream);padding-top:6px;border-top:1px solid rgba(242,236,225,.1)}
.lex-portrait-meta em{font-style:normal;color:var(--lagoonTeal);font-weight:600}
.lex-compare{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;padding-top:6px;border-top:1px solid rgba(242,236,225,.08)}
.lex-cmp-box{background:rgba(6,26,33,.46);border:.5px solid var(--hair);border-radius:12px;padding:8px;display:grid;justify-items:center;gap:4px;text-align:center}
.lex-cmp-box img{width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(4,16,22,.45))}
.lex-cmp-box small{font-size:11px;color:var(--sandSecondary)}
.photo-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.photo-badge-art{width:64px;height:64px;object-fit:contain;flex:none;border-radius:12px;padding:4px;background:radial-gradient(circle,rgba(52,191,166,.22),rgba(6,26,33,.6));border:1px solid rgba(95,212,192,.28);filter:drop-shadow(0 4px 8px rgba(4,16,22,.45))}
.sticker-bar .stk .stk-img{width:42px;height:42px;object-fit:contain;filter:brightness(.22) contrast(1.2) opacity(.62)}
.sticker-bar .stk.got .stk-img{filter:drop-shadow(0 3px 8px rgba(4,16,22,.45));opacity:1}
.album-filter{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}
.album-filter button{padding:5px 10px;border-radius:999px;font-size:11.5px;background:rgba(11,42,54,.55);border:.5px solid var(--hair);color:var(--sandSecondary)}
.album-filter button.on{background:rgba(52,191,166,.22);border-color:rgba(95,212,192,.55);color:var(--sandCream);font-weight:600}
.album-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(106px,1fr));gap:8px;margin-bottom:8px}
.album-card{border-radius:12px;background:rgba(242,236,225,.04);border:.5px solid var(--hair);padding:7px;display:flex;flex-direction:column;gap:4px}
.album-ph{aspect-ratio:1/1;border-radius:8px;background:radial-gradient(circle at 50% 45%,rgba(52,191,166,.18),rgba(6,26,33,.65) 78%);display:grid;place-items:center;padding:6px;overflow:hidden}
.album-ph img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(4,16,22,.5))}
.album-card b{font-size:11.5px;line-height:1.2;color:var(--sandCream)}
.album-card small{font-size:10.5px;color:var(--sandSecondary);line-height:1.2}
.build-pal button.has-thumb{grid-template-columns:44px 1fr auto;align-items:center}
.build-pal button.has-thumb .bp-thumb{grid-row:1/3;width:44px;height:44px;object-fit:contain;border-radius:9px;padding:3px;background:radial-gradient(circle,rgba(52,191,166,.2),rgba(6,26,33,.6));filter:drop-shadow(0 2px 6px rgba(4,16,22,.45))}
.build-pal button.has-thumb small{grid-column:2/4}

/* Runde 12: Lernmodus-Schalter, Mehr-erfahren-Klappe, PIN-Dialog & Vergleichsansicht */
.learn-title-row{margin-top:12px;padding-top:10px;border-top:1px solid rgba(242,236,225,.12);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;text-align:center}
.learn-title-row small{font-size:12px;color:var(--sandSecondary);max-width:340px;line-height:1.35}
.learn-toggle-pill{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:999px;font-size:13px;color:var(--sandCream);background:rgba(11,42,54,.68);border:1px solid rgba(242,236,225,.24);cursor:pointer;transition:background .18s,border-color .18s}
.learn-toggle-pill.on{background:rgba(52,191,166,.24);border-color:rgba(95,212,192,.62)}
.learn-toggle-pill b{color:var(--lagoonTeal);font-weight:700}
.learn-toggle-pill:not(.on) b{color:var(--ochreGold)}
.learn-more{margin:8px 0 4px;border-radius:12px;background:rgba(6,26,33,.42);border:.5px solid rgba(242,236,225,.14);overflow:hidden}
.learn-more-btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;font-size:12.5px;font-weight:600;color:var(--lagoonTeal);background:transparent;cursor:pointer;text-align:left}
.learn-more-btn:hover{background:rgba(52,191,166,.08)}
.learn-more-body{padding:0 12px 10px;font-size:12.5px;color:var(--sandSecondary);display:grid;gap:6px;border-top:.5px solid rgba(242,236,225,.08)}
.learn-more-body h5{margin:6px 0 2px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--sandCream)}
.pin-card{position:relative;width:min(380px,92vw);padding:22px 22px 20px;border-radius:20px;color:var(--sandCream);text-align:center}
.pin-card h3{margin:0 0 6px;font-size:18px}
.pin-card p{margin:0 0 14px;font-size:13px;color:var(--sandSecondary);line-height:1.45}
.pin-boxes{display:flex;justify-content:center;gap:10px;margin:10px 0 12px}
.pin-boxes input{width:54px;height:60px;border-radius:14px;text-align:center;font-size:26px;font-weight:700;color:var(--sandCream);background:rgba(6,26,33,.72);border:1.5px solid rgba(95,212,192,.4);outline:none}
.pin-boxes input:focus{border-color:var(--lagoonTeal);box-shadow:0 0 0 3px rgba(52,191,166,.22)}
.pin-err{margin:4px 0 10px;font-size:12.5px;color:var(--coralRed);font-weight:600}
.pin-card .k-actions{display:flex;justify-content:center;gap:10px;margin-top:12px}
.learn-cmp{position:relative;width:min(860px,95vw);max-height:88vh;overflow:auto;padding:20px;border-radius:20px;color:var(--sandCream)}
.learn-cmp-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(242,236,225,.12)}
.learn-cmp-hd h3{margin:0;font-size:18px}
.learn-cmp-hd small{font-size:12px;color:var(--sandSecondary)}
.learn-cmp-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.learn-cmp-col{background:rgba(6,26,33,.48);border:1px solid rgba(95,212,192,.28);border-radius:16px;padding:12px;display:grid;gap:10px;align-content:start}
.learn-cmp-col.adv{border-color:rgba(230,173,71,.36)}
.learn-cmp-col h4{margin:0;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--lagoonTeal)}
.learn-cmp-col.adv h4{color:var(--ochreGold)}
.cmp-card{background:rgba(11,42,54,.68);border:.5px solid rgba(242,236,225,.12);border-radius:12px;padding:10px;display:grid;gap:5px;font-size:12.5px}
.cmp-card b{color:var(--sandCream);font-size:13px}
.cmp-card p{margin:0;color:var(--sandSecondary);line-height:1.38}
.cmp-card em{font-style:normal;color:var(--sandCream);font-weight:600}
.cmp-sp{display:flex;align-items:center;gap:10px}
.cmp-sp img{width:46px;height:46px;object-fit:contain;border-radius:10px;background:rgba(6,26,33,.6);padding:3px}
.cmp-sp small{display:block;font-style:italic;color:var(--sandSecondary);font-size:11px}
.cmp-tag{font-size:11px;color:var(--lagoonTeal);opacity:.9}
.cmp-more{display:inline-flex;align-items:center;justify-content:space-between;padding:5px 9px;border-radius:8px;background:rgba(52,191,166,.14);color:var(--lagoonTeal);font-size:11.5px;font-weight:600;width:fit-content}

/* Runde 16/18: Werft-Upgrade-Icons & 30 Abzeichen (Bronze/Silber/Gold) */
.up.has-ic .up-hd{display:flex;align-items:center;gap:10px;margin-bottom:4px}
.up .up-ic{width:44px;height:44px;flex:none;border-radius:12px;object-fit:contain;filter:drop-shadow(0 3px 8px rgba(4,16,22,.45))}
.badge-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:8px;margin-bottom:10px}
.badge-card{border-radius:12px;background:rgba(242,236,225,.04);border:.5px solid var(--hair);padding:8px 7px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px}
.badge-card.got{background:rgba(52,191,166,.1);border-color:rgba(95,212,192,.36)}
.badge-card.t-gold{background:rgba(230,173,71,.12);border-color:rgba(230,173,71,.48)}
.badge-card img{width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 3px 8px rgba(4,16,22,.45))}
.badge-card b{font-size:11.5px;line-height:1.2;color:var(--sandCream)}
.badge-card em{font-style:normal;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sandSecondary)}
.badge-card.t-bronze em{color:#E09352}
.badge-card.t-silber em{color:#D5E3E8}
.badge-card.t-gold em{color:var(--ochreGold)}
.badge-card small{font-size:10px;line-height:1.22;color:var(--sandSecondary);opacity:.86}

/* Runde 13: Erste 30 Minuten (Guide-Pille, UI-Puls) & Sektor-Feier */
@keyframes guidePulse{0%,100%{box-shadow:0 0 0 0 rgba(52,191,166,.65)}50%{box-shadow:0 0 0 10px rgba(52,191,166,0)}}
.guide-pulse{animation:guidePulse 1.5s infinite;border-color:rgba(95,212,192,.95)!important}
.r13-guide{position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:26;width:min(440px,88vw);padding:10px 14px;border-radius:16px;color:var(--sandCream);display:grid;gap:4px}
.r13-g-hd{display:flex;align-items:center;gap:8px;font-size:12.5px}
.r13-g-step{padding:2px 7px;border-radius:999px;background:rgba(52,191,166,.22);color:var(--lagoonTeal);font-weight:700;font-size:11px}
.r13-g-dist{margin-left:auto;color:var(--ochreGold);font-weight:700;font-size:12px}
.r13-guide p{margin:0;font-size:12.5px;color:var(--sandSecondary);line-height:1.35}
.r13-g-acts{display:flex;justify-content:flex-end}
.r13-g-skip{background:none;border:none;color:var(--sandSecondary);font-size:11px;text-decoration:underline;cursor:pointer;padding:2px 0;opacity:.8}
.r13-g-skip:hover{opacity:1;color:var(--sandCream)}
.r13-cel-leiste{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:48;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 18px;width:max-content;max-width:min(720px,94vw);padding:10px 16px;border-radius:18px;color:var(--sandCream);animation:r13-leiste .5s ease-out}
@keyframes r13-leiste{from{opacity:0;transform:translate(-50%,16px)}}
.r13-vgl{position:relative;flex:0 0 100%;aspect-ratio:27/14;max-width:460px;border-radius:12px;overflow:hidden;touch-action:none}.r13-vgl img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.r13-vgl .alt{clip-path:inset(0 calc(100% - var(--v)) 0 0)}.r13-vgl i{position:absolute;top:0;bottom:0;left:var(--v);width:3px;margin-left:-1.5px;background:var(--sandCream)}.r13-vgl i::after{content:'';position:absolute;left:50%;top:50%;width:30px;height:30px;border-radius:50%;transform:translate(-50%,-50%);background:var(--sandCream);box-shadow:0 2px 8px rgba(4,22,30,.4)}.r13-vgl span{position:absolute;bottom:8px;font-size:13px;font-weight:600;text-shadow:0 1px 6px rgba(4,22,30,.9)}.r13-vgl .l{left:10px}.r13-vgl .r{right:10px}.r13-vgl input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}
.r13-cel-card{width:min(460px,92vw);padding:22px;border-radius:22px;color:var(--sandCream);display:grid;gap:12px;text-align:center}
.r13-cel-card h2{margin:0;font-size:24px}
.r13-eyebrow{letter-spacing:.22em;font-size:10.5px;color:var(--lagoonTeal);font-weight:700}
.r13-cel-text h2{margin:0;font-size:17px;line-height:1.2}
.r13-cel-text small{font-size:12.5px;color:var(--sandSecondary)}
.r13-cel-text b{color:var(--ochreGold)}
.r13-cel-wissen{order:3;flex-basis:100%;margin:0;font-size:12.5px;line-height:1.4;color:var(--sandSecondary);max-width:640px}
.k-ui:has(.r13-cel-leiste) .cargo,.k-ui:has(.r13-cel-leiste) .mchip{opacity:0;pointer-events:none}
.k-ui{transition:opacity .6s ease}
.k-ui.umschlag{opacity:0;pointer-events:none}
.k-ui.umschlag *{pointer-events:none!important}
.r13-cel-acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.r13-cel-acts .k-btn,.r15-we-acts .k-btn,.r14-done .k-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px}
.r13-cel-acts .k-btn svg,.r15-we-acts .k-btn svg,.r14-done .k-btn svg{width:18px;height:18px;flex:none}

/* Runde 14: Tierrettung, Besendern, Wasserproben, Sonar, Strömungen & Innenräume */
.r14-overlay{position:fixed;inset:0;z-index:46;display:grid;place-items:center;padding:16px;background:rgba(6,20,28,.45);backdrop-filter:blur(4px)}
.r14-card{width:min(460px,94vw);padding:18px;border-radius:20px;color:var(--sandCream);display:grid;gap:12px}
.r14-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.r14-hd small{font-size:10.5px;letter-spacing:.14em;color:var(--lagoonTeal);font-weight:700}
.r14-hd h3{margin:2px 0 0;font-size:18px}
.r14-tip{margin:0;font-size:12.5px;color:var(--sandSecondary);line-height:1.4}
.r14-bar-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between}
.r14-bar-row .k-btn{flex:1;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.r14-rett{position:fixed;inset:0;z-index:46;pointer-events:none;color:var(--sandCream)}
.r14-net-stage{position:absolute;inset:0;touch-action:none;pointer-events:auto;cursor:crosshair}
.r14-knot{position:absolute;left:0;top:0;width:58px;height:58px;padding:0;border:0;border-radius:999px;background:transparent;cursor:crosshair}
.r14-knot:focus-visible{outline:3px solid var(--sandCream)}.r14-knot.cut{display:none}
.r14-kopf{position:absolute;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(440px,calc(100vw - 24px));display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 10px 10px 16px;border-radius:16px;pointer-events:auto}
.r14-kopf h3{margin:0;font-size:16px;line-height:1.25}.r14-pkt{display:flex;gap:6px;margin-top:7px}.r14-pkt i{width:18px;height:5px;border-radius:3px;background:rgba(242,236,225,.28);transition:background .3s}.r14-pkt i.ab{background:var(--lagoonTeal)}
.r14-fuss{position:absolute;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,calc(100vw - 32px));display:grid;gap:8px;justify-items:center;text-align:center}
.r14-lage{font-size:19px;text-shadow:0 1px 10px rgba(4,22,30,.75)}.r14-lage.wild{color:#ffb09c}
.r14-rett .r14-tip{font-size:14px;color:var(--sandCream);text-shadow:0 1px 8px rgba(4,22,30,.85);text-wrap:balance}
.r14-ruhe{pointer-events:auto;touch-action:none;min-height:50px;min-width:230px;margin-top:4px;position:relative;overflow:hidden}.r14-ruhe::after{content:'';position:absolute;left:0;bottom:0;height:4px;width:100%;transform-origin:left;transform:scaleX(var(--ruhe,0));background:var(--lagoonTeal);transition:transform .25s}
.r14-fuss .r13-cel-edu{padding:12px 16px;border-radius:14px;font-size:14px;line-height:1.4}.r14-fuss .r13-cel-edu p{margin:4px 0 0}.r14-fuss .r13-cel-edu,.r14-fuss .k-btn{pointer-events:auto}
.r14-tag-ring{width:148px;height:148px;margin:4px auto;border-radius:999px;border:5px solid rgba(242,236,225,.2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:rgba(6,26,33,.56)}
.r14-tag-ring.open{border-color:var(--lagoonTeal);box-shadow:0 0 22px rgba(52,191,166,.55)}
.r14-tag-ring b{font-size:26px}
.r14-tag-ring small{font-size:11px;color:var(--lagoonTeal);font-weight:700}
.r14-tubes,.r14-slots{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.r14-tube,.r14-slot{min-height:46px;border-radius:12px;padding:8px 10px;background:rgba(6,26,33,.62);border:1.5px solid rgba(242,236,225,.16);color:var(--sandCream);display:flex;align-items:center;gap:8px;cursor:pointer;text-align:left}
.r14-tube i{width:14px;height:26px;border-radius:999px;background:var(--tc);flex:none}
.r14-tube.on{border-color:var(--tc);background:rgba(242,236,225,.1)}
.r14-tube.placed,.r14-slot.ok{opacity:.52;border-color:var(--lagoonTeal)}
.r14-slot{flex-direction:column;align-items:flex-start;gap:2px;border-style:dashed;border-color:var(--tc)}
.r14-slot small{font-size:11px;color:var(--sandSecondary)}
.r14-sample-res{display:grid;gap:6px}
.r14-srow{display:flex;justify-content:space-between;padding:7px 10px;border-radius:10px;background:rgba(6,26,33,.55);font-size:12.5px}
.r14-srow.st-bad b{color:var(--coralRed)}
.r14-srow.st-warn b{color:var(--ochreGold)}
.r14-srow.st-ok b{color:var(--lagoonTeal)}
.r14-done{display:grid;gap:10px}
.r14-sonar-bar{position:fixed;right:18px;bottom:106px;z-index:22;display:flex;flex-direction:column;gap:8px}
.r14-sonar-btn{min-width:86px;min-height:42px;padding:7px 12px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:6px;color:var(--sandCream);font-size:12.5px;font-weight:600;cursor:pointer}
.r14-sonar-btn.cd{opacity:.6}
.r14-bgl{width:22px;height:22px;object-fit:contain;margin:-2px 0}.r14-sonar-bar.klapp{flex-direction:column-reverse!important;align-items:flex-end}.r14-sonar-bar.klapp .r14-sonar-btn{min-height:44px!important}.r14-geraete svg{width:18px;height:18px}.r14-geraete.on{background:var(--petrolSolid)}
.r14-ride{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:22;padding:7px 14px;border-radius:999px;display:inline-flex;align-items:center;gap:8px;color:var(--sandCream);font-size:12.5px}
.r14-ride b{color:var(--lagoonTeal)}
body:has(.walk-act) .r14-enter-btn{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 124px)}.r14-enter-btn{white-space:nowrap;position:fixed;left:50%;bottom:130px;transform:translateX(-50%);z-index:24;padding:10px 18px;border-radius:999px;display:inline-flex;align-items:center;gap:8px;color:var(--sandCream);border:1.5px solid var(--ochreGold);font-weight:700;font-size:13px;cursor:pointer}
.r14-echo{position:fixed;transform:translate(-50%,-50%);z-index:20;pointer-events:none;padding:5px 10px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--sandCream);border:1px solid rgba(95,212,192,.55)}
.r14-echo b{color:var(--ochreGold)}
.k-ui:has(.tief-hud){visibility:hidden}.tief-hud{visibility:visible;position:fixed;inset:0;z-index:44;pointer-events:none;color:var(--sandCream);font-size:14px;line-height:1.4}.tief-hud .surf,.tief-foto{pointer-events:auto}
.tief-hud .k-x{position:absolute;right:8px;top:8px;z-index:1}.tief-hud button{cursor:pointer;color:inherit;border:0;font:inherit}.tief-hud svg{width:20px;height:20px}
.tief-chip{position:absolute;left:calc(var(--edge) + var(--safe-l));top:calc(var(--edge) + var(--safe-t));display:flex;align-items:center;gap:10px;padding:8px 14px 8px 11px;border-radius:16px;text-align:left}.tief-chip span{display:grid}.tief-chip small{opacity:.75;font-size:12px;font-variant-numeric:tabular-nums}
.tief-aus{position:absolute;right:calc(var(--edge) + var(--safe-r));top:calc(var(--edge) + var(--safe-t));min-height:44px;padding:0 16px;border-radius:16px;font-weight:600}
.tief-tipp{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + 84px);margin:0;padding:10px 16px;border-radius:14px;width:max-content;max-width:min(440px,calc(100% - 24px));text-wrap:balance;text-align:center}
.tief-unten{position:absolute;right:calc(var(--edge) + var(--safe-r));bottom:calc(var(--edge) + var(--safe-b));display:flex;align-items:center;gap:12px}
.tief-lampe{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 16px;border-radius:24px;font-weight:600}.tief-lampe.an svg{color:#f2c46a}
.tief-foto{width:62px;height:62px;border-radius:50%;background:#12505f;box-shadow:0 0 0 4px rgba(242,236,225,.35);display:grid;place-items:center}.tief-foto svg{width:26px!important;height:26px!important}
.tief-karte{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + 84px);width:min(460px,calc(100% - 24px));display:grid;grid-template-columns:150px 1fr;gap:14px;padding:12px;border-radius:18px;align-items:center}.tief-karte img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px}.tief-karte b{font-size:16px}.tief-karte p{margin:4px 0 0}.tief-karte div{padding-right:26px}
.tief-album{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,calc(100% - 20px));max-height:calc(100% - 30px);overflow:auto;padding:16px;border-radius:20px;z-index:2}.tief-album h3{margin:0 0 12px;font-size:20px}.tief-album>div{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}.tief-album figure{margin:0;display:grid;grid-template-columns:110px 1fr;gap:12px;align-items:start}.tief-album img,.tief-album i{width:110px;aspect-ratio:4/3;object-fit:cover;border-radius:10px;background:#04090c;display:block}.tief-album figcaption{display:grid;font-size:13px}.tief-album .offen{opacity:.72}
.r14-int-hud{position:fixed;inset:0;z-index:44;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:18px}
.r14-int-top,.r14-int-bot{pointer-events:auto;margin:0 auto;width:min(540px,94vw);padding:12px 16px;border-radius:18px;color:var(--sandCream)}
.r14-int-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.r14-int-top small{font-size:10.5px;letter-spacing:.16em;color:var(--ochreGold);font-weight:700}
.r14-int-top h3{margin:2px 0 0;font-size:17px}
.r14-int-bot{display:grid;gap:8px}
.r14-int-fauna{font-size:12px;color:var(--lagoonTeal)}
.r14-int-fauna small{color:var(--sandSecondary)}

/* Runde 15: Begleittier, Gegenspieler-Verfolgung, Welt-Ereignisse, Tiefen-Grenze & Finale */
.depth-lim{margin-top:6px;padding-top:6px;border-top:1.5px dashed rgba(230,173,71,.62);text-align:center;font-size:10px;font-weight:700;color:var(--ochreGold);letter-spacing:.03em}
.r15-comp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.r15-comp-opt{border-radius:14px;padding:10px;background:rgba(6,26,33,.62);border:1.5px solid rgba(242,236,225,.16);color:var(--sandCream);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;cursor:pointer}
.r15-comp-opt.on{border-color:var(--lagoonTeal);background:rgba(52,191,166,.16)}
.r15-comp-opt img{width:84px;height:84px;object-fit:contain;filter:drop-shadow(0 4px 10px rgba(4,16,22,.5))}
.r15-comp-opt b{font-size:13px}
.r15-comp-opt small{font-size:11px;color:var(--sandSecondary)}
.r15-name-row{display:flex;flex-direction:column;gap:5px;font-size:12.5px}
.r15-name-row input{padding:9px 12px;border-radius:12px;border:1px solid rgba(95,212,192,.45);background:rgba(6,26,33,.72);color:var(--sandCream);font-size:14px}
.r15-comp-pill{position:fixed;left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b) + 140px);z-index:22;padding:6px 10px 6px 12px;border-radius:999px;display:inline-flex;align-items:center;gap:8px;color:var(--sandCream);font-size:12.5px}
.r15-comp-pill small{color:var(--lagoonTeal);font-weight:600;margin-left:4px}
/* Handy: kein Platz neben Auftrag, Fracht und Leiste – die Pille lag über dem Auftrag */
@media (max-width:560px),(max-height:520px){.r15-comp-pill{display:none!important}}
.k-ui:has(.r16-kora-hud) .r15-comp-pill{opacity:0!important;pointer-events:none!important}
.r15-chase{position:fixed;top:128px;left:50%;transform:translateX(-50%);z-index:25;width:min(420px,90vw);padding:10px 14px;border-radius:16px;color:var(--sandCream);display:grid;gap:6px}
.r15-chase-hd{display:flex;justify-content:space-between;gap:8px;font-size:12.5px}
.r15-chase-hd span{color:var(--ochreGold);font-weight:700}
.r15-chase small{font-size:11.5px;color:var(--sandSecondary)}
.r15-we{position:fixed;top:72px;right:18px;z-index:24;width:min(280px,84vw);padding:10px 12px;border-radius:16px;color:var(--sandCream);display:grid;gap:6px}
.r15-we-hd{display:flex;align-items:center;gap:6px;font-size:12.5px}
.r15-we-hd span{margin-left:auto;color:var(--ochreGold);font-weight:700}
.r15-we small{font-size:11.5px;color:var(--sandSecondary)}
.r15-we-acts{display:flex;justify-content:flex-end}
.r15-finale{position:fixed;inset:0;z-index:52;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;padding:24px 16px 34px}
.r15-finale-card{pointer-events:auto;width:min(540px,94vw);padding:20px 22px;border-radius:22px;color:var(--sandCream);text-align:center;display:grid;gap:10px}
.r15-finale-card h2{margin:0;font-size:23px}
.r15-finale-card p{margin:0;font-size:14px;line-height:1.48;color:var(--sandSecondary)}
.r15-postcards{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;font-size:11.5px}
.r15-postcards em{font-style:normal;padding:4px 9px;border-radius:999px;background:rgba(52,191,166,.18);border:.5px solid rgba(95,212,192,.4);color:var(--sandCream)}
.r15-end-photos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 14px}
.r15-end-photos figure{margin:0;background:rgba(242,236,225,.08);border-radius:10px;padding:4px;overflow:hidden}
.r15-end-photos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:7px;display:block}
.r15-end-photos figcaption{font-size:10px;color:var(--sandSecondary);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* Runde 16: Kora-Porträt, Seltenheits-Moment, Erfolgs-Banner, Erinnerungsbuch, 3-Sterne & Regentropfen */
.r16-kora-hud{position:fixed;left:18px;bottom:136px;z-index:24;display:flex;align-items:center;gap:10px;padding:6px 12px 6px 6px;border-radius:18px;max-width:min(340px,82vw);color:var(--sandCream);border:1px solid rgba(95,212,192,.38)}
.r16-kora-hud.m-amazed{border-color:var(--ochreGold)}
.r16-kora-hud.m-sad{border-color:rgba(232,106,88,.6)}
.r16-kora-av{width:54px;height:54px;flex:none;border-radius:14px;overflow:hidden;background:radial-gradient(circle,rgba(52,191,166,.26),rgba(6,26,33,.72));border:1.5px solid rgba(242,236,225,.25);display:grid;place-items:center}
.r16-kora-av img{width:100%;height:100%;object-fit:contain}
.r16-kora-txt small{display:block;font-size:10.5px;color:var(--lagoonTeal);font-weight:700;letter-spacing:.04em}
.r16-kora-txt p{margin:2px 0 0;font-size:12.5px;line-height:1.3;color:var(--sandCream)}
.r16-kora-txt.compact span{font-size:12px;color:var(--sandSecondary)}
.r16-rare-vig{position:fixed;inset:0;z-index:42;pointer-events:none;background:radial-gradient(circle at center,transparent 48%,rgba(230,173,71,.32) 100%)}
.r16-rare-banner{position:fixed;top:76px;left:50%;transform:translateX(-50%);z-index:43;padding:10px 20px;border-radius:18px;border:1.5px solid var(--ochreGold);text-align:center;color:var(--sandCream);display:grid;gap:2px}
.r16-rare-banner small{font-size:10.5px;letter-spacing:.2em;color:var(--ochreGold);font-weight:700}
.r16-rare-banner b{font-size:17px}
.r16-rare-banner span{font-size:12px;color:var(--sandSecondary)}
.r16-ach-banner{position:fixed;top:74px;right:18px;z-index:44;padding:8px 14px;border-radius:16px;display:flex;align-items:center;gap:10px;color:var(--sandCream);border:1px solid rgba(95,212,192,.5)}
.r16-ach-banner.t-gold{border-color:var(--ochreGold)}
.r16-ach-banner img{width:40px;height:40px;object-fit:contain}
.r16-ach-banner small{display:block;font-size:9.5px;letter-spacing:.12em;color:var(--ochreGold);font-weight:700}
.r16-ach-banner b{font-size:13.5px}
.k-card.gold-rare{border:2px solid var(--ochreGold)!important;box-shadow:0 0 36px rgba(230,173,71,.32)}
.r16-stars{display:inline-block;margin-left:8px;color:var(--ochreGold);letter-spacing:2px;font-size:14px}
.r16-rating-box{margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(6,26,33,.52);border:.5px solid rgba(242,236,225,.12);display:grid;gap:4px;font-size:12px;color:var(--sandSecondary)}
.r16-rating-box .ok b{color:var(--lagoonTeal)}
.vf-rain{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle at 18% 24%,rgba(220,244,252,.22) 0 4px,transparent 5px),radial-gradient(circle at 78% 18%,rgba(220,244,252,.2) 0 3px,transparent 4px),radial-gradient(circle at 86% 68%,rgba(220,244,252,.24) 0 5px,transparent 6px),radial-gradient(circle at 14% 74%,rgba(220,244,252,.18) 0 4px,transparent 5px),radial-gradient(circle at 46% 12%,rgba(220,244,252,.16) 0 3px,transparent 4px)}
.r16-paper{background:rgba(242,236,225,.08);border:1px solid rgba(242,236,225,.18);border-radius:16px;padding:12px;display:grid;gap:10px}
.r16-paper-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px dashed rgba(242,236,225,.2)}
.r16-paper-hd h4{margin:0;font-family:Georgia,serif;font-size:16px;color:var(--sandCream)}
.r16-paper-hd small{font-size:11.5px;color:var(--sandSecondary)}
.r16-sub{margin:4px 0 0;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ochreGold)}
.r16-note{margin:0;font-size:12.5px;color:var(--sandSecondary);font-style:italic}
.r16-mem-photos{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.r16-mem-photos figure{margin:0;background:rgba(242,236,225,.1);padding:4px;border-radius:9px;border:1px solid transparent}
.r16-mem-photos figure.gold{border-color:var(--ochreGold)}
.r16-mem-photos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;display:block}
.r16-mem-photos figcaption{font-size:9.5px;color:var(--sandCream);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r16-entry{display:flex;gap:10px;align-items:flex-start;padding:7px 9px;border-radius:11px;background:rgba(6,26,33,.46);border:.5px solid rgba(242,236,225,.1)}
.r16-entry img{width:38px;height:38px;object-fit:contain;flex:none;border-radius:8px;background:rgba(52,191,166,.12);padding:2px}
.r16-entry b{font-size:12.5px;color:var(--sandCream);display:block}
.r16-hand{margin:2px 0 0;font-family:Georgia,serif;font-style:italic;font-size:12px;color:var(--sandSecondary)}
.r16-margin-note{display:block;margin-top:3px;font-size:10.5px;color:var(--lagoonTeal);opacity:.88}
.r16-route-svg{width:100%;max-width:220px;display:block;margin:4px auto}
.r15-postcards em.gold-pc{border-color:var(--ochreGold);color:var(--ochreGold);background:rgba(230,173,71,.16)}

/* Runde 17 & 18: Klassen-Profile, Lehrkraft-Ansicht, Impressum/Version */
.r17-prof-bar{margin-top:10px;padding-top:10px;border-top:1px solid rgba(242,236,225,.12);display:grid;gap:6px;text-align:center}
.r17-prof-bar small{font-size:11.5px;color:var(--sandSecondary)}
.r17-prof-list{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.r17-prof-chip{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:5px 11px;border-radius:999px;background:rgba(6,26,33,.66);border:1px solid rgba(242,236,225,.2);color:var(--sandCream);font-size:12px;cursor:pointer}
.r17-prof-chip.on{border-color:var(--lagoonTeal);background:rgba(52,191,166,.22);font-weight:700}
.sp-menu .r17-prof-chip:not(.add),.sp-menu .learn-toggle-pill{color:var(--sandCream)}
.r17-prof-chip.add{border-style:dashed;color:var(--ochreGold);border-color:rgba(230,173,71,.5)}
.r17-prof-chip i{width:10px;height:10px;border-radius:999px;display:inline-block}
.r17-prof-add{display:flex;justify-content:center;gap:6px;flex-wrap:wrap}
.r17-prof-add input{padding:6px 10px;border-radius:10px;border:1px solid rgba(95,212,192,.45);background:rgba(6,26,33,.72);color:var(--sandCream);font-size:13px;width:140px}
.r17-panel{position:relative;width:min(820px,95vw);max-height:88vh;overflow:auto;padding:20px;border-radius:20px;color:var(--sandCream)}
.r17-pin-in{width:140px;height:52px;text-align:center;font-size:26px;letter-spacing:8px;border-radius:14px;border:1.5px solid rgba(95,212,192,.45);background:rgba(6,26,33,.74);color:var(--sandCream);margin:8px auto 10px;display:block}
.r17-sec{display:grid;gap:8px}
.r17-scen-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.r17-goals{margin:4px 0 8px;padding-left:16px;font-size:11.5px;color:var(--sandSecondary)}
.r17-table{display:grid;gap:8px}
.r17-trow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:12px;background:rgba(6,26,33,.54);border:.5px solid rgba(242,236,225,.14)}
.r17-trow span{display:inline-flex;align-items:center;gap:8px}
.r17-trow i{width:12px;height:12px;border-radius:999px}
.r17-trow small{color:var(--sandSecondary);font-size:12px}
.r18-foot-meta{margin-top:10px;padding-top:8px;border-top:1px solid rgba(242,236,225,.08);display:flex;flex-direction:column;gap:2px;font-size:10.5px;color:var(--sandSecondary);opacity:.78;text-align:center}

/* ===== Runde 19: Spherium-Raster (nur Positionen, keine neue Optik) =====
   links Mitte: Hauptleiste · rechts Mitte: Ebenen-/Tiefenwahl · rechts oben 2. Reihe: Welt · unten links: Auftrag/Ladung
   unten rechts: Kamera + Werkzeuge nebeneinander (Sonar/Boje links vom Auslöser, Aktionsknopf darüber) → nichts überdeckt sich */
:root{--rail:calc(var(--bar) * 1.5)}
@media (min-width:561px){
  .dock{left:calc(var(--edge) + var(--safe-l));top:50%;bottom:auto;transform:translateY(-50%);height:auto;width:var(--rail);flex-direction:column;align-items:stretch;padding:6px 4px;gap:2px;border-radius:20px!important}
  .dock button{width:100%;height:auto;min-height:calc(var(--bar) + 8px);flex-direction:column;justify-content:center;gap:3px;padding:7px 2px;font-size:calc(var(--fs) - 3.5px);line-height:1.1;text-align:center;border-radius:14px!important}
  .dock button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .dock .sep{width:62%;height:.5px;align-self:center;flex:none}
  .dock svg{width:20px;height:20px}
  .k-more{left:calc(var(--edge) + var(--safe-l) + var(--rail) + 10px);top:50%;bottom:auto;transform:translateY(-50%)}
  .depth{left:auto;right:calc(var(--edge) + var(--safe-r));top:calc(50% + 10px)}
  .orbitbtn{left:auto;right:calc(var(--edge) + var(--safe-r));top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px)}
  .backpill{left:calc(var(--edge) + var(--safe-l))}
  .k-toast-rail{top:calc(var(--edge) + var(--safe-t) + var(--bar) * 2 + 22px)}
  .r16-ach-banner{top:calc(var(--edge) + var(--safe-t) + var(--bar) * 2 + 22px)}
  .mchip{left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b));width:min(360px,calc(100% - var(--edge) * 2 - var(--shutter) - 215px - var(--safe-l) - var(--safe-r)));max-width:none}
  .cargo{left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b) + 70px);max-width:min(360px,calc(100% - var(--edge) * 2 - var(--shutter) - 215px))}
  .r14-sonar-bar{right:calc(var(--edge) + var(--safe-r) + var(--shutter) + 12px);bottom:calc(var(--edge) + var(--safe-b) + (var(--shutter) - 42px) / 2);flex-direction:row;gap:8px}
  .place-bar,.build-pal{bottom:calc(var(--edge) + var(--safe-b) + 84px)}.place-bar .txt{max-width:230px}
  .k-ui:has(.r36-ziel .k-btn) .k-funk{top:calc(var(--edge) + var(--safe-t) + 122px)}
  .k-job{bottom:calc(var(--edge) + var(--safe-b) + 140px)}
  .compass-pill{bottom:calc(var(--edge) + var(--safe-b) + 84px)}
  .reliefpill{bottom:calc(var(--edge) + var(--safe-b) + 6px)}
  .walk-chip{top:calc(var(--edge) + var(--safe-t) + var(--bar) * 2 + 26px)}
  .r13-guide{left:calc(var(--edge) + var(--safe-l) + 104px);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);transform:none;width:min(380px,calc(100% - 104px - 330px - var(--edge) * 3 - var(--safe-l) - var(--safe-r)))}
}
/* Aktionsknöpfe (Aussteigen · Aufsammeln · Bergen) liegen direkt über dem Auslöser und bleiben immer oben auf */
.walk-act{z-index:30}
.r14-sonar-bar{z-index:22}

/* Runde 20: Guide-Pille auf dem Handy eingeklappt (nur Titelzeile) */
@media (max-width:560px){.r13-guide.compact{padding:7px 12px}.r13-guide.compact p,.r13-guide.compact .r13-g-acts{display:none}}

/* Runde 22: Ein-Kanal-Meldung (ersetzt Toast-Spalte) */
.k-note-slot{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);z-index:24;width:max-content;max-width:min(520px,calc(100% - 24px));pointer-events:none;display:flex;justify-content:center}
.k-note-slot.below-guide{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 20px + var(--gh, 58px))}
@media (min-width:1080px){.k-note-slot.below-guide{left:calc(var(--edge) + var(--safe-l) + 104px + 392px);transform:none;top:calc(var(--edge) + var(--safe-t) + var(--bar) + 12px);max-width:min(520px,calc(100% - 640px));justify-content:flex-start}}
.k-note{pointer-events:auto;display:flex;align-items:center;gap:10px;border:0;cursor:pointer;text-align:left;padding:8px 16px 8px 9px;border-radius:999px;color:var(--sandCream);font:inherit;font-size:13px;line-height:1.3;box-shadow:0 6px 18px rgba(10,22,26,.28);animation:kNoteIn .32s cubic-bezier(.2,.8,.2,1) both;max-width:100%}
.k-note .k-note-ic{flex:0 0 auto;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:rgba(120,210,200,.18);color:#8fe3d6}
.k-note.hint .k-note-ic{background:rgba(242,184,76,.22);color:#f2c46a}
.k-note.info .k-note-ic{background:rgba(242,184,76,.16);color:#f2c46a;font-size:10px}
.k-note .k-note-tx{display:flex;flex-wrap:wrap;column-gap:8px;row-gap:1px;align-items:baseline;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.k-note .k-note-tx b{font-weight:700;margin-right:8px}
.k-note .k-note-tx em{font-style:normal;color:var(--sandSecondary);font-size:12px}
@keyframes kNoteIn{from{opacity:0;transform:translateY(-8px) scale(.97)}to{opacity:1;transform:none}}
.k-ui.quiet .k-note-slot{display:none!important}
@media (max-width:640px){.k-note-slot{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 14px);max-width:calc(100% - 20px)}.k-note-slot.below-guide{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 70px)}.k-note{font-size:12.5px;padding:7px 14px 7px 8px}}

/* Runde 22: Sektor-Pille mit Wasserqualitäts-Leiste */
.secpill{min-width:0;max-width:min(300px,46vw);padding:0 14px 0 10px;gap:10px}
.secpill .sdrop{width:22px;height:22px;flex:none;color:#d96857;display:grid;place-items:center}
.secpill .sdrop svg{width:22px;height:22px}
.secpill.q-warn .sdrop{color:#e6ad47}.secpill.q-mid .sdrop{color:#7fd0b8}.secpill.q-ok .sdrop{color:#34bfa6}
.secpill .sname{min-width:0;flex:1;gap:3px}
.secpill .srow{display:flex;align-items:baseline;gap:6px;min-width:0;max-width:100%}
.secpill .srow b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.secpill .stier{font-style:normal;font-size:9.5px;font-weight:700;letter-spacing:.06em;color:var(--sandSecondary);border:1px solid rgba(242,236,225,.22);border-radius:5px;padding:0 4px;line-height:14px;flex:none}
.secpill .squal{display:flex;align-items:center;gap:7px;width:100%}
.secpill .sbar{position:relative;flex:1;min-width:46px;height:5px;border-radius:3px;background:rgba(242,236,225,.14);overflow:hidden}
.secpill .sbar>span{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,#d96857,#e6ad47 55%,#34bfa6);background-size:calc(100% * 100 / var(--w,100)) 100%;transition:width .8s ease}
.secpill .sval{font-size:10.5px;font-weight:700;color:var(--sandCream);flex:none}
.secpill .sstate{font-size:10.5px;color:var(--sandSecondary);flex:none}
@media (max-width:640px){.secpill{max-width:52vw;padding:0 10px 0 8px;gap:7px}.secpill .sstate{display:none}.secpill .sdrop,.secpill .sdrop svg{width:18px;height:18px}}

/* Runde 22: schwebender Laufstick – unsichtbarer Laufbereich unten links */
.luft{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--safe-b) + 18px);display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:rgba(14,24,30,.72);color:#fff;font-size:12px;pointer-events:none}.luft .bar{width:96px;height:5px;border-radius:3px;background:rgba(255,255,255,.2);overflow:hidden}.luft .bar i{display:block;height:100%;background:#8fd8d2;transition:width .4s}.luft.wenig .bar i{background:#e6ad47}
.mapliste{margin:0 0 8px;font-size:14px}.mapliste summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font-weight:600}.mapliste summary::before{content:'';width:7px;height:7px;margin:0 10px 0 3px;border-right:2px solid;border-bottom:2px solid;transform:rotate(-45deg);transition:transform .15s}.mapliste[open] summary::before{transform:rotate(45deg)}.mapliste ul{max-height:190px;overflow:auto}.mapfelder{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:2px;font-size:13px}.mapfelder li{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:2px 12px}.mapfelder b{font-weight:600}.mapfelder span{opacity:.82}
.walk-pad{position:absolute;left:0;bottom:calc(var(--safe-b) + 40px);width:min(46vw,260px);height:min(42vh,300px);z-index:7;touch-action:none}
.walk-pad .walk-stick{pointer-events:none}
.walk-pad .walk-stick.live{transition:none;opacity:1}
.walk-mini{z-index:9}

.k-ui.modal-open .r14-sonar-bar,.k-ui.modal-open .depth,.k-ui.modal-open .cargo,.k-ui.modal-open .goal,.k-ui.modal-open .walk-act,.k-ui.modal-open .walk-pad,.k-ui.modal-open .walk-mini,.k-ui.modal-open .compass-pill,.k-ui.modal-open .uw-biome-pill,.k-ui.modal-open .k-note-slot,.k-ui.modal-open .r14-ride{opacity:0!important;pointer-events:none!important;transition:opacity .18s}

.secpill{width:clamp(170px,30vw,290px)}
@media (max-width:640px){.secpill{width:clamp(138px,42vw,196px);max-width:none}.r14-ride{bottom:calc(var(--safe-b) + 214px);font-size:12px;padding:6px 12px}}

@media (max-width:640px){.k-top{grid-template-columns:auto minmax(0,1fr) auto!important;gap:6px!important}.k-top .secpill{width:100%;max-width:100%;justify-self:stretch;min-width:0}.k-top .rhs{min-width:auto}.k-top .capsule .lbl{display:none}}

/* R24 + R28: Smartphone hochkant (360 / 390 / 430 px) – keine Überlappungen mehr zwischen Auftragskarte, Sonar, Topbar und Auslöser */
@media (max-width:560px){
  .r14-sonar-bar{right:calc(var(--edge) + var(--safe-r))!important;bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 12px)!important;gap:6px!important}
  .r14-sonar-btn{min-width:78px!important;max-width:98px!important;min-height:40px!important;padding:6px 10px!important;font-size:12px!important}
  .orbitbtn{top:auto!important;left:auto!important;right:calc(var(--edge) + var(--safe-r))!important;bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 138px)!important;padding:0 11px!important;font-size:12px!important}
  .backpill{top:auto!important;right:auto!important;left:calc(var(--edge) + var(--safe-l))!important;bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 138px)!important;padding:0 11px!important;font-size:12px!important}
  .mchip{left:calc(var(--edge) + var(--safe-l))!important;width:min(300px,calc(100% - var(--edge) * 2 - var(--safe-l) - var(--safe-r) - 118px))!important;max-width:calc(100% - var(--edge) * 2 - var(--safe-l) - var(--safe-r) - 118px)!important;bottom:calc(var(--edge) + var(--safe-b) + var(--bar) + 74px)!important;overflow:hidden!important;box-sizing:border-box!important}
  .mchip > div,.mchip .txt{min-width:0;overflow:hidden}
  .mchip b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cargo{max-width:calc(100% - var(--edge) * 2 - var(--safe-l) - var(--safe-r) - var(--shutter) - 18px)!important;box-sizing:border-box!important}
  .r13-guide{width:calc(100% - var(--edge) * 2 - var(--safe-l) - var(--safe-r))!important;top:calc(var(--edge) + var(--safe-t) + var(--bar) + 10px)!important}
  .r14-ride{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 138px)!important;left:calc(var(--edge) + var(--safe-l) + 108px)!important;right:auto!important;transform:none!important;max-width:calc(100% - 216px);overflow:hidden;white-space:nowrap}
  .r16-kora-hud{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 188px)!important;left:calc(var(--edge) + var(--safe-l))!important}
  body:has(.walk-act) .r14-sonar-bar{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 64px)!important}
  body:has(.walk-act) .orbitbtn,body:has(.walk-act) .backpill{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 190px)!important}
  body:has(.walk-act) .r14-ride{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 190px)!important}
  body:has(.walk-act) .r16-kora-hud{bottom:calc(var(--edge) + var(--safe-b) + var(--shutter) + 240px)!important}
  body:has(.walk-act) .mchip{width:min(280px,calc(100% - var(--edge) * 2 - var(--safe-l) - var(--safe-r) - 166px))!important;max-width:calc(100% - var(--edge) * 2 - var(--safe-l) - var(--safe-r) - 166px)!important}
  .depth{top:40%!important}
  /* Unter dem Leitfaden: Höhe kommt live aus --gh (ResizeObserver in GuideBanner) */
  .walk-chip,.uw-biome-pill{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 14px + var(--gh, 0px))!important;left:auto!important;right:calc(var(--edge) + var(--safe-r))!important;bottom:auto!important;transform:none!important}
  .k-note-slot,.k-note-slot.below-guide{top:calc(var(--edge) + var(--safe-t) + var(--bar) + 52px + var(--gh, 0px))!important}
  @media (max-width:440px){.k-top{gap:4px!important}.k-top .capsule{padding:0 4px!important;gap:2px!important}.k-top .capsule button{min-width:34px!important;padding:0 5px!important}.k-top .brand{padding:0 8px!important}}
  @media (max-height:740px){body:has(.walk-act) .r16-kora-hud{display:none!important}}
  .k-ui.modal-open .r13-guide,.k-ui.modal-open .orbitbtn,.k-ui.modal-open .backpill,.k-ui.modal-open .mchip{opacity:0!important;pointer-events:none!important;transition:opacity .18s}
}

/* R25: Übergang beim Fahrzeugwechsel (nur transform/opacity → Compositor, ruckelfrei) */
.k-layerfx{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden}
.k-layerfx .fx-sheet{position:absolute;left:-5%;right:-5%;top:0;bottom:0;transform:translateY(105%);will-change:transform}
.k-layerfx .fx-sheet svg{position:absolute;left:0;right:0;top:-38px;width:100%;height:40px}
.k-layerfx .fx-sheet::after{content:'';position:absolute;inset:0;background:inherit}
.k-layerfx.fx-dive .fx-sheet{background:linear-gradient(180deg,#5fc3cf 0%,#1f7f93 40%,#0d3d52 100%);fill:#5fc3cf;animation:fxUp .38s cubic-bezier(.5,0,.3,1) forwards}
.k-layerfx.fx-rise .fx-sheet{background:linear-gradient(0deg,#0d3d52 0%,#2b8fa3 55%,#a9e4e6 100%);fill:#0d3d52;transform:translateY(0);animation:fxIn .3s ease-out both}
.k-layerfx.fx-rise .fx-sheet svg{display:none}
.k-layerfx.out .fx-sheet{animation:fxOut .6s ease-in forwards}
.k-layerfx.fx-dive.out .fx-sheet{animation:fxDown .62s cubic-bezier(.45,0,.6,1) forwards}
.k-layerfx .fx-bubbles i{position:absolute;bottom:-40px;border-radius:50%;border:2px solid rgba(255,255,255,.75);background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.75),rgba(255,255,255,.08) 55%,transparent 70%);opacity:0;animation-name:fxBub;animation-timing-function:cubic-bezier(.3,.1,.5,1);animation-fill-mode:forwards;will-change:transform,opacity}
.k-layerfx.fx-lift .fx-bubbles,.k-layerfx.fx-land .fx-bubbles{display:none}
.k-layerfx .fx-clouds{display:none}
.k-layerfx.fx-lift .fx-sheet,.k-layerfx.fx-land .fx-sheet{display:none}
.k-layerfx.fx-lift .fx-clouds,.k-layerfx.fx-land .fx-clouds{display:block;position:absolute;inset:0}
.k-layerfx .fx-clouds b{position:absolute;width:90vmax;height:60vmax;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.98),rgba(240,248,250,.9) 55%,rgba(240,248,250,0));will-change:transform,opacity;animation:fxCloud .42s cubic-bezier(.3,0,.3,1) forwards}
.k-layerfx .fx-clouds b:nth-child(1){left:-40vmax;top:-20vmax;--dx:30vmax}
.k-layerfx .fx-clouds b:nth-child(2){right:-45vmax;top:-10vmax;--dx:-32vmax}
.k-layerfx .fx-clouds b:nth-child(3){left:-30vmax;bottom:-25vmax;--dx:28vmax}
.k-layerfx .fx-clouds b:nth-child(4){right:-40vmax;bottom:-20vmax;--dx:-30vmax}
.k-layerfx .fx-clouds b:nth-child(5){left:5vmax;top:10vmax;--dx:0vmax;opacity:0}
.k-layerfx.out .fx-clouds b{animation:fxCloudOut .62s ease-in forwards}
@keyframes fxUp{from{transform:translateY(105%)}to{transform:translateY(0)}}
@keyframes fxDown{from{transform:translateY(0);opacity:1}to{transform:translateY(-108%);opacity:.6}}
@keyframes fxIn{from{opacity:0}to{opacity:1}}
@keyframes fxOut{from{opacity:1}to{opacity:0}}
@keyframes fxBub{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translateY(-115vh) scale(1.1);opacity:0}}
@keyframes fxCloud{from{transform:translateX(0) scale(.8);opacity:0}to{transform:translateX(var(--dx)) scale(1.15);opacity:1}}
@keyframes fxCloudOut{from{transform:translateX(var(--dx)) scale(1.15);opacity:1}to{transform:translateX(calc(var(--dx) * -0.6)) scale(1.5);opacity:0}}
@media (prefers-reduced-motion:reduce){.k-layerfx{display:none}}

/* R26: Vollbild-Ladeszene (nur transform/opacity-Animationen → flüssig auch während das Spiel lädt) */
.k-load2{position:fixed;inset:0;z-index:10;overflow:hidden;color:var(--sandCream,#f4efe2);background:linear-gradient(180deg,#bfe7e6 0%,#8fd3d4 30%,#3d9fad 30.2%,#1d6f80 52%,#0f4152 78%,#0a2b37 100%);transition:opacity 1.1s ease,transform 1.1s ease}
.k-load2.out{opacity:0;transform:scale(1.04);pointer-events:none}
.k-load2 .kl-sky{position:absolute;left:0;right:0;top:0;height:30%;pointer-events:none}
.kl-sun{position:absolute;right:14%;top:18%;width:min(18vw,120px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff8e2 0%,#ffe9b0 45%,rgba(255,233,176,0) 70%);animation:klPulse 6s ease-in-out infinite}
.kl-cloud{position:absolute;height:44px;border-radius:44px;background:rgba(255,255,255,.75);filter:blur(.3px);animation:klDrift linear infinite}
.kl-cloud::before,.kl-cloud::after{content:'';position:absolute;border-radius:50%;background:inherit}
.kl-cloud::before{width:56px;height:56px;left:18%;top:-26px}.kl-cloud::after{width:40px;height:40px;left:52%;top:-16px}
.kl-cloud.c1{width:170px;top:26%;left:-20%;animation-duration:38s}.kl-cloud.c2{width:120px;top:50%;left:-30%;animation-duration:52s;animation-delay:-20s;opacity:.7}.kl-cloud.c3{width:210px;top:12%;left:-40%;animation-duration:64s;animation-delay:-40s;opacity:.55}
.k-load2 .kl-sea{position:absolute;left:0;right:0;top:30%;bottom:0;overflow:hidden;pointer-events:none}
.kl-rays i{position:absolute;top:-10%;width:12%;height:90%;background:linear-gradient(180deg,rgba(220,250,250,.28),rgba(220,250,250,0));transform-origin:50% 0;filter:blur(2px);animation:klRay 7s ease-in-out infinite}
.kl-rays i:nth-child(1){left:8%;transform:skewX(-14deg);animation-delay:-1s}.kl-rays i:nth-child(2){left:28%;transform:skewX(-10deg);animation-delay:-3s;width:8%}.kl-rays i:nth-child(3){left:47%;transform:skewX(-6deg);animation-delay:-5s}.kl-rays i:nth-child(4){left:66%;transform:skewX(-2deg);width:9%;animation-delay:-2s}.kl-rays i:nth-child(5){left:84%;transform:skewX(4deg);animation-delay:-4s}
.kl-bubbles b{position:absolute;bottom:-20px;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.7),rgba(255,255,255,.05) 60%);animation:klBub linear infinite;will-change:transform}
.kl-fish{position:absolute;width:34px;height:14px;border-radius:50% 60% 60% 50%;background:#f2b25c;animation:klSwim linear infinite;will-change:transform}
.kl-fish::after{content:'';position:absolute;right:-10px;top:1px;border-left:12px solid #f2b25c;border-top:6px solid transparent;border-bottom:6px solid transparent}
.kl-fish.f1{top:38%;animation-duration:16s}.kl-fish.f2{top:52%;animation-duration:22s;animation-delay:-9s;transform:scale(.7);background:#e8806b}.kl-fish.f2::after{border-left-color:#e8806b}.kl-fish.f3{top:30%;animation-duration:27s;animation-delay:-4s;background:#7fd1c8}.kl-fish.f3::after{border-left-color:#7fd1c8}
.kl-reef{position:absolute;left:0;right:0;bottom:0;height:34%}
.kl-dune{position:absolute;left:0;right:0;bottom:0;width:100%;height:100%;fill:#c9b98d;opacity:.92}
.kl-blades{position:absolute;inset:0}
.kl-blades i{position:absolute;bottom:22%;width:7px;border-radius:7px 7px 2px 2px;background:linear-gradient(0deg,#3f7d4f,#7cbf6a);transform-origin:50% 100%;animation:klSway ease-in-out infinite alternate;will-change:transform}
.kl-corals .kc{position:absolute;bottom:14%;width:calc(84px * var(--s));height:calc(84px * var(--s));transform-origin:50% 100%;animation:klSway 4.5s ease-in-out infinite alternate;margin-left:-40px}
.kl-corals .kc-brain{animation:klBreath 5s ease-in-out infinite}
.k-load2 .kl-surface{position:absolute;left:0;right:0;top:calc(30% - 26px);height:40px;pointer-events:none}
.kl-wave{position:absolute;left:0;width:200%;height:30px;bottom:0;animation:klWave linear infinite}
.kl-wave.w1{fill:#3d9fad;animation-duration:9s;opacity:.95}.kl-wave.w2{fill:#5fb7c0;animation-duration:14s;animation-direction:reverse;bottom:6px;opacity:.6}
.kl-track{position:absolute;left:8%;right:8%;bottom:-14px;height:4px;border-radius:4px;background:rgba(11,43,55,.35);overflow:hidden}
.kl-fill{position:absolute;inset:0;background:linear-gradient(90deg,#f2c55c,#7fd1c8);transform-origin:0 50%;transform:scaleX(var(--p));transition:transform .9s cubic-bezier(.3,.7,.3,1)}
.kl-ship{position:absolute;left:8%;bottom:4px;width:72px;height:46px;transform:translateX(calc(var(--p) * (84vw - 72px)));transition:transform .9s cubic-bezier(.3,.7,.3,1)}
.kl-ship svg{width:100%;height:100%;animation:klBob 2.6s ease-in-out infinite;transform-origin:50% 80%}
.kl-ship .h{fill:#f4efe2;stroke:#1b4a57;stroke-width:1.5}.kl-ship .c{fill:#2f8c8f}.kl-ship .w{fill:#f4efe2}.kl-ship .m{stroke:#1b4a57;stroke-width:2}.kl-ship .f{fill:#e8806b}
.k-load2 .kl-title{position:absolute;left:0;right:0;top:calc(var(--safe-t,0px) + 9%);text-align:center;color:#0e3a46;animation:klRise 1.1s cubic-bezier(.2,.8,.2,1) both}
.k-load2 .kl-title .eyebrow{letter-spacing:.42em;font-size:13px;font-weight:700;opacity:.75}
.k-load2 .kl-title h1{margin:.15em 0 0;font-size:clamp(34px,7vw,72px);line-height:1;color:#0e3a46;text-shadow:0 2px 0 rgba(255,255,255,.35)}
.k-load2 .kl-foot{position:absolute;left:0;right:0;bottom:calc(var(--safe-b,0px) + 37%);display:grid;justify-items:center;gap:14px;padding:0 20px;animation:klRise 1.1s .15s cubic-bezier(.2,.8,.2,1) both}
.kl-status{font-weight:700;font-size:clamp(15px,2.2vw,19px);color:#f2c55c;display:flex;gap:.6em;align-items:baseline;text-shadow:0 1px 6px rgba(0,0,0,.35)}
.kl-pct{font-variant-numeric:tabular-nums;color:#f4efe2;opacity:.85}
.kl-tip{display:flex;align-items:center;gap:12px;max-width:min(560px,92vw);padding:12px 18px;border-radius:18px;background:rgba(10,43,55,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#f4efe2;font-size:15px;line-height:1.35;animation:klTip .6s ease both}
.kl-tip .k-tip-ic{flex:none;opacity:.9}
@keyframes klDrift{to{transform:translateX(160vw)}}
@keyframes klPulse{50%{transform:scale(1.06);opacity:.9}}
@keyframes klRay{50%{opacity:.45}0%,100%{opacity:1}}
@keyframes klBub{from{transform:translateY(0)}to{transform:translateY(-75vh) translateX(18px)}}
@keyframes klSwim{from{transform:translateX(-12vw)}to{transform:translateX(112vw)}}
@keyframes klSway{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@keyframes klBreath{50%{transform:scale(1.04,1.07)}}
@keyframes klWave{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes klBob{50%{transform:translateY(3px) rotate(-2deg)}}
@keyframes klRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes klTip{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.k-load2 *{animation:none!important}}
.schlank .k-note-slot.below-guide{left:50%;transform:translateX(-50%);top:calc(var(--edge) + var(--safe-t) + 14px + var(--gh,0px));max-width:min(520px,calc(100% - 24px));justify-content:center}
@media (min-width:900px){.schlank .k-note-slot.below-guide{top:calc(var(--edge) + var(--safe-t));max-width:min(440px,calc(100% - 700px))}}
.r36-ziel{position:absolute;left:calc(var(--edge) + var(--safe-l));top:calc(var(--edge) + var(--safe-t));width:max-content;max-width:min(340px,calc(100% - 178px));padding:10px 14px 11px 11px;border-radius:16px;display:grid;gap:9px;pointer-events:auto;color:var(--sandCream,#f2ece1)}
.r36-ziel .haupt{display:flex;gap:11px;align-items:flex-start;text-align:left;color:inherit;min-height:34px}
.r36-ziel .ic{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;background:rgba(242,236,225,.1)}
.r36-ziel .ic svg{width:19px;height:19px;color:var(--ochreGold)}
.r36-ziel .tx{display:grid;gap:3px;min-width:0}
.r36-ziel b{font-size:15px;line-height:1.22;font-weight:650}
.r36-ziel p{margin:0;font-size:13.5px;line-height:1.36;color:var(--sandSecondary)}
.r36-ziel .stat{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--sandSecondary)}
.r36-ziel .stat em{font-style:normal;margin-left:4px}
.r36-ziel .stat i{width:7px;height:7px;border-radius:50%;background:rgba(242,236,225,.22)}
.r36-ziel .stat i.da{background:var(--lagoonTeal)}.r36-ziel .stat i.hier{background:var(--ochreGold);width:16px;border-radius:5px}
.r36-ziel .pk{display:flex;gap:4px;margin-top:2px}.r36-ziel .pk i{width:18px;height:5px;border-radius:3px;background:rgba(242,236,225,.2)}.r36-ziel .pk i.on{background:var(--lagoonTeal)}
.r36-ziel .k-btn{justify-self:start;margin-left:45px;min-height:40px}
.r36-rechts{position:absolute;right:calc(var(--edge) + var(--safe-r));top:calc(var(--edge) + var(--safe-t));display:flex;gap:8px;align-items:center;pointer-events:none}
.r36-rechts > *{pointer-events:auto}
.r36-sauber{display:flex;align-items:center;gap:9px;padding:5px 15px 5px 6px;border-radius:999px;height:48px;color:var(--sandCream,#f2ece1)}
.r36-sauber svg{width:37px;height:37px;color:#c0966a;transition:color 1.5s}.r36-sauber .w{stroke:var(--ochreGold);transition:stroke-dashoffset 1.2s ease,stroke 1.5s}
.r36-sauber.ok svg{color:#5fd4c0}.r36-sauber.ok .w{stroke:var(--lagoonTeal)}
.r36-sauber span{display:grid;line-height:1.15}.r36-sauber b{font-size:15px}.r36-sauber small{font-size:11.5px;color:var(--sandSecondary);white-space:nowrap}
.r36-mehr{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:var(--sandCream,#f2ece1)}.r36-mehr svg{width:20px;height:20px}
.schlank .k-more{left:auto;right:calc(var(--edge) + var(--safe-r));top:calc(var(--edge) + var(--safe-t) + 58px);bottom:auto;transform:none;max-height:calc(100% - 90px);overflow:auto;z-index:40}
.schlank .depth .tick,.schlank .depth .rail,.schlank .depth-lim{display:none}
.depth .stop.locked .ic{position:relative;border:1px dashed rgba(242,236,225,.55)}
/* Runde 42: Fotokarte ohne Scrollen, Lexikon-Marken, Artenanzeige, Korallen-Auswahl */
.fk-hinten{z-index:60;padding:calc(12px + var(--safe-t)) 12px calc(12px + var(--safe-b));overflow:hidden}
.fk{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:22px;width:min(780px,100%);max-height:100%;overflow:hidden;padding:20px;border-radius:24px;background:#fbf4e4;color:#23312f;box-shadow:0 24px 60px rgba(4,16,22,.45);animation:fkRein .45s cubic-bezier(.2,1.25,.4,1)}
.fk.gold{box-shadow:0 0 0 3px #d6a443,0 24px 60px rgba(4,16,22,.45)}
@keyframes fkRein{from{transform:translateY(40px) rotate(-3deg) scale(.9);opacity:0}}
.fk-bild{position:relative;min-height:0;align-self:center}.fk-bild > img{width:100%;aspect-ratio:4/3;max-height:min(58vh,440px);object-fit:cover;border-radius:12px;display:block}
.fk-sterne{position:absolute;left:12px;bottom:10px;display:flex;gap:4px}.fk-sterne i{width:30px;height:30px;color:rgba(255,255,255,.55);filter:drop-shadow(0 1px 3px rgba(0,0,0,.5))}.fk-sterne i.an{color:#ffcf57;animation:fkPop .45s calc(.35s + var(--i)*.14s) cubic-bezier(.2,1.6,.4,1) backwards}.fk-sterne i.an path{fill:currentColor}
.fk-seite{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0;justify-content:center}
.fk-kopf{display:flex;align-items:center;gap:14px}.fk-kopf h2{font-family:var(--serif);font-weight:600;font-size:24px;line-height:1.1;margin:0}.fk-kopf em{font-family:var(--serif);font-size:14px;color:#17677a}
.fk-art{position:relative;flex:none;width:92px;height:92px;border-radius:18px;background:#dfe9e2;display:grid;place-items:center}.fk-art img{width:84px;height:84px;object-fit:contain;transition:filter .7s}.fk-art.um img{filter:brightness(0) opacity(.45)}.fk.neu .fk-art img{animation:fkArt .6s 1.3s cubic-bezier(.2,1.7,.4,1) backwards}
@keyframes fkArt{0%{transform:scale(1)}40%{transform:scale(1.22) rotate(4deg)}}
.fk-stempel{position:absolute;right:-12px;top:-10px;padding:3px 9px;border-radius:6px;background:#d8644a;color:#fff;font-size:14px;transform:rotate(9deg);animation:fkStempel .3s 1.75s cubic-bezier(.3,1.5,.5,1) backwards}@keyframes fkStempel{from{transform:rotate(-14deg) scale(3);opacity:0}}
.fk p{margin:0;font-size:15px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.lx-marken{display:flex;gap:6px}.lx-marken i{width:32px;height:32px;padding:6px;border-radius:50%;color:rgba(35,49,47,.34);border:1.5px dashed rgba(35,49,47,.28)}.lx-marken i.da{color:#fff;background:#17677a;border:1.5px solid #17677a}.lx-marken i.neu{animation:fkPop .5s calc(.9s + var(--i)*.16s) cubic-bezier(.2,1.7,.4,1) backwards}
@keyframes fkPop{from{transform:scale(0) rotate(-40deg)}}
.fk-reihe{display:flex;flex-wrap:wrap;gap:4px}.fk-reihe img{width:34px;height:34px;object-fit:contain;filter:brightness(0) opacity(.2)}.fk-reihe img.da{filter:none}.fk-reihe img.jetzt{animation:fkArt .6s 2s cubic-bezier(.2,1.7,.4,1)}
.fk-knoepfe{display:flex;gap:10px;align-items:center;margin-top:2px}.fk-knoepfe .k-btn{flex:1;min-height:48px;justify-content:center}.fk-rund{width:48px;height:48px;flex:none;border-radius:50%;display:grid;place-items:center;color:#17677a;border:1.5px solid rgba(23,103,122,.4)}.fk-rund svg{width:22px;height:22px}
@media (max-width:640px) and (orientation:portrait){.fk{grid-template-columns:1fr;gap:14px;padding:14px}.fk-bild > img{max-height:36vh}.fk-art{width:74px;height:74px}.fk-art img{width:66px;height:66px}.fk-kopf h2{font-size:21px}}
@media (max-height:480px){.fk{padding:12px;gap:16px}.fk-bild > img{max-height:calc(100vh - 60px)}.fk-seite{gap:7px}.fk p{-webkit-line-clamp:2;font-size:14px}.fk-art{width:60px;height:60px}.fk-art img{width:54px;height:54px}.fk-kopf h2{font-size:19px}.fk-reihe{display:none}}
.arten-pille{display:flex;align-items:center;gap:7px;height:48px;padding:0 14px 0 12px;border-radius:999px;color:var(--sandCream,#f2ece1)}.arten-pille svg{width:23px;height:23px;color:#8fd8cc}.arten-pille b{font-size:15px}.arten-pille small{opacity:.62;font-size:12px;font-weight:500}.arten-pille.voll svg{color:#ffcf57}.arten-pille.hops{animation:apHops .7s cubic-bezier(.2,1.6,.4,1)}@keyframes apHops{30%{transform:scale(1.22)}}
.arten-leiste{position:absolute;right:0;top:58px;display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;width:max-content;max-width:min(322px,calc(100vw - 32px));padding:9px;border-radius:18px;z-index:12;animation:fkRein .3s ease}.arten-leiste button{width:54px;height:54px;border-radius:13px;background:rgba(242,236,225,.1);display:grid;place-items:center}.arten-leiste img{width:46px;height:46px;object-fit:contain;filter:brightness(0) invert(.86) opacity(.42)}.arten-leiste .da img{filter:none}
.fp-flug{position:absolute;left:50%;bottom:24%;pointer-events:none;z-index:8}.fp-flug b{position:absolute;left:0;white-space:nowrap;font-size:22px;color:#ffd977;text-shadow:0 2px 6px rgba(4,22,30,.75);animation:fpAuf 1.9s ease-out forwards;transform:translateX(-50%)}.fp-flug small{font-size:13px}@keyframes fpAuf{0%{opacity:0;transform:translate(-50%,16px) scale(.6)}18%{opacity:1;transform:translate(-50%,0) scale(1.12)}70%{opacity:1}100%{opacity:0;transform:translate(-50%,-64px)}}
.build-pal.rad{width:auto;max-width:calc(100vw - 20px);flex-direction:row;align-items:flex-end;gap:12px;padding:0;background:none}.build-pal.rad .rad-k{position:relative;display:grid;grid-template-columns:1fr;justify-items:center;gap:5px;width:98px;padding:0;background:none;text-align:center;animation:fkPop .4s calc(var(--i)*.07s) cubic-bezier(.2,1.5,.4,1) backwards}.rad-k span{width:88px;height:88px;border-radius:50%;background:#fbf4e4;display:grid;place-items:center;box-shadow:0 8px 20px rgba(4,16,22,.35);transition:transform .15s}.rad-k:active span{transform:scale(.9)}.rad-k img{width:70px;height:70px;object-fit:contain}.rad-k b{font-size:12.5px;line-height:1.15;color:#fff;text-shadow:0 1px 5px rgba(4,22,30,.9);min-height:29px}.build-pal.rad .rad-k em{position:absolute;right:2px;top:0;min-width:28px;padding:4px 7px;border-radius:999px;background:#d6a443;color:#26200f;font-size:13px;font-weight:700}.rad-k:disabled{opacity:.45}.build-pal.rad .rad-zu{width:48px;height:48px;border-radius:50%;display:grid;grid-template-columns:1fr;place-items:center;padding:0;margin-bottom:58px}.rad-zu svg{width:20px;height:20px}
.r14-hilf{width:104px;height:104px;border-radius:50%;display:grid;place-items:center;color:#26200f;background:radial-gradient(circle,#ffd977 0 56%,transparent 57%),conic-gradient(#5fd4c0 calc(var(--k)*360deg),rgba(242,236,225,.3) 0);touch-action:none;animation:hilfP 1.6s ease-in-out infinite;margin:0 auto;user-select:none;-webkit-user-select:none}.r14-hilf svg,.r14-hilf img{width:38px;height:38px}@keyframes hilfP{50%{transform:scale(1.07)}}
.lex-filt{margin-bottom:12px}.lex-filt small{opacity:.65}.lex-item .lx-marken{justify-content:center;gap:3px;margin-top:4px}.lex-item .lx-marken i,.k-panel .lx-marken i{color:rgba(242,236,225,.35);border-color:rgba(242,236,225,.25)}.lex-item .lx-marken i{width:20px;height:20px;padding:3px}.k-panel .lx-marken i.da{color:#0b3340;background:#5fd4c0;border-color:#5fd4c0}.lex-item.gold{box-shadow:0 0 0 2px #d6a443}.lex-item .nm.fehlt{opacity:.4;font-size:17px}.k-panel .k-info .lx-marken{margin:4px 0 12px}
@media (max-width:560px){.arten-pille{position:absolute;right:0;top:122px;height:40px;padding:0 11px 0 9px}.arten-leiste{top:168px}}
@media (prefers-reduced-motion:reduce){.fk,.fk *,.arten-pille,.rad-k,.r14-hilf{animation:none!important}}
.lot{position:relative;z-index:2;display:grid;justify-items:center;gap:5px;margin-top:calc(var(--stop) * -1 + 4px);padding-top:2px}.lot em{font-style:normal;font-size:12px;font-weight:650;color:var(--sandCream,#f2ece1)}
.mit-lot .stop.l-underwater,.mit-lot .depth-lim,.mit-lot .cursor,.mit-lot .tick,.mit-lot .rail,.mit-lot .gmark.l-underwater{visibility:hidden}.mit-lot.depth::after{background:none;border:0;box-shadow:none}
.lot-bahn{position:relative;width:calc(var(--ic) + 10px);height:clamp(112px,24vh,190px);border-radius:14px;border-top:2px solid rgba(214,246,240,.9);background:linear-gradient(180deg,rgba(74,190,184,.75),rgba(20,92,112,.85) 55%,rgba(6,36,52,.95));cursor:ns-resize;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:inset 0 0 0 .5px rgba(242,236,225,.25)}
.lot-bahn::before{content:"";position:absolute;inset:-6px -12px -10px}.lot-grund{position:absolute;left:0;right:0;bottom:0;width:100%;height:12px;border-radius:0 0 13px 13px;pointer-events:none}.lot-grund path{fill:#b9a57c}
.lot-boot{position:absolute;left:50%;top:50%;width:calc(var(--ic) - 2px);height:calc(var(--ic) - 2px);margin:calc(var(--ic) * -.5) 0 0 calc(var(--ic) * -.5 + 1px);border-radius:50%;display:grid;place-items:center;background:var(--ochreGold,#d6a443);color:#26200f;box-shadow:0 3px 10px rgba(0,0,0,.4),0 0 0 3px rgba(255,240,200,.18);transition:top .16s linear;pointer-events:none}.lot-boot svg{width:54%;height:54%}.lot-boot::before,.lot-boot::after{content:"";position:absolute;left:50%;width:7px;height:7px;margin-left:-4px;border:solid rgba(255,250,235,.85);border-width:2px 0 0 2px}.lot-boot::before{top:-9px;transform:rotate(45deg)}.lot-boot::after{bottom:-9px;transform:rotate(225deg)}
.lot-bahn.auf{border-top-color:#ffd470;box-shadow:0 -4px 14px rgba(255,212,112,.6)}.lot-tiere i{position:absolute;width:7px;height:5px;border-radius:50%;background:#ffe3a0;opacity:.85;transition:top .3s;pointer-events:none;box-shadow:0 0 5px rgba(255,227,160,.8)}
.leitbild{width:100%;min-width:190px;aspect-ratio:150/62;border-radius:11px;display:block;order:-1}.r36-ziel.mit-szene{max-width:min(276px,calc(100% - 178px))}.r36-ziel.mit-szene p{color:var(--sandCream,#f2ece1)}
.leitbild *{transform-box:fill-box;transform-origin:center}.lb-wasser{animation:lbW 2.6s linear infinite}@keyframes lbW{to{transform:translateX(20px)}}
.lb-punkte circle{animation:lbP 1.3s ease-in-out infinite}@keyframes lbP{0%,100%{opacity:.25}40%{opacity:1}}.lb-pin{animation:lbPin .9s ease-in-out infinite alternate}@keyframes lbPin{to{transform:translateY(5px)}}
.lb-fahrt{animation:lbF 3.4s ease-in-out infinite}@keyframes lbF{0%{transform:translateX(0)}70%,88%{transform:translateX(84px)}100%{transform:translateX(84px);opacity:0}}
.lb-sink{animation:lbS 3.2s ease-in infinite}@keyframes lbS{0%,30%{transform:translateY(-4px);opacity:0}38%{opacity:1}85%,100%{transform:translateY(19px);opacity:1}}.lb-steig{animation:lbSt 3.2s ease-in infinite}@keyframes lbSt{0%,30%{transform:none}85%{transform:translateY(-20px);opacity:1}100%{transform:translateY(-20px);opacity:0}}
.lb-ballon{animation:lbB 3.2s ease-in infinite}@keyframes lbB{0%,30%{transform:none}90%,100%{transform:translateY(-14px)}}.lb-ballon.ab{animation-direction:reverse}
.lb-tipp{animation:lbT 3.2s infinite}@keyframes lbT{0%,8%{transform:translate(8px,12px);opacity:0}18%{transform:none;opacity:1}24%{transform:scale(.86)}30%{transform:none;opacity:1}42%,100%{transform:translate(8px,12px);opacity:0}}.lb-welle{transform-origin:0 0;animation:lbWe 3.2s infinite}@keyframes lbWe{0%,22%{transform:scale(.2);opacity:0}25%{opacity:1}42%,100%{transform:scale(1.7);opacity:0}}
.lb-knopf{animation:lbK 3.2s infinite}@keyframes lbK{0%,22%,34%,100%{fill:#14292b}26%{fill:#d6a443}}.lb-netz{animation:lbN 3.2s ease-in infinite}@keyframes lbN{0%,50%{transform:none}100%{transform:translateY(-44px) rotate(12deg);opacity:0}}.lb-strahl{animation:lbStr 3.2s infinite}@keyframes lbStr{0%,24%{opacity:0}28%,50%{opacity:1}56%,100%{opacity:0}}
.lb-hoch{animation:lbH 3.2s ease-in-out infinite}@keyframes lbH{0%,25%{transform:none}90%,100%{transform:translateY(-13px)}}.lb-oel circle{animation:lbO 3.2s infinite}@keyframes lbO{0%{opacity:0}15%,50%{opacity:.9}66%,100%{opacity:0}}.lb-ran{animation:lbR 3.2s ease-out infinite}@keyframes lbR{0%{transform:translateX(-34px)}45%,100%{transform:translateX(12px)}}
.lb-hinher{animation:lbHi 3.2s ease-in-out infinite}@keyframes lbHi{0%,100%{transform:translateX(-32px)}50%{transform:translateX(38px)}}.lb-fleck{animation:lbFl 3.2s linear infinite}@keyframes lbFl{0%{opacity:.8}85%,100%{opacity:0;transform:scaleX(.4)}}
.lb-anbord{animation:lbA 3.2s ease-in-out infinite}@keyframes lbA{0%,30%{transform:none}55%{transform:translate(-26px,-22px) rotate(-60deg)}72%,92%{transform:translate(-46px,-6px) rotate(-90deg)}100%{transform:translate(-46px,-6px) rotate(-90deg);opacity:0}}
.lb-glut{animation:lbP 1.6s ease-in-out infinite}.lb-wuchs{transform-origin:50% 100%;animation:lbWu 3.2s infinite}.lb-wuchs.zwei{animation-delay:.18s}@keyframes lbWu{0%,30%{transform:scale(0)}48%{transform:scale(1.7)}56%,92%{transform:scale(1.5)}100%{transform:scale(1.5);opacity:0}}
.lb-anland{animation:lbAl 3.2s infinite}@keyframes lbAl{0%,18%{transform:translate(-26px,-22px)}36%{transform:translate(-8px,-24px)}48%{transform:none}92%{transform:translate(46px,8px);opacity:1}100%{transform:translate(46px,8px);opacity:0}}.lb-anbordk{animation:lbAl 3.2s infinite reverse}
.lb-laufen{animation:lbLa 3.2s linear infinite}@keyframes lbLa{0%{transform:none}90%{transform:translateX(66px);opacity:1}100%{transform:translateX(66px);opacity:0}}.lb-weg{animation:lbWg 3.2s infinite}@keyframes lbWg{0%,40%{transform:none;opacity:1}50%,100%{transform:translateY(-16px) scale(.3);opacity:0}}.lb-weg.zwei{animation-delay:1.05s}
.lb-treppe{animation:lbTr 3.4s infinite}@keyframes lbTr{0%{transform:none}22%{transform:translate(18px,0)}28%,46%{transform:translate(24px,-11px)}52%,70%{transform:translate(46px,-22px)}78%,100%{transform:translate(74px,-33px)}}.lb-wimpel{transform-origin:0 50%;animation:lbPin .5s ease-in-out infinite alternate;}.lb-fisch{animation:lbFi 3.2s infinite}@keyframes lbFi{0%{transform:translateX(-46px)}45%,100%{transform:none}}
.lb-sucher{animation:lbSu 3.2s infinite}@keyframes lbSu{0%,34%{transform:scale(1.5);opacity:.2}48%,100%{transform:none;opacity:1}}.lb-blitz{opacity:0;animation:lbBl 3.2s infinite}@keyframes lbBl{0%,64%,78%,100%{opacity:0}67%{opacity:.9}}.lb-haken{animation:lbPin 1.2s ease-in-out infinite alternate}
.lb-einbau{animation:lbE 3.2s ease-in infinite}@keyframes lbE{0%{transform:translateY(-14px)}55%,100%{transform:translateY(12px)}}.lb-ablad{animation:lbAb 3.2s infinite}@keyframes lbAb{0%,20%{transform:none}50%{transform:translate(26px,-16px)}72%,92%{transform:translate(52px,2px);opacity:1}100%{transform:translate(52px,2px);opacity:0}}
.lb-sacht{animation:lbSa 3.2s ease-out infinite}@keyframes lbSa{0%{transform:translateX(-14px)}50%,100%{transform:translateX(26px)}}.lb-loesen{animation:lbLo 3.2s infinite}@keyframes lbLo{0%,52%{opacity:1}70%,100%{opacity:0;transform:scale(1.5)}}.lb-schild{animation:lbSc 3.2s infinite}@keyframes lbSc{0%,64%{transform:none}100%{transform:translate(22px,-4px)}}
@media (prefers-reduced-motion:reduce){.leitbild *{animation:none!important}}
.goal .pin.tun em{display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 16px 0 12px;border-radius:999px;background:#ffd470;color:#14292b;font-style:normal;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 6px 18px rgba(4,24,32,.45)}.goal .pin.tun em svg{width:22px;height:22px;filter:none}.goal .pin.tun em svg path,.goal .pin.tun em svg circle{fill:none;stroke:currentColor}.goal.l-underwater:has(.tun){opacity:1}
.motive{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--edge,16px) + var(--safe-b,0px) + 104px);display:flex;gap:9px;z-index:6}.motive button{width:52px;height:52px;border-radius:50%;padding:5px;background:rgba(14,46,56,.66);border:1.5px solid rgba(242,236,225,.3);display:grid;place-items:center;transition:transform .2s,border-color .2s}.motive button img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(.88);opacity:.75}.motive button.da img{filter:none;opacity:1}.motive button.an{border-color:#ffd470;transform:scale(1.14);box-shadow:0 0 0 3px rgba(255,212,112,.25)}.motive button.an img{opacity:1}
.wolkwahl{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}.wolkwahl button{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid rgba(242,236,225,.25);font-size:13px;color:inherit;background:transparent}.wolkwahl button.on{background:var(--ochreGold,#d6a443);color:#26200f;border-color:transparent;font-weight:650}
@media (max-width:640px){.k-photo .zlupe{left:16px!important;top:calc(var(--safe-t,0px) + 66px)!important;right:auto!important}.k-photo:has(.motive) .desc{display:none}}
@media (max-height:520px){.r36-ziel.mit-szene{display:flex;align-items:center;gap:10px;max-width:330px;padding:8px 12px 8px 8px}.leitbild{order:-1;flex:none;width:104px;min-width:104px;aspect-ratio:3/2.3}.r36-ziel.mit-szene .ic{display:none}.r36-ziel.mit-szene p{display:block;font-size:12.5px;line-height:1.3}.r36-ziel.mit-szene .k-btn{display:none}.schlank:has(.r36-ziel) .k-funk{left:calc(var(--edge) + var(--safe-l) + 344px)!important;right:calc(var(--edge) + var(--safe-r) + 190px)!important;width:auto!important;max-width:none!important;transform:none!important;top:calc(var(--edge) + var(--safe-t))!important}.lot-bahn{height:84px}.lot em{display:none}.mit-lot.depth{top:42%}.k-funk-knopf{right:calc(var(--edge) + var(--safe-r) + 66px)!important}}
.strand-pille{position:absolute;left:calc(var(--edge) + var(--safe-l));bottom:calc(var(--edge) + var(--safe-b));display:flex;align-items:center;gap:9px;height:44px;padding:0 15px 0 12px;border-radius:14px;color:var(--sandCream,#f2ece1);animation:strandHops .35s}.strand-pille svg{width:20px;height:20px;color:#8fd6a0}.strand-pille i{width:64px;height:6px;border-radius:3px;background:rgba(242,236,225,.2);overflow:hidden}.strand-pille u{display:block;height:100%;background:#8fd6a0;border-radius:3px}.strand-pille small{opacity:.7}.strand-pille.voll{box-shadow:0 0 0 2px #8fd6a0}@keyframes strandHops{40%{transform:translateY(-5px)}}
.k-photo .zlupe{position:absolute;left:calc(16px + var(--safe-l));top:calc(16px + var(--safe-t));padding:10px 16px;min-height:44px;border-radius:999px;font-size:14px;color:var(--sandSecondary);pointer-events:auto}.k-photo .zlupe.on{color:#26200f;background:#d6a443}
.tief-karte-mini{position:absolute;right:calc(var(--edge) + var(--safe-r));top:calc(var(--edge) + var(--safe-t) + 62px);width:112px;height:137px;border-radius:14px;pointer-events:none;opacity:.92}
.schlank .walk-chip{top:auto;bottom:calc(var(--edge) + var(--safe-b));left:50%;right:auto;transform:translateX(-50%)}
.schlank.modal-open .r36-ziel,.schlank.modal-open .r36-sauber,.umschlag .r36-ziel,.umschlag .r36-rechts{opacity:0;pointer-events:none}
.schlank.modal-open .r36-mehr{z-index:41}
.schlank .r16-ach-banner{top:auto;right:auto;left:50%;transform:translateX(-50%);bottom:calc(var(--edge) + var(--safe-b) + 62px)}
@media (max-height:520px) and (orientation:landscape){.schlank.modal-open .r36-mehr{display:none}}
.r36-weg{list-style:none;margin:0 0 12px;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.r36-weg li{display:grid;justify-items:center;gap:5px;text-align:center;position:relative;color:var(--sandSecondary)}
.r36-weg li::before{content:"";position:absolute;top:14px;left:-50%;width:100%;height:2px;background:rgba(242,236,225,.16)}.r36-weg li:first-child::before{display:none}
.r36-weg i{position:relative;z-index:1;font-style:normal;width:29px;height:29px;border-radius:50%;display:grid;place-items:center;background:#1d3a3e;border:2px solid rgba(242,236,225,.22);font-size:13px}
.r36-weg i svg{width:15px;height:15px}.r36-weg b{font-size:11px;line-height:1.2;font-weight:550}
.r36-weg .da i{background:var(--lagoonTeal);color:#0d2a2c;border-color:transparent}.r36-weg .da::before,.r36-weg .hier::before{background:var(--lagoonTeal)}
.r36-weg .hier{color:var(--sandCream,#f2ece1)}.r36-weg .hier i{border-color:var(--ochreGold);color:var(--ochreGold)}
.k-panel .up.dran{outline:2px solid var(--ochreGold);outline-offset:2px}
@media (max-width:640px){.leitbild{min-width:0}.r36-ziel.mit-szene{max-width:min(210px,calc(100% - 178px))}.motive{bottom:calc(var(--safe-b,0px) + 190px)}.motive button{width:46px;height:46px}.r36-ziel{max-width:calc(100% - 190px);padding:8px 10px 9px 9px}.r36-ziel .ic{display:none}.r36-ziel .k-btn{margin-left:0}.r36-ziel b{font-size:14px}.r36-ziel p{font-size:12.5px}.r36-sauber small{display:none}.r36-sauber{padding-right:11px;height:44px}.r36-mehr{width:44px;height:44px}}
.schlank .r15-finale{padding:16px 16px 22px}.schlank .r15-finale-card{width:min(620px,94vw);padding:13px 20px 15px;gap:6px}.schlank .r15-finale-card h2{font-size:20px}.schlank .r15-finale-card .r13-cel-acts{margin-top:4px}
.r36-sprache{padding:4px 12px;display:flex}
@media (min-aspect-ratio:5/4){.k-title-foot{justify-content:flex-end!important;padding-right:calc(28px + var(--safe-r,0px))!important}.k-title-panel{width:min(460px,46vw)}}
@media (max-width:1079px) and (orientation:portrait){.depth{top:56%!important;transform:translateY(-50%)!important}}
.modal-open .r15-we{display:none}
/* ===== Einheitliche Bedienung (23.12.): ein Knopf, ein Umschalter, ein Schalter. Türkis = tun oder an, Gold = Ziel und Forschungspunkte ===== */
.k-btn,.k-btn.small{border-radius:999px;border:1.5px solid rgba(242,236,225,.26);background:rgba(15,59,69,.92);color:var(--sandCream);font-weight:600;box-shadow:0 3px 0 #0a1f24}
.k-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #0a1f24}
.k-btn.primary,.k-btn.small.primary,.k-btn.small.on{background:linear-gradient(180deg,#52d4c2,#2aa89b);color:#06232b;border-color:#1c7d73;font-weight:700;box-shadow:0 3px 0 #155c55}
.k-btn.primary:active,.k-btn.small.on:active{box-shadow:0 1px 0 #155c55}
.k-btn:disabled{opacity:.5}
.seg,.k-map .seg,.diary .seg,.sp-sheet .seg{border-radius:999px;border:1px solid var(--hair);background:rgba(6,26,33,.5);padding:3px;gap:2px;overflow:visible}
.seg button,.k-map .seg button,.diary .seg button{border-radius:999px;border:0!important;min-height:36px;font-weight:500;color:var(--sandSecondary)}
.seg button.on,.k-map .seg button.on,.diary .seg button.on{background:var(--lagoonTeal);color:var(--petrolDeep);font-weight:700}
.k-schalter{margin-left:auto;flex:none;position:relative;width:38px;height:22px;border-radius:99px;background:rgba(242,236,225,.2);transition:background .18s}
.k-schalter::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:var(--sandCream);transition:transform .18s}
.k-schalter.an{background:var(--lagoonTeal)}.k-schalter.an::after{transform:translateX(16px)}
.set-row input[type="checkbox"]{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:44px;height:26px;border-radius:99px;background:rgba(242,236,225,.2);cursor:pointer;transition:background .18s;margin:0}
.set-row input[type="checkbox"]::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:var(--sandCream);transition:transform .18s}
.set-row input[type="checkbox"]:checked{background:var(--lagoonTeal)}.set-row input[type="checkbox"]:checked::after{transform:translateX(18px)}
.set-row .seg{margin:0}
.k-panel{border-radius:18px;border-color:#14292b}.k-panel header{padding:14px 16px 12px}.k-panel header h3{font-size:21px}
.k-more{border-radius:18px!important;padding:8px;min-width:236px}.k-more hr{width:100%;border:0;border-top:1px solid var(--hair);margin:5px 0}.k-more button{border-radius:12px;height:42px}.k-more button[aria-pressed="false"]{background:none}
.k-more button:hover,.dock button:hover{background:rgba(242,236,225,.08)}
.dock button.on{background:rgba(52,191,166,.22)}
.up.kurz{grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:12px;row-gap:6px;padding:10px 12px}
.up.kurz .up-ic{width:44px;height:44px}.up.kurz .tt small{color:var(--sandSecondary);font-size:12.5px;line-height:1.3}
.up.kurz .preis{color:var(--ochreGold);font-weight:700;font-size:14px}
.up.kurz details{grid-column:2/-1;font-size:13px;color:var(--sandSecondary)}.up.kurz summary{cursor:pointer;font-size:12.5px;color:var(--lagoonTeal);list-style:none}.up.kurz summary::-webkit-details-marker{display:none}.up.kurz details p{margin:5px 0 3px;font-size:13px}.up.kurz details small{display:block;font-size:12px}
.k-map{width:min(980px,calc(100% - 28px))}.k-map-grid{grid-template-columns:minmax(0,1fr) 288px}.k-map .mapwrap{width:min(100%,calc(100vh - 336px));min-width:min(100%,300px)}
.k-map .mapsecs{max-height:min(420px,calc(100vh - 360px))}.k-map .secrow{font-size:13px;border-radius:12px}.k-map .secrow-main{grid-template-columns:minmax(0,1fr) 38px 40px}.k-map .sectier{display:none}.k-map .mapsecs{grid-auto-rows:max-content}.k-map .secrow{flex-shrink:0;height:auto}.k-map .secrow.zwei{flex-wrap:wrap;justify-content:flex-end;padding-bottom:7px}.k-map .secrow.zwei .secrow-main{flex:1 1 100%}.k-map .secpct{font-size:12px}
.k-map .maplegende{font-size:12.5px;color:var(--sandSecondary)}.k-map .maplegende summary{cursor:pointer;padding:4px 2px;color:var(--lagoonTeal)}
@media (max-width:760px){.k-map-grid{grid-template-columns:1fr}.k-map .mapwrap{width:min(100%,46vh)}.k-map .mapsecs{max-height:none}}
.k-note .k-note-tx{-webkit-line-clamp:unset;display:block;overflow:visible}
/* Ladebild: echtes Spielbild, das mit dem Ladestand lebendig wird */
@property --lp{syntax:'<number>';inherits:true;initial-value:0}
.k-lade{position:fixed;inset:0;z-index:60;overflow:hidden;background:#24424c;--lp:var(--p);transition:--lp 1s cubic-bezier(.3,.6,.3,1),opacity .7s ease .1s}
.k-lade.out{opacity:0;pointer-events:none}
.kl-bild{--w:max(100vw,141.6vh);--h:max(100vh,70.7vw);position:absolute;width:var(--w);height:var(--h);left:calc((100vw - var(--w))*.56);top:calc((100vh - var(--h))*.04);animation:klNah 24s ease-out both;transform-origin:50% 46%}
.kl-bild img{position:absolute;inset:0;width:100%;height:100%;display:block}
.kl-bild .lebt{-webkit-mask-image:radial-gradient(circle at 49.8% 49%,#000 calc(var(--lp)*74% - 5%),transparent calc(var(--lp)*74%));mask-image:radial-gradient(circle at 49.8% 49%,#000 calc(var(--lp)*74% - 5%),transparent calc(var(--lp)*74%))}
.kl-bild .ring{position:absolute;inset:0;background:radial-gradient(circle at 49.8% 49%,transparent calc(var(--lp)*74% - 6%),rgba(255,248,226,.5) calc(var(--lp)*74% - 2.4%),transparent calc(var(--lp)*74%))}
.kl-fuss{position:absolute;left:0;right:0;bottom:0;padding:120px 24px calc(var(--safe-b,0px) + 34px);display:grid;justify-items:center;gap:12px;background:linear-gradient(180deg,rgba(9,36,45,0),rgba(9,36,45,.62) 46%,rgba(9,36,45,.86));color:var(--sandCream)}
.kl-fuss h1{margin:0 0 4px;font-family:var(--serif);font-weight:600;font-size:clamp(36px,6vw,60px);line-height:1.05;text-align:center;text-shadow:0 2px 14px rgba(4,22,28,.55)}
.kl-balken{width:min(440px,84vw);height:8px;border-radius:99px;background:rgba(242,236,225,.22);overflow:hidden}
.kl-balken i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#2aa89b,#52d4c2);transform-origin:0 50%;transform:scaleX(var(--p));transition:transform 1s cubic-bezier(.3,.6,.3,1)}
.kl-stand{width:min(440px,84vw);display:flex;justify-content:space-between;gap:12px;font-size:14.5px;font-weight:600}
.kl-tipp{display:flex;align-items:center;gap:11px;max-width:min(500px,88vw);min-height:44px;margin-top:4px;padding:8px 18px 8px 12px;border-radius:999px;background:rgba(15,45,54,.8);border:1px solid var(--hair);font-size:14px;line-height:1.35;animation:kFade .5s}
.kl-tipp svg{width:20px;height:20px;display:block;color:var(--lagoonTeal)}
@keyframes klNah{from{transform:scale(1.07)}to{transform:scale(1)}}
@media (max-height:520px){.kl-fuss{padding:60px 20px 14px;gap:8px}.kl-tipp{display:none}}
@media (prefers-reduced-motion:reduce){.kl-bild{animation:none}}
.up.kurz .rumpf{display:grid;place-items:center;border-radius:12px;background:#1c4f6b;color:var(--sandCream)}.up.kurz .rumpf svg{width:24px;height:24px}
/* Startbild auf dem Handy: Kopf schmal, Knöpfe zwei mal zwei, Kora bleibt frei */
@media (max-width:480px){.sp-top{padding-left:12px;padding-right:12px;gap:8px}.k-title-logo{padding:6px 12px 6px 8px;gap:8px;white-space:nowrap}.k-title-logo img{width:28px;height:28px}.k-title-logo b{font-size:16px}.k-title-logo small,.k-title-clay .sp-fp{display:none}
.k-title-btns{display:grid;grid-template-columns:1fr 1fr;gap:9px}.k-pill-btn,.k-pill-btn.pri{padding:0 8px;font-size:14.5px;min-height:46px;white-space:nowrap}.k-title-panel{gap:9px;padding:14px 14px 12px}.k-title-sub{font-size:13.5px}}
.k-map .seg{margin:0}
@media (max-width:480px){.up.kurz{grid-template-columns:44px minmax(0,1fr)}.up.kurz .k-btn,.up.kurz .preis,.up.kurz>.ok{grid-column:2;justify-self:start}
.k-map .mapctl{gap:6px}.k-map .mapctl .seg-icons{display:none}.k-map .seg button{padding:6px 10px;font-size:12.5px;min-height:36px}.k-map .seg button svg{display:none}}
/* Handy quer: wenig Höhe */
@media (max-height:520px) and (orientation:landscape){
.k-title-foot{padding-bottom:10px!important}.k-title-panel{max-height:calc(100vh - 20px);overflow:auto}.k-title-sub,.learn-title-row small,.r18-foot-meta{display:none}
.r36-ziel p{display:none}.r36-ziel{padding:7px 14px 8px 8px}
.k-ui .dock{top:auto;bottom:10px;transform:none;width:52px;border-radius:16px!important}.k-ui .dock button{min-height:44px;padding:4px 2px}.k-ui .dock button span{display:none}
.k-ui .depth{top:66px!important;bottom:auto!important;transform:none!important}
.k-panel{top:8px;bottom:8px;right:calc(10px + var(--safe-r))}.k-panel header{padding:8px 14px}.k-panel header h3{font-size:18px}.schlank.modal-open .shutter-btn{display:none}
.k-note-slot.below-guide{top:62px}}
/* Zielzeiger: feiner Kompass-Winkel mit Entfernung, passend zu den Glasflächen */
.goal .pin svg.winkel,.goal .edge svg.winkel{width:26px;height:26px;overflow:visible;filter:drop-shadow(0 1px 2px rgba(6,26,33,.55))}
.goal .winkel path{fill:none!important;stroke:var(--gc)!important;stroke-width:2.6!important;stroke-linecap:round;stroke-linejoin:round}
.goal .edge .winkel{transform:rotate(var(--ang,0rad))}.goal .edge .winkel path{animation:zielZug 1.8s ease-in-out infinite}
@keyframes zielZug{0%,100%{transform:translateY(1.5px)}50%{transform:translateY(-2px)}}
.goal .pin b,.goal .edge b{background:rgba(14,30,36,.66);box-shadow:inset 0 0 0 1px rgba(242,236,225,.2);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);color:#fdf3d8;font-weight:600;font-size:12px;padding:2px 9px;margin-top:0}
.goal .pin b{top:-20px}.goal.l-underwater{opacity:.9}
/* Ort und Koordinaten wie auf einer Seekarte */
.r36-ort{position:absolute;right:6px;top:53px;font-size:11.5px;line-height:1.2;letter-spacing:.02em;color:var(--sandCream);text-shadow:0 1px 3px rgba(4,22,28,.9),0 0 8px rgba(4,22,28,.55);pointer-events:none;white-space:nowrap;transition:opacity .3s}
.schlank.modal-open .r36-ort,.umschlag .r36-ort{opacity:0}
.k-ui .r36-ziel,.k-ui .r36-sauber,.k-ui .r36-mehr{background:rgba(14,30,36,.86)}
@media (prefers-reduced-motion:reduce){.goal .edge .winkel path{animation:none}}

/* Eigene Markierung (Karte) */
.k-marke{position:fixed;left:0;top:0;z-index:4;pointer-events:none;color:#e9e1ff;font-size:12px;text-align:center}
.k-marke svg{position:absolute;left:-13px;top:-13px;width:26px;height:26px;transform:rotate(var(--w,0));fill:#b79bff;stroke:#1b2344;stroke-width:1.4;stroke-linejoin:round}
.k-marke b{position:absolute;top:15px;left:0;transform:translateX(-50%);padding:2px 8px;border-radius:999px;background:rgba(20,22,48,.78);white-space:nowrap;font-weight:600}
.k-marke.da svg{animation:markeHuepf 1.4s ease-in-out infinite}
@keyframes markeHuepf{50%{margin-top:-7px}}
.mapmarke{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}.mapwrap.setzen canvas{cursor:crosshair;box-shadow:0 0 0 2px #b79bff}
/* Fahrzeugwechsel: Die Wasserlinie zieht durchs Bild, dahinter bleibt die Welt sichtbar */
.k-layerfx.fx-dive .fx-sheet{background:linear-gradient(180deg,rgba(150,226,226,.62) 0%,rgba(38,140,158,.42) 16%,rgba(13,61,82,.34) 60%,rgba(13,61,82,0) 100%);fill:rgba(190,240,238,.8);animation:fxDurch 1.75s cubic-bezier(.35,.05,.4,1) forwards!important}
.k-layerfx.fx-rise .fx-sheet{background:linear-gradient(180deg,rgba(150,226,226,.62) 0%,rgba(38,140,158,.42) 16%,rgba(13,61,82,.34) 60%,rgba(13,61,82,0) 100%);fill:rgba(190,240,238,.8);opacity:1;animation:fxDurchAb 1.75s cubic-bezier(.35,.05,.4,1) forwards!important}
.k-layerfx.fx-rise .fx-sheet svg{display:block}
@keyframes fxDurch{0%{transform:translateY(104%)}100%{transform:translateY(-112%)}}
@keyframes fxDurchAb{0%{transform:translateY(-106%)}100%{transform:translateY(108%)}}
.k-layerfx .fx-clouds b{opacity:0;background:radial-gradient(closest-side,rgba(255,255,255,.72),rgba(240,248,250,.5) 50%,rgba(240,248,250,0));animation:fxWolke 1.7s ease-in-out forwards!important}
.k-layerfx .fx-clouds b:nth-child(5){display:none}
.k-layerfx.fx-lift .fx-clouds b{--y0:-55vh;--y1:75vh}.k-layerfx.fx-land .fx-clouds b{--y0:65vh;--y1:-75vh}
@keyframes fxWolke{0%{transform:translate(0,var(--y0)) scale(.8);opacity:0}40%{opacity:.95}100%{transform:translate(var(--dx),var(--y1)) scale(1.25);opacity:0}}
.r13-siegel{width:64px;height:64px;flex:none;fill:#1f8d92;stroke:#f1c766;stroke-width:3;animation:siegel .9s cubic-bezier(.2,1.4,.4,1) both}.r13-siegel .i{fill:none;stroke-width:1.2;stroke-dasharray:2 3}.r13-siegel path{fill:none;stroke:#f7efdd;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.r13-siegel .b{fill:#8fd6a4;stroke:#e9f7e4;stroke-width:1.6}
@keyframes siegel{0%{transform:scale(0) rotate(-40deg)}100%{transform:none}}

/* ===== Runde 44: ein Raster für alle Anzeigen. Vier Ecken, ein Rand (--e), eine Bauhöhe (--hs), ein Abstand (--ab) ===== */
.schlank{--e:16px;--hs:52px;--ab:12px;--shutter:52px;--glas:rgba(11,42,54,.84);--l:calc(var(--e) + var(--safe-l));--r:calc(var(--e) + var(--safe-r));--o:calc(var(--e) + var(--safe-t));--u:calc(var(--e) + var(--safe-b))}
@media (min-width:900px) and (min-height:621px){.schlank{--e:22px;--hs:56px;--shutter:56px;--ab:14px}}
.schlank .ui-ecke,.schlank .ui-status{position:absolute;display:flex;pointer-events:auto}
.schlank .ui-ecke{right:var(--r);top:var(--o);gap:var(--ab)}
.schlank .ui-rund,.schlank .shutter-btn{width:var(--hs);height:var(--hs);border-radius:50%;display:grid;place-items:center;color:var(--sandCream);background:var(--glas);border:1px solid rgba(242,236,225,.16);box-shadow:0 4px 14px rgba(6,26,33,.28);padding:0}
.schlank .ui-rund svg{width:24px;height:24px}.schlank .ui-rund.on{background:var(--ochreGold);color:var(--petrolDeep)}
.schlank .r36-ort{position:absolute;right:2px;top:calc(var(--hs) + 9px);display:grid;justify-items:end;gap:1px;font-size:12.5px}.schlank .r36-ort b{font-weight:600}.schlank .r36-ort small{font-size:11px;opacity:.82}
.schlank .r36-ziel{left:var(--l);top:var(--o);min-height:var(--hs);background:var(--glas);border:1px solid rgba(242,236,225,.16);border-radius:18px;box-shadow:0 4px 14px rgba(6,26,33,.28);align-content:center;padding:8px 14px 9px 12px;max-width:min(320px,calc(100% - var(--hs) * 2 - var(--ab) * 2 - var(--l) - var(--r)))}
.schlank .r36-ziel.mit-szene{padding:8px 8px 11px;max-width:min(268px,calc(100% - var(--hs) * 2 - var(--ab) * 2 - var(--l) - var(--r)))}.schlank .r36-ziel.mit-szene .haupt{padding:0 6px}.schlank .r36-ziel .k-btn{margin:0 6px}
.schlank .ui-status{left:var(--l);bottom:var(--u);height:var(--hs);align-items:stretch;border-radius:999px;background:var(--glas);border:1px solid rgba(242,236,225,.16);box-shadow:0 4px 14px rgba(6,26,33,.28);color:var(--sandCream);padding:0 5px;opacity:1}
.ui-status button{position:static!important;display:flex;align-items:center;gap:7px;padding:0 9px 0 5px;border-radius:999px!important;background:none!important;border:0;box-shadow:none!important;max-width:none!important;color:inherit}.ui-status button:active{transform:scale(.96)}
.ui-status button+button{position:relative!important;margin-left:7px}.ui-status button+button::before{content:"";position:absolute;left:-4px;top:28%;bottom:28%;width:1px;background:rgba(242,236,225,.18)}
.ui-status b{font-size:15px;font-weight:650;line-height:1}.ui-status b small{font-size:11.5px;font-weight:500;opacity:.66;margin-left:1px}
.st-ring{position:relative;width:34px;height:34px;display:grid;place-items:center;flex:none}.st-ring>svg:first-child{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:rgba(242,236,225,.16);stroke-width:2.6}.st-ring .w{stroke:currentColor;stroke-linecap:round;transition:stroke-dasharray .9s ease}.st-ring>svg:last-child{width:17px!important;height:17px!important;color:inherit!important}
.st-hops{animation:stHops .45s cubic-bezier(.2,1.6,.4,1)}@keyframes stHops{0%{transform:none}40%{transform:translateY(-4px) scale(1.05)}}.ui-status .st-fracht.voll .st-ring{animation:kBang 1.2s ease-in-out infinite}
.schlank .shutter-btn{right:var(--r);bottom:var(--u);background:radial-gradient(circle at 50% 30%,#1B4E60,#0B2A36 78%)}.schlank .shutter-btn svg{width:24px;height:24px}
.schlank .shutter-btn.near{border-color:var(--ochreGold);animation:camNah 2s ease-in-out infinite}@keyframes camNah{0%,100%{box-shadow:0 4px 14px rgba(6,26,33,.28),0 0 0 0 rgba(230,173,71,.0)}50%{box-shadow:0 4px 14px rgba(6,26,33,.28),0 0 0 6px rgba(230,173,71,.32)}}
.schlank .walk-act{right:var(--r)!important;left:auto!important;bottom:calc(var(--u) + var(--hs) + var(--ab))!important;height:var(--hs)!important;border-radius:999px!important;transform:none}
.schlank .strand-pille{left:var(--l);bottom:calc(var(--u) + var(--hs) + var(--ab));height:44px;border-radius:999px;background:var(--glas)}
.schlank .walk-chip{left:var(--l)!important;right:auto!important;top:auto!important;bottom:calc(var(--u) + var(--hs) + var(--ab) * 2 + 44px)!important;transform:none!important;height:36px;border-radius:999px;background:var(--glas)}
.schlank .r14-sonar-bar{right:var(--r)!important;bottom:calc(var(--u) + var(--hs) * 2 + var(--ab) * 2)!important}
.schlank .k-more{right:var(--r)!important;left:auto!important;top:calc(var(--o) + var(--hs) + var(--ab))!important;bottom:auto!important;transform:none!important;max-height:calc(100% - var(--o) - var(--hs) - var(--u) - var(--ab))}
.schlank .k-funk{top:calc(var(--o))!important}@media (max-width:1079px){.schlank .k-funk{left:var(--l)!important;right:var(--r)!important;top:calc(var(--o) + max(var(--hs), var(--gh,0px)) + var(--ab))!important;width:auto;transform:none}}
.schlank .build-pal,.schlank .place-bar{bottom:calc(var(--u) + var(--hs) + var(--ab))!important}
.schlank.modal-open .ui-status,.schlank.modal-open .ui-ecke .ui-rund,.schlank.modal-open .r36-ort,.umschlag .ui-status,.umschlag .ui-ecke,.umschlag .hoehe{opacity:0;pointer-events:none}.schlank.quiet .ui-status.surf,.schlank.quiet .ui-rund.surf{opacity:.8}
/* Höhenregler: eine Säule, ein Knopf */
.k-ui .hoehe.depth{position:absolute!important;left:var(--l)!important;right:auto!important;top:auto!important;bottom:calc(var(--u) + var(--hs) + var(--ab))!important;transform:none!important;width:46px;margin-left:calc((var(--hs) - 46px) / 2);padding:0;border:1px solid rgba(242,236,225,.18);border-radius:23px;overflow:visible;background:linear-gradient(180deg,rgba(11,42,54,.72),rgba(18,59,75,.80));box-shadow:0 4px 14px rgba(6,26,33,.28);transition:height .55s cubic-bezier(.3,1.1,.4,1);touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none}
.k-ui .hoehe.depth::after{display:none}.hz-meer{position:absolute;left:0;right:0;top:69px;bottom:0;border-radius:0 0 22px 22px;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,rgba(52,191,166,.38),rgba(27,78,96,.55) 40%,rgba(11,42,54,.9))}
.hz-meer>svg:first-child{position:absolute;left:0;top:-5px;width:200%;height:7px;fill:rgba(120,214,200,.6);animation:hzWelle 5s linear infinite}@keyframes hzWelle{to{transform:translateX(-24px)}}.hz-grund{position:absolute;left:0;right:0;bottom:0;width:100%;height:9px;fill:#C9B388;opacity:0;transform:translateY(9px);transition:opacity .4s .25s,transform .5s .25s}.unten .hz-grund{opacity:1;transform:none}
.k-ui .hoehe .stop{position:relative;width:100%;display:grid;place-items:center;padding:0;gap:0;background:none;border:0;box-shadow:none;border-radius:23px;color:var(--sandCream)}.hoehe .stop svg{width:20px;height:20px;opacity:.72;transition:opacity .3s}.hoehe .stop.on svg{opacity:0}.k-ui .hoehe .stop.locked{opacity:1;filter:none}.hoehe .stop.locked svg{opacity:.26}
.hoehe .stop.tgt::after{content:"";position:absolute;right:3px;top:50%;width:7px;height:7px;margin-top:-3.5px;border-radius:50%;background:var(--ochreGold);box-shadow:0 0 0 2px rgba(11,42,54,.8)}.hoehe .stop.ruft::before{content:"";position:absolute;inset:4px;border-radius:50%;border:2px solid var(--ochreGold);animation:hzRuf 1.5s ease-out infinite}@keyframes hzRuf{0%{transform:scale(.82);opacity:1}100%{transform:scale(1.35);opacity:0}}
.hz-knopf{position:absolute;left:3px;top:4px;width:38px;height:38px;border-radius:50%;background:var(--ochreGold);color:var(--petrolDeep);box-shadow:0 2px 8px rgba(6,26,33,.45);pointer-events:none;display:grid;place-items:center;transition:transform .5s cubic-bezier(.3,1.25,.4,1);will-change:transform}.unten .hz-knopf{transition:transform .22s linear}.hz-knopf>span{display:grid;animation:hzNeu .35s ease}.hz-knopf svg{width:22px;height:22px}@keyframes hzNeu{from{transform:scale(.4) rotate(-30deg);opacity:0}}
.hz-knopf em{position:absolute;left:46px;top:8px;padding:2px 8px;border-radius:999px;background:var(--glas,rgba(11,42,54,.84));color:var(--sandCream);font-style:normal;font-size:12px;font-weight:600;line-height:18px;white-space:nowrap}.hz-tiere{position:absolute;left:0;right:0;pointer-events:none}.hz-tiere i{position:absolute;width:6px;height:4px;border-radius:50%;background:#F2E8D5;opacity:.8;transition:top .5s,opacity .4s}
@media (prefers-reduced-motion:reduce){.hz-meer>svg:first-child,.hoehe .stop.ruft::before,.st-hops{animation:none}}
.lb-pin.quer{animation:lbQuer .8s ease-in-out infinite alternate}@keyframes lbQuer{to{transform:translateX(5px)}}
@media (max-height:520px){.schlank{--e:12px;--hs:46px;--shutter:46px;--ab:9px}.schlank .r36-ziel.mit-szene{max-width:300px;padding:6px 10px 6px 6px}.schlank .leitbild{width:84px;min-width:84px}.schlank:has(.r36-ziel) .k-funk{left:calc(var(--l) + 312px)!important;right:calc(var(--r) + var(--hs) * 2 + var(--ab) * 2)!important;top:var(--o)!important}.schlank .r36-ort{display:none}}
/* ===== Expeditionskarte ===== */
.k-karte{position:fixed;inset:0;z-index:60;background:var(--paper);color:var(--ink);font-family:var(--serif);animation:kkAuf .35s ease;--e:16px;overflow:hidden}@keyframes kkAuf{from{opacity:0;transform:scale(1.03)}}
.kk-feld{position:absolute;inset:0;touch-action:none;cursor:grab}.kk-feld:active{cursor:grabbing}.kk-feld canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.kk-kopf{position:absolute;left:calc(var(--e) + var(--safe-l));top:calc(var(--e) + var(--safe-t));height:48px;display:grid;align-content:center;pointer-events:none}.kk-kopf h3{margin:0;font-size:23px;font-weight:600;line-height:1.1}.kk-kopf small{font-size:13px;font-style:italic;color:var(--leather)}
.kk-knopf{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#F7EFDF;color:var(--ink);border:1.5px solid var(--leather);box-shadow:0 2px 0 rgba(107,76,56,.55)}.kk-knopf svg{width:20px;height:20px}.kk-knopf:active{transform:translateY(2px);box-shadow:none}.kk-knopf.an{background:var(--leather);color:var(--paper)}
.kk-zu{position:absolute;right:calc(var(--e) + var(--safe-r));top:calc(var(--e) + var(--safe-t))}.kk-rechts{position:absolute;right:calc(var(--e) + var(--safe-r));bottom:calc(var(--e) + var(--safe-b));display:grid;gap:10px}
.kk-karte{position:absolute;left:calc(var(--e) + var(--safe-l));bottom:calc(var(--e) + var(--safe-b));width:min(340px,calc(100% - 48px - var(--e) * 3 - var(--safe-l) - var(--safe-r)));max-height:min(62%,520px);overflow:auto;padding:14px 16px 15px;background:#F9F2E4;border:1px solid rgba(107,76,56,.45);border-radius:4px;box-shadow:0 1px 0 #fff inset,0 10px 26px rgba(44,33,27,.28);animation:kkKarte .28s cubic-bezier(.2,.9,.3,1.1)}@keyframes kkKarte{from{transform:translateY(16px) rotate(-1.2deg);opacity:0}}
.kk-zeile{display:flex;justify-content:space-between;gap:12px;align-items:baseline}.kk-karte h4{margin:0;font-size:19px;font-weight:600}.kk-karte h5{margin:14px 0 6px;font-size:14px;font-weight:600;color:var(--leather)}.kk-zeile b{font-family:var(--sans);font-size:14px;padding-bottom:1px;border-bottom:3px solid var(--q)}.kk-karte>small{display:block;margin-top:2px;font-size:13px;font-style:italic;color:var(--leather)}
.kk-offen{list-style:none;margin:9px 0 0;padding:0;display:grid;gap:4px;font-size:14px;line-height:1.35}.kk-offen em{color:#a8483a}.kk-klein{border:1px solid var(--leather);border-radius:999px;padding:4px 10px;font-size:12.5px;color:var(--ink)}
.kk-tun{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;font-family:var(--sans)}.kk-tun:empty{display:none}.kk-tun button{min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid var(--leather);font-size:14.5px;font-weight:600;color:var(--ink)}.kk-tun .haupt{background:var(--petrolDeep);border-color:var(--petrolDeep);color:var(--sandCream)}.kk-schutz{align-self:center;color:#1d7a6c;font-weight:600;font-size:14px}
.kk-orte{list-style:none;margin:8px 0 0;padding:0}.kk-orte button{width:100%;min-height:44px;display:grid;grid-template-columns:44px 1fr auto;gap:11px;align-items:center;text-align:left;font-family:var(--serif);font-size:15.5px;color:var(--ink);border-bottom:1px dotted rgba(107,76,56,.45)}.kk-orte i{height:5px;border-radius:3px;background:linear-gradient(90deg,var(--q) var(--p),rgba(107,76,56,.2) var(--p))}.kk-orte b{font-family:var(--sans);font-size:13px;font-weight:600;color:var(--leather)}
.kk-zeichen{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;font-size:13.5px;line-height:1.2}.kk-zeichen li{display:flex;align-items:center;gap:9px}.kk-zeichen li>span:first-child{flex:none;width:26px;height:26px;border-radius:50%;border:1.3px solid var(--ink);display:grid;place-items:center;background:var(--paper)}.kk-zeichen .li-land,.kk-zeichen .li-see,.kk-zeichen .li-grenze{height:0!important;border:0!important;border-top:2px solid var(--leather)!important;border-radius:0!important}.kk-zeichen .li-see{border-top-color:var(--petrolMuted)!important}.kk-zeichen .li-grenze{border-top-style:dashed!important}
@media (max-height:520px){.k-karte{--e:12px}.kk-rechts{grid-template-columns:1fr 1fr}.kk-karte{max-height:calc(100% - 84px)}}
/* ===== Lexikon als Feldbuch ===== */
.k-panel.feldbuch{--hand:"Bradley Hand","Noteworthy","Segoe Print","Chalkboard SE",cursive;--linie:rgba(107,76,56,.16);width:min(600px,calc(100% - 28px));color:var(--ink);border:0;border-radius:6px 14px 14px 6px;background:linear-gradient(90deg,rgba(44,33,27,.20),rgba(44,33,27,0) 26px),repeating-linear-gradient(180deg,transparent 0 29px,var(--linie) 29px 30px),radial-gradient(120% 90% at 80% 10%,#F8F0E1,var(--paper) 60%,#E9DCC2);box-shadow:-7px 0 0 -1px var(--leather),0 0 0 5px var(--leather),0 5px 0 5px #4d3527,0 18px 40px rgba(6,26,33,.45);margin:5px;padding-left:16px}
.feldbuch::before{content:"";position:absolute;left:7px;top:14px;bottom:14px;width:0;border-left:2px dashed rgba(107,76,56,.5);pointer-events:none}
.k-panel.feldbuch header{border-bottom:0;padding:16px 16px 8px 12px}.k-panel.feldbuch header h3{font-family:var(--serif);font-size:25px;font-weight:600;color:var(--ink)}.k-panel.feldbuch header small{color:var(--leather);font-family:var(--serif);font-style:italic;font-size:13.5px}.feldbuch .k-x{background:none;border:1.5px solid var(--leather);color:var(--ink);width:44px;height:44px;border-radius:50%;box-shadow:none}
.k-panel.feldbuch .body{padding:6px 16px 20px 12px;color:var(--ink)}
.feldbuch .seg{background:none!important;border:0!important;border-bottom:1.5px solid var(--leather)!important;border-radius:0!important;padding:0 4px!important;gap:5px!important;display:flex!important;overflow:visible!important}.feldbuch .seg button{flex:0 1 auto;min-height:44px!important;padding:0 14px!important;border-radius:9px 9px 0 0!important;border:1.5px solid rgba(107,76,56,.4)!important;border-bottom:0!important;background:#E9DCC2!important;color:var(--leather)!important;font-family:var(--serif);font-size:15px!important;font-weight:600!important;margin-bottom:-1.5px}.feldbuch .seg button.on{background:#F9F2E4!important;color:var(--ink)!important;border-color:var(--leather)!important;padding-bottom:2px!important}.feldbuch .seg small{font-family:var(--sans);font-weight:500}
.feldbuch .lex-filt{margin-bottom:18px}.feldbuch .lex-grid{grid-template-columns:repeat(auto-fill,minmax(134px,1fr));gap:20px 14px}
.feldbuch .lex-item{position:relative;overflow:visible;background:#FBF6EB;border:0;border-radius:2px;padding:8px 8px 10px;gap:7px;color:var(--ink);box-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 3px 9px rgba(44,33,27,.22);transition:transform .2s}.feldbuch .lex-item:nth-child(3n+1){transform:rotate(-1.1deg)}.feldbuch .lex-item:nth-child(3n){transform:rotate(.9deg)}.feldbuch .lex-item:hover{transform:translateY(-3px)}
.feldbuch .lex-item::before{content:"";position:absolute;left:50%;top:-8px;width:52px;height:17px;margin-left:-26px;background:rgba(201,150,62,.34);border-left:1px dashed rgba(255,255,255,.5);border-right:1px dashed rgba(255,255,255,.5);transform:rotate(-2deg)}
.feldbuch .lex-item:not(.seen){background:none;box-shadow:none;outline:1.5px dashed rgba(107,76,56,.45);outline-offset:-2px}.feldbuch .lex-item:not(.seen)::before{display:none}
.feldbuch .lex-item .ph{border-radius:1px;background:#EDE2CB;color:var(--leather)}.feldbuch .lex-item .ph.art{background:radial-gradient(circle at 50% 45%,#F7EFDF,#E4D6B8)}.feldbuch .lex-item:not(.seen) .ph{background:none}
.feldbuch .lex-item .ph img.lex-art{filter:drop-shadow(0 3px 4px rgba(44,33,27,.28))}.feldbuch .lex-item .ph img.lex-art.sil,.feldbuch .lex-portrait-stage img.sil,.feldbuch .lex-cmp-box img.sil{filter:brightness(0) sepia(1) opacity(.34);opacity:1}
.feldbuch .lex-item .nm{font-family:var(--hand);font-size:16.5px;font-weight:600;line-height:1.15;text-align:center;color:var(--ink)}.feldbuch .lex-item .nm.fehlt{font-size:24px;line-height:.9;color:rgba(107,76,56,.6)}.feldbuch .fb-nr{position:absolute;right:10px;top:10px;font-style:normal;font-family:var(--serif);font-size:12px;color:var(--leather);z-index:1}.feldbuch .lex-item.gold{box-shadow:0 0 0 2px var(--brass),0 3px 9px rgba(44,33,27,.22)}
.feldbuch .lx-marken i,.feldbuch .lex-item .lx-marken i{color:rgba(107,76,56,.42);border:1.4px dashed rgba(107,76,56,.4);background:none}.feldbuch .lx-marken i.da,.feldbuch .lex-item .lx-marken i.da{color:var(--sandCream);background:var(--petrolMuted);border:1.4px solid var(--petrolMuted)}
.feldbuch .lex-portrait-card{background:none;border:0;padding:0;margin:16px 0}.feldbuch .lex-portrait-stage{position:relative;height:236px;background:radial-gradient(circle at 50% 46%,#FBF6EB,#EADDC2);border:1px solid rgba(107,76,56,.4);box-shadow:inset 0 0 0 5px #F9F2E4,inset 0 0 0 6px rgba(107,76,56,.3);padding:18px 18px 30px}.feldbuch .lex-portrait-stage img{filter:drop-shadow(0 8px 9px rgba(44,33,27,.26))}
.fb-mass{position:absolute;left:18px;right:18px;bottom:14px;height:8px;border:1px solid var(--leather);border-top:0;background:repeating-linear-gradient(90deg,var(--leather) 0 1px,transparent 1px 10%);opacity:.75}
.feldbuch .lex-portrait-meta{border:0;color:var(--ink);font-family:var(--hand);font-size:17px;padding-top:4px}.feldbuch .lex-portrait-meta em{color:var(--leather);font-weight:600}.feldbuch .lex-cmp-box{background:#FBF6EB;border:0;border-radius:2px;box-shadow:0 2px 6px rgba(44,33,27,.2)}.feldbuch .lex-cmp-box small{color:var(--leather);font-family:var(--serif);font-size:12.5px}.feldbuch .lex-compare{border-top:0}
.feldbuch p,.feldbuch .k-info p,.feldbuch .behav,.feldbuch .threat{color:var(--ink)!important;font-family:var(--serif);font-size:16px;line-height:30px;margin:0 0 0}.feldbuch .threat{color:#8f3a2c!important}.feldbuch .tags{margin:14px 0}.feldbuch .tag,.feldbuch .lex-slot{background:none;border:1.4px solid rgba(107,76,56,.5);color:var(--leather);font-family:var(--serif);font-size:13px;border-radius:3px}.feldbuch .tag.gold,.feldbuch .lex-slot.got{background:rgba(201,150,62,.26);border-color:var(--brass);color:var(--ink)}
.feldbuch .refph{background:none;border:1.5px dashed rgba(107,76,56,.45);color:var(--leather);font-family:var(--serif)}.feldbuch .mira-card{margin-top:18px;background:#FBF6EB;color:var(--ink);border:0;border-radius:2px;box-shadow:0 2px 6px rgba(44,33,27,.18)}.feldbuch .mira-card small,.feldbuch .mira-card a{color:var(--leather)}.feldbuch .mira-card p{line-height:1.45;font-size:14.5px}.feldbuch .polaroid{background:#FBF6EB}.feldbuch .polaroid .cap{font-family:var(--hand);color:var(--ink)}.feldbuch details:not(.mira-card),.feldbuch summary{color:var(--ink)}.feldbuch .k-info>*{color:var(--ink)}
@media (max-width:640px){.k-panel.feldbuch{top:calc(10px + var(--safe-t))!important;bottom:calc(12px + var(--safe-b))!important;left:calc(12px + var(--safe-l));right:calc(8px + var(--safe-r))!important;width:auto;margin:0}.feldbuch .lex-grid{grid-template-columns:1fr 1fr}}
/* ===== Werfthalle (26.12.) ===== */
.k-ui.in-werft>*:not(.k-werft):not(.k-dlg):not(.r14-overlay):not(.k-modal):not(.k-toasts):not(.k-notes):not(.pfl){visibility:hidden!important;pointer-events:none!important}
.schlank:has(.r13-cel-leiste) .ui-status{opacity:0!important;pointer-events:none}
.k-werft{position:fixed;inset:0;z-index:58;pointer-events:none;color:var(--ink);font-family:var(--serif);--e:16px;animation:whAuf .5s ease}@keyframes whAuf{from{background:#F2E8D5}to{background:rgba(242,232,213,0)}}
.wh-kopf{position:absolute;left:calc(var(--e) + var(--safe-l));top:calc(var(--e) + var(--safe-t));min-height:48px;display:grid;align-content:center;padding:6px 16px 7px;background:#F7EFDF;border-radius:12px 16px 14px 11px;box-shadow:0 2px 0 rgba(107,76,56,.45),0 6px 18px rgba(6,26,33,.2)}.wh-kopf h3{margin:0;font-size:20px;font-weight:600;line-height:1.1}.wh-kopf small{font-size:13px;color:var(--leather);font-style:italic}
.wh-zu{position:absolute;right:calc(var(--e) + var(--safe-r));top:calc(var(--e) + var(--safe-t));pointer-events:auto}
.wh-unten{position:absolute;left:calc(var(--e) + var(--safe-l));right:calc(var(--e) + var(--safe-r));bottom:calc(var(--e) + var(--safe-b));display:grid;gap:10px;justify-items:center;max-width:680px;margin:0 auto}
.wh-karte{pointer-events:auto;width:100%;max-width:520px;box-sizing:border-box;background:#F7EFDF;border-radius:14px 17px 13px 16px;padding:13px 16px 14px;box-shadow:0 2px 0 rgba(107,76,56,.5),0 10px 26px rgba(6,26,33,.26);display:grid;gap:7px;animation:whKarte .28s cubic-bezier(.2,.9,.3,1.1)}@keyframes whKarte{from{opacity:0;transform:translateY(10px)}}
.wh-karte h4{margin:0;font-size:19px;font-weight:600;line-height:1.15}.wh-karte p{margin:0;font-size:15px;line-height:1.38}.wh-karte small{font-size:13px;color:var(--leather)}.wh-kopfz{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.wh-kopfz em{flex:none;font-size:13px;color:var(--leather)}.wh-kopfz em.dran{color:#A3432F}
.wh-karte .k-btn{justify-self:start;min-height:44px;margin-top:3px;font-family:var(--sans)}.wh-karte .k-btn:not(.primary){background:none;color:var(--leather);border:1.5px solid rgba(107,76,56,.4);box-shadow:none}.wh-karte .k-btn.primary{background:var(--petrolDeep);color:var(--sandCream);border:0}.wh-ok{display:flex;align-items:center;gap:6px;color:#1d7d6e;font:600 14.5px var(--sans)}.wh-ok svg{width:18px;height:18px}
.wh-leise{width:auto;padding:9px 16px 10px;text-align:center}.wh-leise p{font-size:14px;font-style:italic;color:var(--leather)}.wh-schein ul{list-style:none;margin:0;padding:0;display:grid;gap:5px;font-size:14.5px}.wh-schein li{display:grid;grid-template-columns:12px 1fr auto;gap:9px;align-items:center;border-bottom:1px dotted rgba(107,76,56,.4);padding-bottom:4px}.wh-schein li i{width:11px;height:11px;border-radius:3px}
.wh-leiste{pointer-events:auto;display:flex;gap:9px;max-width:100%;overflow-x:auto;padding:5px 5px 7px;scrollbar-width:none;overscroll-behavior-x:contain}.wh-leiste::-webkit-scrollbar{display:none}
.wh-teil{position:relative;flex:none;width:54px;height:54px;border-radius:16px;display:grid;place-items:center;padding:0;background:#F7EFDF;border:2px solid #F7EFDF;color:var(--leather);box-shadow:0 4px 12px rgba(6,26,33,.2);transition:transform .16s}.wh-teil img{width:100%;height:100%;object-fit:cover;border-radius:13px;opacity:.6}.wh-teil>svg{width:26px;height:26px}.wh-teil.da img{opacity:1}.wh-teil.dran{border:2.5px solid var(--ochreGold)}.wh-teil.an{border:3px solid var(--ochreGold);transform:translateY(-3px);color:var(--petrolDeep)}.wh-teil.an img{opacity:1}.wh-teil:active{transform:scale(.95)}
.wh-teil i{position:absolute;right:-4px;bottom:-3px;width:20px;height:20px;border-radius:50%;background:#1d7d6e;color:#fff;display:grid;place-items:center}.wh-teil i svg{width:13px;height:13px}.wh-teil u{position:absolute;right:-4px;bottom:-3px;width:20px;height:20px;border-radius:50%;background:var(--leather);color:#F7EFDF;font:600 12px/20px var(--sans);text-decoration:none;text-align:center}
.wh-plaetze{pointer-events:auto;display:flex;height:52px;padding:5px;border-radius:999px;background:var(--petrolDeep);box-shadow:0 6px 18px rgba(6,26,33,.32);max-width:100%;box-sizing:border-box}.wh-plaetze button{display:flex;align-items:center;gap:7px;padding:0 15px;border-radius:999px;border:0;background:none;color:var(--sandCream);font:600 14.5px var(--sans);white-space:nowrap}.wh-plaetze button svg{width:20px;height:20px}.wh-plaetze button.an{background:#F7EFDF;color:var(--petrolDeep)}
.wh-zeit{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:4px}.wh-zeit button{min-height:60px;display:grid;justify-items:center;align-content:center;gap:4px;border-radius:13px;border:1.5px solid rgba(107,76,56,.38);background:none;color:var(--ink);font:600 13.5px var(--sans);padding:0}.wh-zeit button svg{width:23px;height:23px;color:var(--leather)}.wh-zeit button.an{background:var(--ochreGold);border-color:var(--ochreGold)}.wh-zeit button.an svg{color:var(--petrolDeep)}.wh-zeit button:disabled:not(.an){opacity:.45}
.wh-punkte i,.wh-ring{position:absolute;left:0;top:0}.wh-punkte i::before{content:"";position:absolute;left:-7px;top:-7px;width:14px;height:14px;box-sizing:border-box;border-radius:50%;background:rgba(247,239,223,.55);border:2px dashed #F7EFDF;box-shadow:0 1px 5px rgba(6,26,33,.45)}.wh-punkte i.da::before{width:10px;height:10px;left:-5px;top:-5px;background:#F7EFDF;border:0}
.wh-ring{opacity:0}.wh-ring i{position:absolute;left:-30px;top:-30px;width:60px;height:60px;box-sizing:border-box;border-radius:50%;border:2.5px solid var(--ochreGold);box-shadow:0 0 0 1px rgba(11,42,54,.35),inset 0 0 0 1px rgba(11,42,54,.2);animation:whRing 2.2s ease-in-out infinite}@keyframes whRing{50%{transform:scale(1.12);opacity:.65}}.reduce-motion .wh-ring i{animation:none}
@media (max-width:380px){.wh-plaetze button{padding:0 11px;font-size:13.5px}}
@media (max-height:520px){.k-werft{--e:12px}.wh-unten{right:auto;margin:0;width:min(42%,360px);justify-items:start}.wh-karte{max-height:calc(100vh - 210px);overflow:auto;padding:10px 14px}.wh-teil{width:46px;height:46px}.wh-plaetze{height:46px}.wh-zeit button{min-height:50px}}
@media (min-width:900px) and (min-height:621px){.k-werft{--e:22px}}

/* ===== Karte und Feldbuch in der Farbwelt des Spiels: Petrol, Sand, Lagune, eine Schrift ===== */
.k-karte,.k-panel.feldbuch{--ink:#F2ECE1;--leather:#A8C0C7;--paper:#1B4E60;--serif:var(--sans);--hand:var(--sans);--linie:transparent;--brass:#E6AD47;--platte:var(--grain),linear-gradient(180deg,#1f5265,#123B4B)}
.k-karte{background:#12333f}.kk-kopf h3{font-weight:700}.kk-kopf small,.kk-karte>small{font-style:normal}
.kk-knopf{background:#1B4E60;border:2px solid #14292b;box-shadow:0 3px 0 #0b2a36}.kk-knopf.an{background:var(--ochreGold);color:#0B2A36}
.kk-karte{background:var(--platte);background-blend-mode:soft-light,normal;border:2px solid #14292b;border-radius:16px;box-shadow:0 4px 0 #0b2a36,0 12px 28px rgba(6,26,33,.4)}
.kk-orte button{border-bottom:1px solid rgba(242,236,225,.12)}.kk-orte i{background:linear-gradient(90deg,var(--q) var(--p),rgba(242,236,225,.16) var(--p))}.kk-offen em{color:#ff9c8c}.kk-schutz{color:#7fe3d2}
.kk-tun button{border-color:rgba(242,236,225,.4)}.kk-tun .haupt{background:var(--ochreGold);border-color:var(--ochreGold);color:#0B2A36}
.k-panel.feldbuch{background:var(--platte);background-blend-mode:soft-light,normal;border:2px solid #14292b;border-radius:18px;box-shadow:0 4px 0 #0b2a36,0 18px 40px rgba(6,26,33,.5);padding-left:4px;margin:0}
.feldbuch::before,.feldbuch .lex-item::before{display:none}.k-panel.feldbuch header small{font-style:normal}.k-panel.feldbuch header h3{font-weight:700}
.feldbuch .k-x{background:#1B4E60;border:2px solid #14292b}
.feldbuch .seg{border-bottom:0!important;padding:0!important;gap:6px!important}.feldbuch .seg button{border-radius:999px!important;border:1.5px solid rgba(242,236,225,.18)!important;background:rgba(11,42,54,.45)!important;color:var(--leather)!important;margin:0!important}.feldbuch .seg button.on{background:var(--ochreGold)!important;border-color:var(--ochreGold)!important;color:#0B2A36!important;padding-bottom:0!important}
.feldbuch .lex-item,.feldbuch .lex-item:nth-child(n){transform:none;background:rgba(11,42,54,.5);border-radius:14px;box-shadow:0 2px 0 rgba(6,26,33,.5)}.feldbuch .lex-item:hover{transform:translateY(-3px)}.feldbuch .lex-grid{gap:12px}
.feldbuch .lex-item:not(.seen){background:rgba(11,42,54,.22);outline:1.5px dashed rgba(168,192,199,.3)}
.feldbuch .lex-item .ph,.feldbuch .lex-item .ph.art{border-radius:10px;background:radial-gradient(circle at 50% 42%,#5fb8ae,#22687a 78%)}.feldbuch .lex-item:not(.seen) .ph{background:rgba(27,78,96,.5)}
.feldbuch .lex-item .ph img.lex-art.sil,.feldbuch .lex-portrait-stage img.sil,.feldbuch .lex-cmp-box img.sil{filter:brightness(0) opacity(.42)}
.feldbuch .lex-item .nm{font-size:14.5px}.feldbuch .lex-item .nm.fehlt{color:rgba(168,192,199,.6)}.feldbuch .fb-nr{color:#F2ECE1;opacity:.75}
.feldbuch .lx-marken i,.feldbuch .lex-item .lx-marken i{color:rgba(168,192,199,.5);border-color:rgba(168,192,199,.35)}.feldbuch .lx-marken i.da,.feldbuch .lex-item .lx-marken i.da{background:#34BFA6;border-color:#34BFA6;color:#0B2A36}
.feldbuch .lex-portrait-stage{background:radial-gradient(circle at 50% 42%,#6cc6ba,#1f6072 82%);border:2px solid #14292b;border-radius:14px;box-shadow:none}.feldbuch .lex-cmp-box{background:rgba(11,42,54,.5);border-radius:12px;box-shadow:none}
.feldbuch p,.feldbuch .k-info p,.feldbuch .behav,.feldbuch .threat{line-height:1.5;margin:0 0 8px}.feldbuch .threat{color:#ffab9d!important}.feldbuch .tag,.feldbuch .lex-slot{border-radius:999px;border-color:rgba(168,192,199,.4)}
/* Ein fester Platz für Meldungen: immer links unter der Zielzeile, in jedem Format. Karten und Einführung haben Vorrang, die Meldung wartet unsichtbar. */
.schlank .k-funk.k-funk{left:var(--l)!important;right:auto!important;transform:none!important;top:calc(var(--o) + var(--gh,0px) + var(--ab))!important;width:min(380px,calc(100% - var(--l) - var(--r)))!important}
.schlank:not(:has(.r36-ziel)) .k-funk.k-funk{width:min(380px,calc(100% - var(--l) - var(--r) - var(--hs) * 2 - var(--ab) * 3))!important}
.k-ui .k-funk,.k-ui .r36-ziel{transition:opacity .3s}
body:has(.lupe,.k-tut,.k-dialog,.fk-hinten) .k-funk,body:has(.lupe,.k-tut,.fk-hinten) .r36-ziel,body:has(.k-blick) .k-funk,body:has(.k-funk) .k-toast-rail{opacity:0!important;pointer-events:none!important}
.feldbuch .body details,.feldbuch .body details.lex-item,.feldbuch .body .k-card,.feldbuch .body>div>details{background:rgba(11,42,54,.5)!important;color:var(--ink)!important;border:0!important;border-radius:14px!important;box-shadow:none!important}.feldbuch .body summary{color:var(--ink)!important}
.feldbuch .mira-card{background:rgba(11,42,54,.5);border-radius:14px;box-shadow:none}.feldbuch .refph{border-color:rgba(168,192,199,.35);border-radius:12px}
@media (max-height:520px){.schlank .k-funk.k-funk{left:calc(var(--l) + 56px)!important;width:min(360px,calc(100% - var(--l) - var(--r) - 200px))!important}}
.feldbuch .lex-portrait-stage{overflow:hidden}.feldbuch .lex-portrait-stage>img,.feldbuch .lex-portrait-stage .ph img{position:absolute!important;left:18px!important;top:12px!important;right:auto!important;bottom:auto!important;width:calc(100% - 36px)!important;height:calc(100% - 44px)!important;max-width:none!important;max-height:none!important;object-fit:contain;margin:0!important;transform:none!important}
.hz-ziel{position:absolute;left:50%;width:14px;height:14px;margin:-7px 0 0 -7px;background:var(--ochreGold);border:2px solid #0B2A36;border-radius:3px;transform:rotate(45deg);opacity:0;pointer-events:none;transition:opacity .3s,top .3s;z-index:1}
.hoehe.zieh .hz-ziel{animation:hzZiel 1s ease-in-out infinite alternate}@keyframes hzZiel{to{transform:rotate(45deg) scale(1.35)}}.hoehe.zieh .hz-knopf{box-shadow:0 0 0 3px rgba(230,173,71,.45),0 2px 8px rgba(6,26,33,.45)}
@media (prefers-reduced-motion:reduce){.hoehe.zieh .hz-ziel{animation:none}}
`;export{a as C};
