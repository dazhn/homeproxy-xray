/*
 * SPDX-License-Identifier: GPL-2.0-only
 * HomeProxy-Xray Full Native UI for GL.iNet SDK 4.x (Vue 2 / oui-httpd)
 */
(function () {
  "use strict";

  if (typeof document !== "undefined" && !document.getElementById("gl-hp-style")) {
    var st = document.createElement("style");
    st.id = "gl-hp-style";
    st.textContent = [
      "@keyframes hpgl-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.82); } }",
      ".hpgl-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }",
      ".hpgl-dot.live { animation: hpgl-pulse 2s ease-in-out infinite; }",
      ".hpgl-wrap { padding: 4px 0 36px; font-size: 13.5px; line-height: 1.5; color: var(--text-regular, #141427); }",
      ".hpgl-tabs { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 18px; border-bottom: 1px solid var(--border, #e5e7eb); }",
      ".hpgl-tabs-nav { display: flex; flex-wrap: wrap; gap: 4px; }",
      ".hpgl-tab { position: relative; padding: 10px 18px; cursor: pointer; font-weight: 500; font-size: 14px; user-select: none; color: var(--text-weak, #64748b); transition: color .15s; margin-bottom: -1px; border-bottom: 2px solid transparent; }",
      ".hpgl-tab:hover { color: var(--text-regular, #141427); }",
      ".hpgl-tab.active { color: var(--primary, #5272f7); font-weight: 600; border-bottom-color: var(--primary, #5272f7); }",
      ".hpgl-subtabs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 18px 0 12px; }",
      ".hpgl-subtab { padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--text-weak, #64748b); background: var(--background-title, #f4f5f9); border: 1px solid transparent; user-select: none; transition: all .15s; }",
      ".hpgl-subtab:hover { color: var(--text-regular, #141427); border-color: var(--border, #d2d2d6); }",
      ".hpgl-subtab.active { background: var(--primary-background, #eef1fe); color: var(--primary, #5272f7); border-color: rgba(82,114,247,0.3); font-weight: 600; }",
      ".hpgl-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 18px; }",
      "@media (max-width: 960px) { .hpgl-grid2 { grid-template-columns: 1fr; } }",
      ".hpgl-card { border: 1px solid var(--border, #e2e4ec); border-radius: 10px; padding: 16px 18px; background: var(--background-card, #fff); box-shadow: 0 2px 8px rgba(15,23,42,0.04); display: flex; flex-direction: column; gap: 12px; transition: border-color .15s, box-shadow .15s; }",
      ".hpgl-card:hover { border-color: rgba(82,114,247,0.28); box-shadow: 0 4px 14px rgba(15,23,42,0.06); }",
      ".hpgl-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-weight: 600; font-size: 14px; color: var(--text-title, #1f1f3d); padding-bottom: 9px; border-bottom: 1px solid var(--border, rgba(140,140,140,0.14)); }",
      ".hpgl-active-bar { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 7px; background: var(--primary-background, rgba(82,114,247,0.08)); border: 1px solid rgba(82,114,247,0.16); font-size: 12.5px; min-width: 0; }",
      ".hpgl-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; }",
      ".hpgl-metrics { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".hpgl-metric { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 6px; background: var(--background-title, #f4f5f9); font-size: 12px; font-variant-numeric: tabular-nums; color: var(--text-regular, inherit); }",
      ".hpgl-metric-lbl { color: var(--text-weak, #64748b); font-weight: 500; }",
      ".hpgl-form-row { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }",
      ".hpgl-form-row:last-child { margin-bottom: 0; }",
      ".hpgl-form-row.top { align-items: flex-start; }",
      ".hpgl-form-lbl { flex: 0 0 120px; font-weight: 500; font-size: 13px; white-space: nowrap; color: var(--text-weak, #555); }",
      ".hpgl-form-lbl.sm { flex: 0 0 76px; }",
      ".hpgl-form-ctl { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
      ".hpgl-hint { font-size: 12px; color: var(--text-weak, #666); width: 100%; margin-top: 2px; }",
      ".hpgl-alert { padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 14px; border: 1px solid var(--warning, #d69e2e); background: var(--warning-background, rgba(191,135,0,0.1)); color: var(--text-regular, #975a16); }",
      ".hpgl-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 12px; font-size: 12px; font-weight: 600; line-height: 1.45; white-space: nowrap; font-variant-numeric: tabular-nums; }",
      ".hpgl-badge.ok { background: rgba(0,200,181,0.14); color: var(--success, #009688); }",
      ".hpgl-badge.err { background: rgba(229,62,62,0.14); color: var(--error, #dc2626); }",
      ".hpgl-badge.warn { background: rgba(214,158,46,0.16); color: var(--warning, #b7791f); }",
      ".hpgl-badge.info { background: var(--primary-background, rgba(82,114,247,0.14)); color: var(--primary, #5272f7); }",
      ".hpgl-badge.purple { background: rgba(139,92,246,0.14); color: #7c3aed; }",
      ".hpgl-badge.muted { background: var(--background-title, rgba(128,128,128,0.14)); color: var(--text-weak, #64748b); }",
      ".hpgl-proto { display: inline-block; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-weight: 600; font-family: Consolas, Monaco, monospace; text-transform: uppercase; background: var(--background-title, #f1f3f9); color: var(--text-weak, #475569); border: 1px solid var(--border, rgba(140,140,140,0.2)); }",
      ".hpgl-geo-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      ".hpgl-geo-tile { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border-radius: 8px; background: var(--background-title, #f5f6fa); border: 1px solid var(--border, rgba(140,140,140,0.16)); }",
      ".hpgl-lat-grid { display: grid; grid-template-columns: 0.72fr 0.72fr 1.56fr; gap: 8px; }",
      ".hpgl-lat-tile { display: flex; flex-direction: column; gap: 3px; padding: 7px 10px; border-radius: 8px; background: var(--background-title, #f5f6fa); border: 1px solid var(--border, rgba(140,140,140,0.14)); min-width: 0; transition: border-color .15s, background .15s; }",
      ".hpgl-lat-tile.clickable { cursor: pointer; }",
      ".hpgl-lat-tile.clickable:hover { border-color: var(--primary, #5272f7); background: var(--primary-background, rgba(82,114,247,0.06)); }",
      ".hpgl-lat-lbl { font-size: 11.5px; color: var(--text-weak, #64748b); }",
      ".hpgl-lat-val { font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }",
      ".hpgl-tag { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 6px; background: var(--primary-background, rgba(82,114,247,0.12)); color: var(--primary, #5272f7); font-size: 12px; font-weight: 500; max-width: 100%; }",
      ".hpgl-tag-x { cursor: pointer; font-weight: 700; opacity: 0.7; padding: 0 2px; }",
      ".hpgl-tag-x:hover { opacity: 1; color: var(--error, #cf222e); }",
      ".hpgl-pick-pills { display: flex; flex-wrap: wrap; gap: 6px; width: 100%; }",
      ".hpgl-pick-pill { padding: 3px 9px; border-radius: 5px; border: 1px solid var(--border, #cbd5e1); background: var(--background-card, #fff); color: var(--text-regular, #1e293b); font-size: 12px; font-weight: 500; cursor: pointer; user-select: none; transition: all .12s; }",
      ".hpgl-pick-pill:hover { border-color: var(--primary, #5272f7); color: var(--primary, #5272f7); background: var(--primary-background, #eef1fe); }",
      ".hpgl-pick-pill.on { background: var(--primary, #5272f7); border-color: var(--primary, #5272f7); color: #fff; font-weight: 600; }",
      ".hpgl-sec { border: 1px solid var(--border, #e2e8f0); border-radius: 8px; padding: 12px 14px; background: var(--background-title, #f8fafc); margin-bottom: 12px; }",
      ".hpgl-sec:last-child { margin-bottom: 0; }",
      ".hpgl-sec-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--primary, #5272f7); margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; }",
      ".hpgl-grid-2c { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      ".hpgl-grid-geo { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; align-items: stretch; margin-bottom: 10px; }",
      "@media (max-width: 720px) { .hpgl-grid-geo { grid-template-columns: 1fr; } }",
      ".hpgl-grid-3c { display: grid; grid-template-columns: 1.2fr 0.8fr 1fr; gap: 10px; }",
      ".hpgl-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }",
      ".hpgl-field:last-child { margin-bottom: 0; }",
      ".hpgl-field-lbl { font-size: 12.5px; font-weight: 600; color: var(--text-regular, #1e293b); }",
      ".hpgl-switch { position: relative; display: inline-flex; align-items: center; width: 38px; height: 21px; border-radius: 11px; background: var(--background-badge, #c0c4cc); cursor: pointer; transition: background .2s; flex-shrink: 0; border: none; padding: 0; vertical-align: middle; }",
      ".hpgl-switch::after { content: ''; position: absolute; left: 2px; top: 2px; width: 17px; height: 17px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.25); transition: transform .2s; }",
      ".hpgl-switch.on { background: var(--primary, #5272f7); }",
      ".hpgl-switch.on::after { transform: translateX(17px); }",
      ".hpgl-switch:disabled { opacity: 0.5; cursor: not-allowed; }",
      ".hpgl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 32px; padding: 0 13px; border-radius: 6px; border: 1px solid var(--border, #cbd5e1); background: var(--background-title, #f1f5f9); color: var(--text-strong, var(--text-regular, #141427)); cursor: pointer; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all .15s; }",
      ".hpgl-btn:hover:not(:disabled) { border-color: var(--primary, #5272f7); background: var(--primary-background, #eef1fe); color: var(--primary, #5272f7); }",
      ".hpgl-btn:disabled { opacity: 0.48; cursor: not-allowed; }",
      ".hpgl-btn.primary { background: var(--primary, #5272f7); color: #fff; border-color: var(--primary, #5272f7); box-shadow: 0 1px 2px rgba(82,114,247,0.25); }",
      ".hpgl-btn.primary:hover:not(:disabled) { background: var(--primary-hover, #425bc6); border-color: var(--primary-hover, #425bc6); color: #fff; }",
      ".hpgl-btn.success { background: var(--success, #00b8a9); color: #fff; border-color: var(--success, #00b8a9); }",
      ".hpgl-btn.success:hover:not(:disabled) { background: var(--success-hover, #009688); color: #fff; }",
      ".hpgl-btn.danger { background: rgba(239,68,68,0.09); color: var(--error, #dc2626); border-color: rgba(239,68,68,0.38); }",
      ".hpgl-btn.danger:hover:not(:disabled) { background: var(--error, #dc2626); color: #fff; border-color: var(--error, #dc2626); }",
      ".hpgl-btn.ghost { background: var(--background-title, #f1f5f9); border: 1px solid var(--border, #cbd5e1); color: var(--text-strong, var(--text-regular, #1e293b)); padding: 0 10px; margin-right: 5px; }",
      ".hpgl-btn.ghost:last-child { margin-right: 0; }",
      ".hpgl-btn.ghost:hover:not(:disabled) { background: var(--primary-background, #eef1fe); color: var(--primary, #5272f7); border-color: var(--primary, #5272f7); }",
      ".hpgl-btn.ghost.danger { background: rgba(239,68,68,0.09); border-color: rgba(239,68,68,0.35); color: var(--error, #dc2626); }",
      ".hpgl-btn.ghost.danger:hover:not(:disabled) { background: var(--error, #dc2626); color: #fff; border-color: var(--error, #dc2626); }",
      ".hpgl-btn.sm { height: 28px; padding: 0 10px; font-size: 12px; }",
      ".hpgl-input, .hpgl-select, .hpgl-textarea { width: 100%; box-sizing: border-box; padding: 5px 10px; border-radius: 6px; border: 1px solid var(--border, #d2d2d6); background: var(--background-card, #fff); color: var(--text-regular, inherit); font-size: 13px; outline: none; transition: border-color .15s, box-shadow .15s; }",
      ".hpgl-input, .hpgl-select { height: 32px; }",
      ".hpgl-input:focus, .hpgl-select:focus, .hpgl-textarea:focus { border-color: var(--primary, #5272f7); box-shadow: 0 0 0 2px rgba(82,114,247,0.12); }",
      ".hpgl-select option { background: var(--background-card, #fff); color: var(--text-regular, #141427); }",
      ".hpgl-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border: 1px solid var(--border, #e2e4ec); border-bottom: none; border-radius: 10px 10px 0 0; background: var(--background-title, #f7f8fc); }",
      ".hpgl-table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--border, #e2e4ec); border-radius: 0 0 10px 10px; background: var(--background-card, #fff); }",
      ".hpgl-table-wrap.full { border-radius: 8px; }",
      ".hpgl-table { width: 100%; border-collapse: collapse; font-size: 13px; }",
      ".hpgl-table th, .hpgl-table td { padding: 9px 12px; text-align: left; border-bottom: 1px solid var(--border, rgba(140,140,140,0.14)); color: var(--text-regular, inherit); vertical-align: middle; }",
      ".hpgl-table tbody tr:last-child td { border-bottom: none; }",
      ".hpgl-table tbody tr:hover { background: var(--background-title, rgba(82,114,247,0.03)); }",
      ".hpgl-table th { font-weight: 600; font-size: 12px; color: var(--text-weak, #64748b); background: var(--background-title, #f7f8fc); white-space: nowrap; }",
      ".hpgl-table tr.active-row { background: var(--primary-background, rgba(82,114,247,0.07)); }",
      ".hpgl-table tr.active-row td:first-child { box-shadow: inset 3px 0 0 var(--primary, #5272f7); }",
      ".hpgl-table tr.disabled-row { opacity: 0.52; }",
      ".hpgl-table tr.disabled-row:hover { opacity: 0.85; }",
      ".hpgl-addr { max-width: 210px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: Consolas, Monaco, monospace; font-size: 12px; color: var(--text-weak, #555); }",
      ".hpgl-node-name { font-weight: 500; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".hpgl-empty { text-align: center; padding: 30px 12px; color: var(--text-weak, #888); font-size: 13px; }",
      ".hpgl-pre { max-height: 460px; overflow: auto; margin: 0; padding: 12px 14px; border-radius: 8px; background: #14171f; color: #e2e8f0; font-family: Consolas, Monaco, monospace; font-size: 12px; line-height: 1.6; white-space: pre-wrap; word-break: break-all; }",
      ".hpgl-log-line { padding: 1px 4px; border-radius: 3px; }",
      ".hpgl-log-line.err { color: #fca5a5; background: rgba(239,68,68,0.08); }",
      ".hpgl-log-line.warn { color: #fcd34d; }",
      ".hpgl-log-line.info { color: #93c5fd; }",
      ".hpgl-log-hl { background: #facc15; color: #111827; padding: 0 2px; border-radius: 2px; font-weight: 700; }",
      ".hpgl-modal-mask { position: fixed; inset: 0; background: rgba(15,23,42,0.52); backdrop-filter: blur(3px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; }",
      ".hpgl-modal { background: var(--background-card, #fff); color: var(--text-regular, #141427); width: 680px; max-width: 100%; max-height: 90vh; border-radius: 12px; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(15,23,42,0.28); overflow: hidden; border: 1px solid var(--border, rgba(140,140,140,0.22)); }",
      ".hpgl-modal-head { padding: 14px 18px; font-weight: 600; font-size: 15px; color: var(--text-title, inherit); border-bottom: 1px solid var(--border, rgba(140,140,140,0.18)); display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }",
      ".hpgl-modal-body { padding: 16px 18px; overflow-y: auto; flex: 1; min-height: 0; }",
      ".hpgl-modal-foot { padding: 12px 18px; border-top: 1px solid var(--border, rgba(140,140,140,0.18)); display: flex; justify-content: flex-end; gap: 8px; background: var(--background-title, rgba(128,128,128,0.03)); flex-shrink: 0; }",
      ".hpgl-qr-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }",
      ".hpgl-qr-card { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px; border: 1px solid var(--border, rgba(140,140,140,0.22)); border-radius: 8px; }",
      ".hpgl-toast { position: fixed; bottom: 24px; right: 24px; z-index: 10000; display: flex; align-items: center; gap: 8px; padding: 11px 18px; border-radius: 8px; background: #1e293b; color: #f8fafc; font-weight: 500; font-size: 13px; border-left: 4px solid var(--primary, #5272f7); box-shadow: 0 10px 28px rgba(15,23,42,0.28); }",
      ".hpgl-toast.ok { border-left-color: var(--success, #10b981); }",
      ".hpgl-toast.err { border-left-color: var(--error, #ef4444); }"
    ].join("\n");
    document.head.appendChild(st);
  }

  /* Minimal ISO/IEC 18004 QR SVG encoder (Byte mode, EC-L, V1-V20) */
  var GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
  (function () {
    var x = 1, i;
    for (i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
    for (i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();
  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
  function rsRem(data, ecLen) {
    var p = [1], i, j, next, f;
    for (i = 0; i < ecLen; i++) {
      next = new Array(p.length + 1).fill(0); f = GF_EXP[i];
      for (j = 0; j < p.length; j++) { next[j] ^= p[j]; next[j + 1] ^= gfMul(p[j], f); }
      p = next;
    }
    var rem = new Uint8Array(ecLen);
    for (i = 0; i < data.length; i++) {
      f = data[i] ^ rem[0];
      for (j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1] ^ gfMul(p[j + 1], f);
      rem[ecLen - 1] = gfMul(p[ecLen], f);
    }
    return rem;
  }
  var VER_L = [null,[26,7,1,19,0,0],[44,10,1,34,0,0],[70,15,1,55,0,0],[100,20,1,80,0,0],[134,26,1,108,0,0],[172,18,2,68,0,0],[196,20,2,78,0,0],[242,24,2,97,0,0],[292,30,2,116,0,0],[346,18,2,68,2,69],[404,20,4,81,0,0],[466,24,2,92,2,93],[532,26,4,107,0,0],[581,30,3,115,1,116],[655,22,5,87,1,88],[733,24,5,98,1,99],[815,28,1,107,5,108],[901,30,5,120,1,121],[991,28,3,113,4,114],[1085,28,3,107,5,108]];
  var ALIGN = [null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90]];
  function renderQrSvg(text, px) {
    var bytes = typeof TextEncoder !== "undefined" ? Array.from(new TextEncoder().encode(String(text || ""))) : [];
    var ver = 0, v, info, cap, hb;
    for (v = 1; v <= 20; v++) { info = VER_L[v]; cap = info[2] * info[3] + info[4] * info[5]; hb = 4 + (v < 10 ? 8 : 16); if (hb + bytes.length * 8 <= cap * 8) { ver = v; break; } }
    if (!ver) return null;
    info = VER_L[ver]; var ecLen = info[1], g1 = info[2], d1 = info[3], g2 = info[4], d2 = info[5]; cap = g1 * d1 + g2 * d2;
    var bits = [], i, j, b;
    function pb(val, len) { for (var k = len - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
    pb(4, 4); pb(bytes.length, ver < 10 ? 8 : 16);
    for (i = 0; i < bytes.length; i++) pb(bytes[i], 8);
    for (i = 0; i < 4 && bits.length < cap * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var dcw = [];
    for (i = 0; i < bits.length; i += 8) { var val = 0; for (j = 0; j < 8; j++) val = (val << 1) | bits[i + j]; dcw.push(val); }
    var pt = 0; while (dcw.length < cap) { dcw.push(pt ? 17 : 236); pt ^= 1; }
    var blks = [], ecs = [], off = 0, blk;
    for (i = 0; i < g1; i++) { blk = dcw.slice(off, off + d1); off += d1; blks.push(blk); ecs.push(rsRem(blk, ecLen)); }
    for (i = 0; i < g2; i++) { blk = dcw.slice(off, off + d2); off += d2; blks.push(blk); ecs.push(rsRem(blk, ecLen)); }
    var fb = [], maxD = Math.max(d1, d2);
    for (i = 0; i < maxD; i++) for (j = 0; j < blks.length; j++) if (i < blks[j].length) for (b = 7; b >= 0; b--) fb.push((blks[j][i] >>> b) & 1);
    for (i = 0; i < ecLen; i++) for (j = 0; j < ecs.length; j++) for (b = 7; b >= 0; b--) fb.push((ecs[j][i] >>> b) & 1);
    var sz = ver * 4 + 17, mod = [], isF = [];
    for (i = 0; i < sz; i++) { mod.push(new Uint8Array(sz)); isF.push(new Uint8Array(sz)); }
    function sf(r, c, d) { if (r >= 0 && r < sz && c >= 0 && c < sz) { mod[r][c] = d ? 1 : 0; isF[r][c] = 1; } }
    function df(r0, c0) { for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) sf(r0 + dr, c0 + dc, dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))); }
    df(0, 0); df(0, sz - 7); df(sz - 7, 0);
    for (i = 8; i < sz - 8; i++) { sf(6, i, i % 2 === 0); sf(i, 6, i % 2 === 0); }
    var ap = ALIGN[ver];
    for (i = 0; i < ap.length; i++) for (j = 0; j < ap.length; j++) {
      var r0 = ap[i], c0 = ap[j];
      if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === sz - 7) || (r0 === sz - 7 && c0 === 6)) continue;
      for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) sf(r0 + dr, c0 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
    for (i = 0; i <= 8; i++) if (i !== 6) { sf(8, i, false); sf(i, 8, false); }
    for (i = sz - 8; i < sz; i++) { sf(8, i, false); sf(i, 8, false); }
    sf(sz - 8, 8, true);
    if (ver >= 7) {
      var vr = ver << 12; for (i = 17; i >= 12; i--) if (vr & (1 << i)) vr ^= 0x1f25 << (i - 12);
      var vb = (ver << 12) | vr;
      for (i = 0; i < 18; i++) { var bit = ((vb >>> i) & 1) === 1, aa = Math.floor(i / 3), bb = sz - 11 + (i % 3); sf(aa, bb, bit); sf(bb, aa, bit); }
    }
    var bi = 0, up = true;
    for (var right = sz - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var step = 0; step < sz; step++) {
        var rr = up ? sz - 1 - step : step;
        for (var dx = 0; dx < 2; dx++) { var cc = right - dx; if (!isF[rr][cc]) mod[rr][cc] = bi < fb.length ? fb[bi++] : 0; }
      }
      up = !up;
    }
    for (var r = 0; r < sz; r++) for (var c = 0; c < sz; c++) if (!isF[r][c] && ((r + c) % 2 === 0)) mod[r][c] ^= 1;
    var fd = (1 << 3) | 0, fr = fd << 10; for (i = 14; i >= 10; i--) if (fr & (1 << i)) fr ^= 0x537 << (i - 10);
    var fbits = ((fd << 10) | fr) ^ 0x5412;
    function fbit(k) { return (fbits >>> k) & 1; }
    for (i = 0; i <= 5; i++) mod[8][i] = fbit(14 - i);
    mod[8][7] = fbit(8); mod[8][8] = fbit(7); mod[7][8] = fbit(6);
    for (i = 0; i <= 5; i++) mod[5 - i][8] = fbit(5 - i);
    for (i = 0; i <= 6; i++) mod[sz - 1 - i][8] = fbit(14 - i);
    for (i = 0; i <= 7; i++) mod[8][sz - 8 + i] = fbit(7 - i);
    mod[sz - 8][8] = 1;
    var q = 4, tot = sz + q * 2, d = [];
    for (r = 0; r < sz; r++) { c = 0; while (c < sz) { if (mod[r][c]) { var s0 = c; while (c < sz && mod[r][c]) c++; d.push("M" + (s0 + q) + "," + (r + q) + "h" + (c - s0) + "v1h-" + (c - s0) + "z"); } else c++; } }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (px || 220) + '" height="' + (px || 220) + '" viewBox="0 0 ' + tot + " " + tot + '" shape-rendering="crispEdges"><rect width="' + tot + '" height="' + tot + '" fill="#fff"/><path d="' + d.join("") + '" fill="#000"/></svg>';
  }

  function b64Utf8(str) {
    var bytes = new TextEncoder().encode(String(str || "")), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function decB64(str) {
    var s = String(str || "").trim().replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function calcMd5(e) {
    function h(a, b) { var c = a & 2147483648, d = b & 2147483648, x = a & 1073741824, y = b & 1073741824, g = (a & 1073741823) + (b & 1073741823); return x & y ? g ^ 2147483648 ^ c ^ d : x | y ? g & 1073741824 ? g ^ 3221225472 ^ c ^ d : g ^ 1073741824 ^ c ^ d : g ^ c ^ d; }
    function k(a, b, c, d, x, s, t) { return h((a = h(a, h(h(b & c | ~b & d, x), t))) << s | a >>> 32 - s, b); }
    function l(a, b, c, d, x, s, t) { return h((a = h(a, h(h(b & d | c & ~d, x), t))) << s | a >>> 32 - s, b); }
    function m(a, b, c, d, x, s, t) { return h((a = h(a, h(h(b ^ c ^ d, x), t))) << s | a >>> 32 - s, b); }
    function n(a, b, c, d, x, s, t) { return h((a = h(a, h(h(c ^ (b | ~d), x), t))) << s | a >>> 32 - s, b); }
    function p(a) { var b = "", d = ""; for (var c = 0; c <= 3; c++) { d = "0" + (a >>> 8 * c & 255).toString(16); b += d.substr(d.length - 2, 2); } return b; }
    e = String(e || "").replace(/\r\n/g, "\n");
    var utf = "", i, c;
    for (i = 0; i < e.length; i++) { c = e.charCodeAt(i); utf += c < 128 ? String.fromCharCode(c) : c < 2048 ? String.fromCharCode(c >> 6 | 192) + String.fromCharCode(c & 63 | 128) : String.fromCharCode(c >> 12 | 224) + String.fromCharCode(c >> 6 & 63 | 128) + String.fromCharCode(c & 63 | 128); }
    var len = utf.length, words = Array(16 * (((len + 8) - (len + 8) % 64) / 64 + 1));
    for (i = 0; i < len; i++) words[(i - i % 4) / 4] |= utf.charCodeAt(i) << (i % 4 * 8);
    words[(i - i % 4) / 4] |= 128 << (i % 4 * 8); words[words.length - 2] = len << 3; words[words.length - 1] = len >>> 29;
    var a = 1732584193, b = 4023233417, cc = 2562383102, d = 271733878;
    for (i = 0; i < words.length; i += 16) {
      var q = a, r = b, s = cc, t = d;
      a = k(a, b, cc, d, words[i+0], 7, 3614090360); d = k(d, a, b, cc, words[i+1], 12, 3905402710); cc = k(cc, d, a, b, words[i+2], 17, 606105819); b = k(b, cc, d, a, words[i+3], 22, 3250441966);
      a = k(a, b, cc, d, words[i+4], 7, 4118548399); d = k(d, a, b, cc, words[i+5], 12, 1200080426); cc = k(cc, d, a, b, words[i+6], 17, 2821735955); b = k(b, cc, d, a, words[i+7], 22, 4249261313);
      a = k(a, b, cc, d, words[i+8], 7, 1770035416); d = k(d, a, b, cc, words[i+9], 12, 2336552879); cc = k(cc, d, a, b, words[i+10], 17, 4294925233); b = k(b, cc, d, a, words[i+11], 22, 2304563134);
      a = k(a, b, cc, d, words[i+12], 7, 1804603682); d = k(d, a, b, cc, words[i+13], 12, 4254626195); cc = k(cc, d, a, b, words[i+14], 17, 2792965006); b = k(b, cc, d, a, words[i+15], 22, 1236535329);
      a = l(a, b, cc, d, words[i+1], 5, 4129170786); d = l(d, a, b, cc, words[i+6], 9, 3225465664); cc = l(cc, d, a, b, words[i+11], 14, 643717713); b = l(b, cc, d, a, words[i+0], 20, 3921069994);
      a = l(a, b, cc, d, words[i+5], 5, 3593408605); d = l(d, a, b, cc, words[i+10], 9, 38016083); cc = l(cc, d, a, b, words[i+15], 14, 3634488961); b = l(b, cc, d, a, words[i+4], 20, 3889429448);
      a = l(a, b, cc, d, words[i+9], 5, 568446438); d = l(d, a, b, cc, words[i+14], 9, 3275163606); cc = l(cc, d, a, b, words[i+3], 14, 4107603335); b = l(b, cc, d, a, words[i+8], 20, 1163531501);
      a = l(a, b, cc, d, words[i+13], 5, 2850285829); d = l(d, a, b, cc, words[i+2], 9, 4243563512); cc = l(cc, d, a, b, words[i+7], 14, 1735328473); b = l(b, cc, d, a, words[i+12], 20, 2368359562);
      a = m(a, b, cc, d, words[i+5], 4, 4294588738); d = m(d, a, b, cc, words[i+8], 11, 2272392833); cc = m(cc, d, a, b, words[i+11], 16, 1839030562); b = m(b, cc, d, a, words[i+14], 23, 4259657740);
      a = m(a, b, cc, d, words[i+1], 4, 2763975236); d = m(d, a, b, cc, words[i+4], 11, 1272893353); cc = m(cc, d, a, b, words[i+7], 16, 4139469664); b = m(b, cc, d, a, words[i+10], 23, 3200236656);
      a = m(a, b, cc, d, words[i+13], 4, 681279174); d = m(d, a, b, cc, words[i+0], 11, 3936430074); cc = m(cc, d, a, b, words[i+3], 16, 3572445317); b = m(b, cc, d, a, words[i+6], 23, 76029189);
      a = m(a, b, cc, d, words[i+9], 4, 3654602809); d = m(d, a, b, cc, words[i+12], 11, 3873151461); cc = m(cc, d, a, b, words[i+15], 16, 530742520); b = m(b, cc, d, a, words[i+2], 23, 3299628645);
      a = n(a, b, cc, d, words[i+0], 6, 4096336452); d = n(d, a, b, cc, words[i+7], 10, 1126891415); cc = n(cc, d, a, b, words[i+14], 15, 2878612391); b = n(b, cc, d, a, words[i+5], 21, 4237533241);
      a = n(a, b, cc, d, words[i+12], 6, 1700485571); d = n(d, a, b, cc, words[i+3], 10, 2399980690); cc = n(cc, d, a, b, words[i+10], 15, 4293915773); b = n(b, cc, d, a, words[i+1], 21, 2240044497);
      a = n(a, b, cc, d, words[i+8], 6, 1873313359); d = n(d, a, b, cc, words[i+15], 10, 4264355552); cc = n(cc, d, a, b, words[i+6], 15, 2734768916); b = n(b, cc, d, a, words[i+13], 21, 1309151649);
      a = n(a, b, cc, d, words[i+4], 6, 4149444226); d = n(d, a, b, cc, words[i+11], 10, 3174756917); cc = n(cc, d, a, b, words[i+2], 15, 718787259); b = n(b, cc, d, a, words[i+9], 21, 3951481745);
      a = h(a, q); b = h(b, r); cc = h(cc, s); d = h(d, t);
    }
    return (p(a) + p(b) + p(cc) + p(d)).toLowerCase();
  }

  function parseShareLink(raw) {
    var s = String(raw || "").trim();
    var idx = s.indexOf("://");
    if (idx < 1) return null;
    var proto = s.slice(0, idx).toLowerCase(), body = s.slice(idx + 3);
    try {
      var u, p, cfg = null;
      if (proto === "vless") {
        u = new URL("http://" + body); p = u.searchParams;
        var net = p.get("type") || "tcp"; if (net === "splithttp") net = "xhttp";
        cfg = {
          label: u.hash ? decodeURIComponent(u.hash.slice(1)) : (u.hostname + ":" + (u.port || "443")),
          type: "vless", address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || "443",
          uuid: decodeURIComponent(u.username || ""),
          transport: (net === "tcp" || net === "raw") ? "" : net,
          tls: (p.get("security") === "tls" || p.get("security") === "reality") ? "1" : "0",
          tls_sni: p.get("sni") || "", tls_utls: p.get("fp") || (p.get("security") === "reality" ? "chrome" : ""),
          tls_reality: p.get("security") === "reality" ? "1" : "0",
          tls_reality_public_key: p.get("pbk") || "", tls_reality_short_id: p.get("sid") || "",
          vless_flow: p.get("flow") || "",
          ws_host: net === "ws" ? (p.get("host") || "") : "", ws_path: net === "ws" ? (p.get("path") || "") : "",
          grpc_servicename: net === "grpc" ? (p.get("serviceName") || "") : "",
          httpupgrade_host: net === "httpupgrade" ? (p.get("host") || "") : "", http_path: net === "httpupgrade" ? (p.get("path") || "") : "",
          xhttp_mode: net === "xhttp" ? (p.get("mode") || "auto") : "", xhttp_host: net === "xhttp" ? (p.get("host") || "") : "", xhttp_path: net === "xhttp" ? (p.get("path") || "") : ""
        };
      } else if (proto === "vmess") {
        var j = JSON.parse(decB64(body));
        var vnet = j.net || "tcp"; if (vnet === "splithttp") vnet = "xhttp";
        cfg = {
          label: j.ps || (j.add + ":" + j.port), type: "vmess",
          address: String(j.add || "").replace(/^\[|\]$/g, ""), port: String(j.port || "443"),
          uuid: j.id || "", vmess_encrypt: j.scy || "auto",
          transport: (vnet === "tcp" || vnet === "raw") ? "" : vnet,
          tls: (j.tls === "tls" || j.tls === "1") ? "1" : "0",
          tls_sni: j.sni || j.host || "", tls_utls: j.fp || "",
          ws_host: vnet === "ws" ? (j.host || "") : "", ws_path: vnet === "ws" ? (j.path || "") : "",
          grpc_servicename: vnet === "grpc" ? (j.path || "") : "",
          xhttp_host: vnet === "xhttp" ? (j.host || "") : "", xhttp_path: vnet === "xhttp" ? (j.path || "") : ""
        };
      } else if (proto === "trojan") {
        u = new URL("http://" + body); p = u.searchParams;
        var tnet = p.get("type") || "tcp";
        cfg = {
          label: u.hash ? decodeURIComponent(u.hash.slice(1)) : (u.hostname + ":" + (u.port || "443")),
          type: "trojan", address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || "443",
          password: decodeURIComponent(u.username || ""), tls: "1", tls_sni: p.get("sni") || "", tls_utls: p.get("fp") || "",
          transport: (tnet === "tcp" || tnet === "raw") ? "" : tnet,
          ws_host: tnet === "ws" ? (p.get("host") || "") : "", ws_path: tnet === "ws" ? (p.get("path") || "") : "",
          grpc_servicename: tnet === "grpc" ? (p.get("serviceName") || "") : ""
        };
      } else if (proto === "ss") {
        var parts = body.split("#"), frag = parts[1] ? decodeURIComponent(parts[1]) : "", main = parts[0];
        if (main.indexOf("@") < 0) main = decB64(main);
        u = new URL("http://" + main);
        var ui = u.password ? [u.username, decodeURIComponent(u.password)] : decB64(decodeURIComponent(u.username)).split(":");
        cfg = {
          label: frag || (u.hostname + ":" + u.port), type: "shadowsocks",
          address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || "8388",
          shadowsocks_encrypt_method: ui[0] || "aes-256-gcm", password: ui.slice(1).join(":")
        };
      } else if (proto === "hysteria2" || proto === "hy2") {
        u = new URL("http://" + body); p = u.searchParams;
        cfg = {
          label: u.hash ? decodeURIComponent(u.hash.slice(1)) : (u.hostname + ":" + (u.port || "443")),
          type: "hysteria2", address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || "443",
          password: decodeURIComponent(u.username + (u.password ? (":" + u.password) : "")),
          tls: "1", tls_sni: p.get("sni") || "",
          hysteria_obfs_type: p.get("obfs") || "", hysteria_obfs_password: p.get("obfs-password") || ""
        };
      } else if (proto === "socks" || proto === "socks5" || proto === "http" || proto === "https") {
        u = new URL("http://" + body);
        cfg = {
          label: u.hash ? decodeURIComponent(u.hash.slice(1)) : (u.hostname + ":" + (u.port || "80")),
          type: proto.indexOf("socks") === 0 ? "socks" : "http",
          address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || (proto === "https" ? "443" : "1080"),
          username: u.username ? decodeURIComponent(u.username) : "",
          password: u.password ? decodeURIComponent(u.password) : "",
          tls: proto === "https" ? "1" : "0"
        };
      }
      if (cfg && cfg.address && cfg.port) return cfg;
    } catch (e) {}
    return null;
  }

  function buildShareLink(cfg) {
    if (!cfg || !cfg.type || !cfg.address || !cfg.port) return null;
    var host = String(cfg.address).indexOf(":") >= 0 && cfg.address[0] !== "[" ? ("[" + cfg.address + "]") : String(cfg.address);
    var port = String(cfg.port), label = cfg.label || (cfg.address + ":" + port), frag = "#" + encodeURIComponent(label);
    var q = new URLSearchParams();
    function setIf(k, v) { if (v != null && String(v) !== "") q.set(k, String(v)); }
    if (cfg.type === "vless") {
      setIf("encryption", "none");
      var sec = cfg.tls === "1" ? (cfg.tls_reality === "1" ? "reality" : "tls") : "none";
      setIf("security", sec);
      if (sec !== "none") {
        setIf("sni", cfg.tls_sni); setIf("fp", cfg.tls_utls);
        if (Array.isArray(cfg.tls_alpn) && cfg.tls_alpn.length) setIf("alpn", cfg.tls_alpn.join(","));
        if (sec === "reality") { setIf("pbk", cfg.tls_reality_public_key); setIf("sid", cfg.tls_reality_short_id); }
        setIf("flow", cfg.vless_flow);
      }
      var net = cfg.transport || "tcp"; setIf("type", net);
      if (net === "ws") { setIf("host", cfg.ws_host); setIf("path", cfg.ws_path); }
      else if (net === "grpc") setIf("serviceName", cfg.grpc_servicename);
      else if (net === "httpupgrade") { setIf("host", cfg.httpupgrade_host); setIf("path", cfg.http_path); }
      else if (net === "xhttp") { setIf("mode", cfg.xhttp_mode || "auto"); setIf("host", cfg.xhttp_host); setIf("path", cfg.xhttp_path); }
      return "vless://" + encodeURIComponent(cfg.uuid || "") + "@" + host + ":" + port + "?" + q.toString() + frag;
    }
    if (cfg.type === "vmess") {
      var vnet = cfg.transport || "tcp";
      return "vmess://" + b64Utf8(JSON.stringify({ v: "2", ps: label, add: String(cfg.address), port: port, id: cfg.uuid || "", aid: "0", scy: cfg.vmess_encrypt || "auto", net: vnet, type: vnet === "xhttp" ? (cfg.xhttp_mode || "auto") : "none", host: cfg.ws_host || cfg.xhttp_host || "", path: cfg.ws_path || cfg.grpc_servicename || cfg.xhttp_path || "", tls: cfg.tls === "1" ? "tls" : "", sni: cfg.tls_sni || "", fp: cfg.tls_utls || "" }));
    }
    if (cfg.type === "trojan") {
      setIf("security", cfg.tls === "1" ? "tls" : "none"); setIf("sni", cfg.tls_sni); setIf("type", cfg.transport || "tcp");
      return "trojan://" + encodeURIComponent(cfg.password || "") + "@" + host + ":" + port + "?" + q.toString() + frag;
    }
    if (cfg.type === "shadowsocks") {
      return "ss://" + b64Utf8((cfg.shadowsocks_encrypt_method || "aes-256-gcm") + ":" + (cfg.password || "")) + "@" + host + ":" + port + frag;
    }
    if (cfg.type === "hysteria2") {
      setIf("sni", cfg.tls_sni);
      if (cfg.hysteria_obfs_type) { setIf("obfs", cfg.hysteria_obfs_type); setIf("obfs-password", cfg.hysteria_obfs_password); }
      var qs = q.toString();
      return "hysteria2://" + encodeURIComponent(cfg.password || "") + "@" + host + ":" + port + (qs ? ("?" + qs) : "") + frag;
    }
    if (cfg.type === "socks" || cfg.type === "http") {
      var auth = (cfg.username || cfg.password) ? (encodeURIComponent(cfg.username || "") + ":" + encodeURIComponent(cfg.password || "") + "@") : "";
      if (cfg.type === "socks") return "socks5://" + auth + host + ":" + port + frag;
      return (cfg.tls === "1" ? "https://" : "http://") + auth + host + ":" + port + frag;
    }
    return null;
  }

  var REGIONS = [
    ["china", "🇨🇳 中国大陆"],
    ["proxy_mainland_china", "🇨🇳 中国大陆 (回国)"],
    ["ir", "🇮🇷 ایران"],
    ["ru", "🇷🇺 Россия"],
    ["tm", "🇹🇲 Türkmenistan"],
    ["tr", "🇹🇷 Türkiye"],
    ["id", "🇮🇩 Indonesia"],
    ["vn", "🇻🇳 Việt Nam"],
    ["by", "🇧🇾 Беларусь"]
  ];

  var RULE_ZH = {
    "LAN & Private": "局域网与私有地址",
    "Block QUIC (UDP 443)": "阻断 QUIC (UDP 443)",
    "Block DoT/DoQ (853)": "阻断 DoT/DoQ (853)",
    "Proxy DNS IPs": "境外 DNS IP",
    "Proxy IPs": "境外 IP",
    "Target Region IPs": "目标地区 IP",
    "Direct IPs": "境内 IP",
    "Block Local DoH (443)": "阻断境内 DoH (443)",
    "Block Browser/iCloud Canary": "阻断浏览器/iCloud 探测",
    "Block Ads": "拦截广告",
    "Proxy Domains": "境外域名",
    "Target Region Domains": "目标地区域名",
    "Direct Domains": "境内域名",
    "Unmatched Fallback": "未匹配兜底"
  };

  var GEOSITE_GROUPS = [
    ["基础分流", "Core Routing", [
      ["cn", "中国大陆 (cn)"], ["geolocation-!cn", "非中国大陆 (geolocation-!cn)"], ["gfw", "GFW 列表 (gfw)"],
      ["greatfire", "GreatFire"], ["private", "局域网/私有 (private)"], ["tld-cn", ".cn 顶级域"], ["tld-!cn", "非 .cn 顶级域"]
    ]],
    ["AI 与开发", "AI & Dev", [
      ["openai", "OpenAI / ChatGPT"], ["anthropic", "Anthropic / Claude"], ["google-gemini", "Google Gemini"],
      ["category-ai-!cn", "境外 AI 合集"], ["github", "GitHub"], ["gitlab", "GitLab"],
      ["docker", "Docker"], ["jetbrains", "JetBrains"], ["category-dev", "开发者平台"]
    ]],
    ["科技与云服务", "Tech & Cloud", [
      ["google", "Google"], ["youtube", "YouTube"], ["apple", "Apple"], ["apple-cn", "Apple 中国"],
      ["icloud", "iCloud"], ["microsoft", "Microsoft"], ["microsoft@cn", "Microsoft 中国"],
      ["cloudflare", "Cloudflare"], ["amazon", "Amazon"], ["meta", "Meta / Facebook"]
    ]],
    ["社交与通讯", "Social & IM", [
      ["telegram", "Telegram"], ["twitter", "X / Twitter"], ["discord", "Discord"],
      ["reddit", "Reddit"], ["instagram", "Instagram"], ["whatsapp", "WhatsApp"],
      ["line", "LINE"], ["signal", "Signal"], ["wikipedia", "Wikipedia"]
    ]],
    ["流媒体与游戏", "Streaming & Games", [
      ["netflix", "Netflix"], ["disney", "Disney+"], ["spotify", "Spotify"], ["tiktok", "TikTok"],
      ["twitch", "Twitch"], ["hulu", "Hulu"], ["bahamut", "巴哈姆特"], ["bilibili", "Bilibili"],
      ["pixiv", "Pixiv"], ["steam", "Steam"], ["steam@cn", "Steam 中国"],
      ["epicgames", "Epic Games"], ["playstation", "PlayStation"], ["nintendo", "Nintendo"]
    ]],
    ["广告与遥测", "Ads & Telemetry", [
      ["category-ads-all", "全部广告 (category-ads-all)"], ["category-httpdns-cn", "国内 HTTPDNS"],
      ["win-spy", "Windows 遥测"], ["category-ads-ir", "伊朗广告"]
    ]],
    ["国内常用与地区", "CN & Regions", [
      ["alibaba", "阿里巴巴"], ["tencent", "腾讯"], ["bytedance", "字节跳动"], ["baidu", "百度"],
      ["jd", "京东"], ["netease", "网易"], ["category-games@cn", "国内游戏"],
      ["ir", "伊朗 (ir)"], ["ru", "俄罗斯 (ru)"], ["tr", "土耳其 (tr)"], ["id", "印尼 (id)"], ["vn", "越南 (vn)"], ["by", "白俄罗斯 (by)"]
    ]]
  ];
  var GEOSITE_QUICK = ["cn", "geolocation-!cn", "gfw", "google", "youtube", "openai", "anthropic", "github", "telegram", "netflix", "apple", "microsoft", "steam", "category-ads-all"];

  var GEOIP_GROUPS = [
    ["基础与地区", "Core & Regions", [
      ["private", "私有/局域网 (private)"], ["cn", "中国大陆 (cn)"], ["hk", "香港 (hk)"], ["tw", "台湾 (tw)"],
      ["jp", "日本 (jp)"], ["sg", "新加坡 (sg)"], ["kr", "韩国 (kr)"], ["us", "美国 (us)"],
      ["gb", "英国 (gb)"], ["de", "德国 (de)"], ["fr", "法国 (fr)"], ["ca", "加拿大 (ca)"],
      ["au", "澳大利亚 (au)"], ["nl", "荷兰 (nl)"], ["ru", "俄罗斯 (ru)"], ["ir", "伊朗 (ir)"],
      ["tr", "土耳其 (tr)"], ["id", "印尼 (id)"], ["vn", "越南 (vn)"], ["by", "白俄罗斯 (by)"]
    ]],
    ["常见服务商 IP", "Service IPs", [
      ["telegram", "Telegram"], ["google", "Google"], ["facebook", "Facebook / Meta"],
      ["twitter", "X / Twitter"], ["netflix", "Netflix"], ["cloudflare", "Cloudflare"],
      ["cloudfront", "CloudFront"], ["fastly", "Fastly"]
    ]]
  ];
  var GEOIP_QUICK = ["private", "cn", "hk", "tw", "jp", "sg", "us", "telegram", "google", "cloudflare"];

  var HomeProxyApp = {
    name: "HomeProxyXrayGL",
    data: function () {
      return {
        loading: true,
        activeTab: "home",
        activeSubTab: "node",
        activeDnsTab: "dns",
        state: null,
        pollTimer: null,
        toastMsg: "",
        /* Dashboard */
        selMode: "proxy",
        selRegion: "china",
        addPoolNodeId: "",
        busyAction: false,
        latBaidu: { txt: "-", cls: "muted" },
        latGoogle: { txt: "-", cls: "muted" },
        exitIp: { txt: "-", cls: "muted", tip: "" },
        testingLat: false,
        updatingRes: {},
        /* Node toolbar */
        nodeSearch: "",
        nodeSortByPing: false,
        tcpingMap: {},
        batchProgress: "",
        /* Rule filter */
        ruleSearch: "",
        ruleEngineFilter: "all",
        toastKind: "info",
        /* Forms */
        basicForm: { ipv6_support: "0", proxy_nodes: [], balancer_strategy: "disabled", balancer_probe_url: "", balancer_probe_interval: "" },
        subForm: { auto_update: "0", auto_update_time: "2", update_via_proxy: "0", urlsText: "", filter_nodes: "disabled", keywordsText: "", user_agent: "", packet_encoding: "xudp" },
        dnsForm: {
          dns_redirect: "1", direct_dns: "", proxy_dns: "https://1.1.1.1/dns-query", fallback_dns: "",
          fakedns_enabled: "0", fakedns_pool_v4: "198.18.0.0/15", fakedns_pool_v6: "fc00::/18", fakedns_pool_size: "65535", fakednsGeoText: "", fakednsDomainsText: "",
          domain_strategy: "auto", client_subnet: "", proxy_dns_ipv4_only: "0", default_strategy: "",
          static_hosts_enabled: "0", staticHostsText: "", sniff_enabled: "1", sniff_route_only: "1", gomemlimit: "", auto_flush_ct: "0"
        },
        ctrlForm: { lan_proxy_mode: "disabled", listen_interfaces: [], bind_interface: "" },
        /* Lookup */
        lookupInput: "",
        lookupLines: [],
        /* Modals */
        presetModal: null,
        qrModal: null,
        subQrModal: null,
        importModal: false,
        importText: "",
        nodeModal: null,
        ruleModal: null,
        lanModal: null,
        /* Logs */
        logSource: "xray-c",
        logLevel: "warn",
        logText: "",
        logQuery: "",
        logQuickFilter: "all",
        logAutoScroll: true
      };
    },
    computed: {
      isZh: function () {
        var lang = (this.$i18n && this.$i18n.locale) || (typeof navigator !== "undefined" && navigator.language) || "en";
        return /^zh/i.test(String(lang));
      },
      subTabs: function () {
        var urls = (this.state && this.state.subscription && this.state.subscription.subscription_url) || [];
        return urls.map(function (u) {
          var clean = u.replace(/#.*$/, ""), title = clean;
          try { var pu = new URL(u); title = pu.hash ? decodeURIComponent(pu.hash.slice(1)) : pu.hostname; } catch (e) {}
          return { hash: calcMd5(clean), title: title, url: u };
        });
      },
      nodeMap: function () {
        var m = {}, list = (this.state && this.state.nodes) || [];
        list.forEach(function (n) { m[n.id] = "[" + (n.type || "node") + "] " + (n.label || n.id); });
        return m;
      },
      allTabNodes: function () {
        var self = this, list = (this.state && this.state.nodes) || [], subH = {};
        this.subTabs.forEach(function (t) { subH[t.hash] = true; });
        return list.filter(function (n) {
          if (self.activeSubTab === "node") return !n.grouphash || !subH[n.grouphash];
          if (self.activeSubTab.indexOf("sub_") === 0) return n.grouphash === self.activeSubTab.slice(4);
          return false;
        });
      },
      visibleNodes: function () {
        var self = this, q = (this.nodeSearch || "").trim().toLowerCase();
        var list = !q ? this.allTabNodes.slice() : this.allTabNodes.filter(function (n) {
          return (n.label + " " + n.address + " " + n.type).toLowerCase().indexOf(q) >= 0;
        });
        if (this.nodeSortByPing) {
          list.sort(function (a, b) {
            var ta = self.tcpingMap[a.id], tb = self.tcpingMap[b.id];
            var ma = (ta && typeof ta.ms === "number") ? ta.ms : 999999;
            var mb = (tb && typeof tb.ms === "number") ? tb.ms : 999999;
            return ma - mb;
          });
        }
        return list;
      }
    },
    mounted: function () {
      var self = this;
      this.loadAll().then(function () {
        if (self.subTabs.length) self.activeSubTab = "sub_" + self.subTabs[0].hash;
        if (self.state && self.state.runtime && self.state.runtime.running) self.refreshExitIp();
      });
      this.pollTimer = setInterval(function () {
        if (self.activeTab === "home") self.pollStatus();
        else if (self.activeTab === "logs") self.loadLogs();
      }, 5000);
      this._onKeyDown = function (e) {
        if (e.key === "Escape") {
          if (self.qrModal) self.qrModal = null;
          else if (self.subQrModal) self.subQrModal = null;
          else if (self.importModal) self.importModal = false;
          else if (self.nodeModal) self.nodeModal = null;
          else if (self.ruleModal) self.ruleModal = null;
          else if (self.lanModal) self.lanModal = null;
          else if (self.presetModal && !self.presetModal.busy) self.presetModal = null;
        }
      };
      if (typeof window !== "undefined") window.addEventListener("keydown", this._onKeyDown);
    },
    beforeDestroy: function () {
      if (this.pollTimer) clearInterval(this.pollTimer);
      if (this._reloadTimer) clearTimeout(this._reloadTimer);
      if (this._onKeyDown && typeof window !== "undefined") window.removeEventListener("keydown", this._onKeyDown);
    },
    methods: {
      t: function (zh, en) { return this.isZh ? zh : en; },
      ruleLbl: function (lbl) { return this.isZh ? (RULE_ZH[lbl] || lbl) : lbl; },
      scheduleReload: function (delay) {
        var self = this;
        if (this._reloadTimer) clearTimeout(this._reloadTimer);
        this._reloadTimer = setTimeout(function () {
          self._reloadTimer = null;
          if (!self._isDestroyed) self.loadAll();
        }, delay || 1000);
      },
      toast: function (msg, kind) {
        var self = this;
        var autoErr = /失败|错误|failed|error|required|invalid/i.test(String(msg || ""));
        this.toastKind = kind || (autoErr ? "err" : "ok");
        this.toastMsg = msg;
        setTimeout(function () { if (self.toastMsg === msg) self.toastMsg = ""; }, 2800);
      },
      callRpc: function (method, params, opts) {
        var fn = this.$rpcRequest || (typeof window !== "undefined" && window.$rpcRequest);
        if (fn) return fn("call", ["sid", "homeproxy", method, params || {}], opts || { timeout: 30000 });
        var m = document.cookie.match(/(?:^|;\s*)Admin-Token=([^;]+)/);
        var sid = m ? decodeURIComponent(m[1]) : "";
        return fetch("/rpc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "call", params: [sid, "homeproxy", method, params || {}] })
        }).then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.error) return Promise.reject(new Error(j.error.message || "RPC error"));
          return (j && j.result !== undefined) ? j.result : j;
        });
      },
      loadAll: function () {
        var self = this;
        this.loading = true;
        return this.callRpc("get_all").then(function (res) {
          self.state = res;
          self.selMode = (res.mode && res.mode.effective_mode) || "proxy";
          var rp = (res.config && res.config.routing_preset) || "china";
          self.selRegion = REGIONS.some(function (x) { return x[0] === rp; }) ? rp : "china";
          self.logLevel = (res.config && res.config.log_level) || "warn";
          self.basicForm = {
            ipv6_support: (res.config && res.config.ipv6_support) || "0",
            proxy_nodes: (res.config && res.config.proxy_nodes) ? res.config.proxy_nodes.slice() : [],
            balancer_strategy: (res.config && res.config.balancer_strategy) || "disabled",
            balancer_probe_url: (res.config && res.config.balancer_probe_url) || "",
            balancer_probe_interval: (res.config && res.config.balancer_probe_interval) || ""
          };
          self.subForm = {
            auto_update: (res.subscription && res.subscription.auto_update) || "0",
            auto_update_time: (res.subscription && res.subscription.auto_update_time) || "2",
            update_via_proxy: (res.subscription && res.subscription.update_via_proxy) || "0",
            urlsText: ((res.subscription && res.subscription.subscription_url) || []).join("\n"),
            filter_nodes: (res.subscription && res.subscription.filter_nodes) || "disabled",
            keywordsText: ((res.subscription && res.subscription.filter_keywords) || []).join("\n"),
            user_agent: (res.subscription && res.subscription.user_agent) || "",
            packet_encoding: (res.subscription && res.subscription.packet_encoding) || "xudp"
          };
          var d = res.dns || {}, c = res.config || {};
          var fkAll = d.fakedns_domains || [];
          var fkGeo = fkAll.filter(function (x) { return String(x).indexOf("geosite:") === 0; }).map(function (x) { return String(x).slice(8); });
          var fkDom = fkAll.filter(function (x) { return String(x).indexOf("geosite:") !== 0; });
          self.dnsForm = {
            dns_redirect: d.dns_redirect || "1",
            direct_dns: d.direct_dns || "",
            proxy_dns: d.proxy_dns || "https://1.1.1.1/dns-query",
            fallback_dns: d.fallback_dns || "",
            fakedns_enabled: d.fakedns_enabled || "0",
            fakedns_pool_v4: d.fakedns_pool_v4 || "198.18.0.0/15",
            fakedns_pool_v6: d.fakedns_pool_v6 || "fc00::/18",
            fakedns_pool_size: d.fakedns_pool_size || "65535",
            fakednsGeoText: fkGeo.join(","),
            fakednsDomainsText: fkDom.join("\n"),
            domain_strategy: d.domain_strategy || "auto",
            client_subnet: d.client_subnet || "",
            proxy_dns_ipv4_only: d.proxy_dns_ipv4_only || "0",
            default_strategy: d.default_strategy || "",
            static_hosts_enabled: d.static_hosts_enabled || "0",
            staticHostsText: (d.static_hosts || []).join("\n"),
            sniff_enabled: c.sniff_enabled || "1",
            sniff_route_only: c.sniff_route_only || "1",
            gomemlimit: c.gomemlimit || "",
            auto_flush_ct: c.auto_flush_ct || "0"
          };
          self.ctrlForm = {
            lan_proxy_mode: (res.control && res.control.lan_proxy_mode) || "disabled",
            listen_interfaces: (res.control && res.control.listen_interfaces) ? res.control.listen_interfaces.slice() : [],
            bind_interface: (res.control && res.control.bind_interface) || ""
          };
          self.loading = false;
        }).catch(function (err) {
          self.loading = false;
          self.toast("RPC Error: " + String(err && err.message || err));
        });
      },
      pollStatus: function () {
        var self = this;
        if (this._pollingStatus) return;
        this._pollingStatus = true;
        this.callRpc("get_status").then(function (res) {
          if (self.state && res) {
            self.state.runtime = res.runtime || self.state.runtime;
            self.state.mode = res.mode || self.state.mode;
            self.state.geoip = res.geoip || self.state.geoip;
            self.state.geosite = res.geosite || self.state.geosite;
          }
        }).catch(function () {}).finally(function () { self._pollingStatus = false; });
      },
      doService: function (action) {
        var self = this;
        this.busyAction = true;
        this.callRpc("service_action", { action: action }).then(function (res) {
          if (res && (res.ok === false || res.result === false)) {
            self.busyAction = false;
            self.toast(res.error || self.t("操作失败", "Action failed"));
            return;
          }
          self.toast(self.t("已发送服务指令：" + action, "Service action: " + action));
          setTimeout(function () { self.busyAction = false; if (!self._isDestroyed) self.loadAll(); }, 1800);
        }).catch(function () { self.busyAction = false; self.toast(self.t("请求失败", "Request failed")); });
      },
      doSwitchMode: function () {
        var self = this;
        this.callRpc("set_mode", { mode: this.selMode }).then(function (res) {
          if (res && (res.result === false || res.ok === false)) self.toast(res.error || "Failed");
          else { self.toast(self.t("运行模式已切换", "Mode switched")); self.scheduleReload(1000); }
        }).catch(function () { self.toast(self.t("切换失败", "Switch failed")); });
      },
      openPresetConfirm: function () {
        var lbl = this.selRegion;
        REGIONS.forEach(function (r) { if (r[0] === lbl) lbl = r[1]; });
        var curNode = (this.state && this.state.config && this.state.config.main_node) || "-";
        this.presetModal = { key: this.selRegion, title: lbl, node: curNode, busy: false };
      },
      doApplyPreset: function (reload) {
        var self = this, pm = this.presetModal;
        if (!pm) return;
        pm.busy = true;
        this.callRpc("preset_apply", { preset: pm.key, node: pm.node || "-", reload: reload ? "1" : "0" }).then(function (res) {
          self.presetModal = null;
          if (res && (res.result === false || res.ok === false)) self.toast(res.error || "Failed");
          else { self.toast(self.t("地区预设已加载", "Region preset applied")); self.scheduleReload(1000); }
        }).catch(function () { if (self.presetModal) self.presetModal.busy = false; self.toast(self.t("应用失败", "Apply failed")); });
      },
      doSaveBasic: function () {
        var self = this;
        this.callRpc("save_basic", this.basicForm).then(function (res) {
          if (res && res.ok === false) { self.toast(res.error || self.t("保存失败", "Save failed")); return; }
          self.toast(self.t("基础选项已保存并重载", "Options saved and reloading"));
          self.scheduleReload(1000);
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
      },
      doUpdateRes: function (rtype) {
        var self = this;
        this.$set(this.updatingRes, rtype, true);
        this.callRpc("res_update", { type: rtype, lang: (navigator && navigator.language) || "" }, { timeout: 65000 }).then(function (res) {
          self.$set(self.updatingRes, rtype, false);
          if (res && res.auto_region) self.toast(self.t("GeoData 已就绪，已自动切换至地区：" + res.auto_region, "GeoData ready, switched to: " + res.auto_region));
          else if (res && (res.status === 0 || res.status === 3)) self.toast(rtype.toUpperCase() + " " + self.t("已是最新", "updated"));
          else self.toast(rtype.toUpperCase() + " " + self.t("更新失败", "update failed"));
          self.loadAll();
        }).catch(function () { self.$set(self.updatingRes, rtype, false); });
      },
      refreshExitIp: function () {
        var self = this;
        this.exitIp = { txt: "...", cls: "muted", tip: "" };
        return this.callRpc("egress_ip").then(function (r) {
          if (r && r.ok && r.ip) {
            var loc = [r.cc, r.country].filter(Boolean).join(" ");
            self.exitIp = { txt: loc ? (r.ip + " · " + loc) : r.ip, cls: "ok", tip: r.isp || "" };
          } else {
            self.exitIp = { txt: self.t("获取失败", "N/A"), cls: "err", tip: "" };
          }
        }).catch(function () { self.exitIp = { txt: self.t("获取失败", "N/A"), cls: "err", tip: "" }; });
      },
      testSingleLatency: function (site) {
        var self = this;
        if (site === "baidu") this.latBaidu = { txt: "...", cls: "muted" };
        else if (site === "google") this.latGoogle = { txt: "...", cls: "muted" };
        return this.callRpc("latency_check", { site: site }).then(function (r) {
          var val = r && r.ok ? { txt: r.ms + " ms", cls: r.ms < 250 ? "ok" : (r.ms < 600 ? "warn" : "err") } : { txt: self.t("超时", "timeout"), cls: "err" };
          if (site === "baidu") self.latBaidu = val;
          else if (site === "google") self.latGoogle = val;
        }).catch(function () {
          var val = { txt: self.t("超时", "timeout"), cls: "err" };
          if (site === "baidu") self.latBaidu = val;
          else if (site === "google") self.latGoogle = val;
        });
      },
      doTestLatency: function () {
        var self = this;
        this.testingLat = true;
        Promise.all([
          this.testSingleLatency("baidu"),
          this.testSingleLatency("google"),
          this.refreshExitIp()
        ]).finally(function () { self.testingLat = false; });
      },
      doActivateNode: function (id) {
        var self = this;
        this.callRpc("set_main_node", { node: id }).then(function () {
          self.toast(self.t("已切换主代理节点", "Active node switched"));
          self.scheduleReload(1000);
        });
      },
      doNodeTcping: function (id) {
        var self = this;
        this.$set(this.tcpingMap, id, { txt: "...", cls: "", ms: null });
        return this.callRpc("node_tcping", { node: id }).then(function (r) {
          if (r && r.ok) self.$set(this.tcpingMap, id, { txt: r.ms + " ms", cls: r.ms < 150 ? "#2da44e" : (r.ms < 300 ? "#bf8700" : "#cf222e"), ms: r.ms });
          else self.$set(this.tcpingMap, id, { txt: self.t("超时", "timeout"), cls: "#cf222e", ms: null });
        }).catch(function () { self.$set(this.tcpingMap, id, { txt: self.t("错误", "err"), cls: "#cf222e", ms: null }); });
      },
      doBatchTcping: function () {
        var self = this, list = this.visibleNodes.slice();
        if (!list.length) return;
        var idx = 0, done = 0;
        this.batchProgress = "0/" + list.length;
        function worker() {
          if (self._isDestroyed || idx >= list.length) return Promise.resolve();
          var n = list[idx++];
          return self.doNodeTcping(n.id).then(function () {
            done++; self.batchProgress = done + "/" + list.length;
            return worker();
          });
        }
        var ws = [];
        for (var i = 0; i < 3; i++) ws.push(worker());
        Promise.all(ws).finally(function () { setTimeout(function () { if (!self._isDestroyed) self.batchProgress = ""; }, 500); });
      },
      openQr: function (title, link) {
        this.qrModal = { title: title, link: link, svg: renderQrSvg(link, 230) };
      },
      openAllSubQrs: function () {
        if (!this.subTabs.length) return;
        if (this.subTabs.length === 1) { this.openQr(this.subTabs[0].title, this.subTabs[0].url); return; }
        this.subQrModal = this.subTabs.map(function (t) { return { title: t.title, url: t.url, svg: renderQrSvg(t.url, 180) }; });
      },
      copyText: function (txt) {
        var ta = document.createElement("textarea");
        ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); this.toast(this.t("已复制链接", "Link copied")); } catch (e) {}
        document.body.removeChild(ta);
      },
      openNodeModal: function (n) {
        var base = {
          id: "", label: "", type: "vless", address: "", port: "443", uuid: "", password: "", username: "",
          shadowsocks_encrypt_method: "aes-256-gcm", vmess_encrypt: "auto", vless_flow: "",
          transport: "", ws_host: "", ws_path: "", grpc_servicename: "", httpupgrade_host: "", http_path: "",
          xhttp_mode: "auto", xhttp_host: "", xhttp_path: "", xhttp_extra: "",
          tls: "1", tls_sni: "", tls_utls: "chrome", tls_alpn_text: "", tls_cert_sha256: "",
          tls_reality: "0", tls_reality_public_key: "", tls_reality_short_id: "",
          hysteria_obfs_type: "", hysteria_obfs_password: "", hysteria_hopping_text: "",
          wireguard_local_text: "", wireguard_private_key: "", wireguard_peer_public_key: "", wireguard_pre_shared_key: "", wireguard_mtu: "1420",
          multiplex: "0", multiplex_max_streams: "8", udp_over_tcp: "0", tcp_fast_open: "0", tcp_multi_path: "0",
          dialer_proxy: "", tls_fragment: "0", tls_fragment_packets: "tlshello", tls_fragment_length: "100-200", tls_fragment_interval: "10-20"
        };
        if (n) {
          Object.keys(base).forEach(function (k) { if (n[k] !== undefined) base[k] = n[k]; });
          base.tls_alpn_text = (n.tls_alpn || []).join(",");
          base.hysteria_hopping_text = (n.hysteria_hopping_port || []).join(",");
          base.wireguard_local_text = (n.wireguard_local_address || []).join(",");
        }
        this.nodeModal = base;
      },
      doSaveNode: function () {
        var self = this, nm = Object.assign({}, this.nodeModal);
        if (!nm.address || !nm.port) { this.toast(this.t("请填写地址和端口", "Address and port required")); return; }
        nm.tls_alpn = (nm.tls_alpn_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        nm.hysteria_hopping_port = (nm.hysteria_hopping_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        nm.wireguard_local_address = (nm.wireguard_local_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        if (nm.type === "socks" || nm.type === "shadowsocks" || nm.type === "wireguard") nm.tls = "0";
        this.callRpc("save_node", nm).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.nodeModal = null;
          self.toast(self.t("节点已保存并重载", "Node saved and reloading"));
          self.loadAll();
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
      },
      doImportLinks: function () {
        var self = this;
        var lines = (this.importText || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        var parsed = [];
        lines.forEach(function (l) {
          var cfg = parseShareLink(l);
          if (cfg) { cfg.id = calcMd5(l); parsed.push(cfg); }
        });
        if (!parsed.length) { this.toast(self.t("未识别到有效分享链接", "No valid share links found")); return; }
        this.callRpc("import_links", { nodes: parsed }).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("导入失败", "Import failed")); return; }
          self.importModal = false; self.importText = "";
          self.toast(self.t("成功导入 " + (r.imported || parsed.length) + " 个节点", "Imported " + (r.imported || parsed.length) + " nodes"));
          self.loadAll();
        }).catch(function () { self.toast(self.t("导入失败", "Import failed")); });
      },
      doSaveSub: function () {
        var self = this;
        var urls = this.subForm.urlsText.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        var kws = this.subForm.keywordsText.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        this.callRpc("save_subscription", {
          auto_update: this.subForm.auto_update, auto_update_time: this.subForm.auto_update_time,
          update_via_proxy: this.subForm.update_via_proxy, subscription_url: urls,
          filter_nodes: this.subForm.filter_nodes, filter_keywords: kws,
          user_agent: this.subForm.user_agent, packet_encoding: this.subForm.packet_encoding
        }).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.toast(self.t("订阅设置已保存", "Subscription settings saved")); self.loadAll();
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
      },
      doUpdateSubs: function () {
        var self = this;
        this.toast(self.t("正在拉取订阅...", "Updating subscriptions..."));
        this.callRpc("update_subscriptions", {}, { timeout: 65000 }).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("订阅更新失败", "Subscription update failed")); return; }
          self.toast(self.t("订阅更新完成", "Subscriptions updated"));
          self.loadAll();
        });
      },
      doSaveDnsAdv: function () {
        var self = this, f = Object.assign({}, this.dnsForm);
        var fkGeo = (f.fakednsGeoText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return s.indexOf("geosite:") === 0 ? s : ("geosite:" + s); });
        var fkDom = (f.fakednsDomainsText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var fkMerged = [];
        fkGeo.concat(fkDom).forEach(function (x) { if (fkMerged.indexOf(x) < 0) fkMerged.push(x); });
        f.fakedns_domains = fkMerged;
        f.static_hosts = (f.staticHostsText || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        this.callRpc("save_dns_adv", f).then(function () {
          self.toast(self.t("路由与 DNS 设置已保存并重载", "Routing & DNS saved and reloading"));
          self.loadAll();
        });
      },
      doLookup: function (action) {
        var self = this, q = (this.lookupInput || "").trim();
        if (!q) return;
        this.lookupLines = [this.t("查询中...", "Querying...")];
        this.callRpc("geo_lookup", { query: q, action: action }).then(function (res) {
          if (!res || !res.ok) { self.lookupLines = [(res && res.error) || "Failed"]; return; }
          var out = [];
          if (action === "match") {
            out.push(self.t("查询目标：", "Target: ") + res.query + (res.lists && res.lists.length ? (" · Geo: " + res.lists.join(", ")) : ""));
            if (res.matches && res.matches.length)
              out.push(self.t("匹配规则：", "Matched rules: ") + res.matches.map(function (r) { return self.ruleLbl(r.label) + " [" + r.engine + " -> " + r.outbound + "]"; }).join(" ; "));
            else
              out.push(self.t("未命中显式规则（走兜底规则）", "No explicit rule matched (falls through to final rule)"));
          } else if (res.is_ip) {
            out.push(self.t("输入已是 IP 地址：", "Input is already an IP: ") + res.query);
          } else if (action === "direct_dns" && res.dns) {
            out.push(self.t("直连 DNS 解析", "Direct DNS") + " (" + res.dns.direct_server + "): " + ((res.dns.direct_ips && res.dns.direct_ips.length) ? res.dns.direct_ips.join(", ") : self.t("无记录/超时", "no record")));
          } else if (action === "proxy_dns" && res.dns) {
            out.push(self.t("代理 DNS 解析", "Proxy DNS") + " (" + res.dns.proxy_server + "): " + ((res.dns.proxy_ips && res.dns.proxy_ips.length) ? res.dns.proxy_ips.join(", ") : self.t("无记录/超时", "no record")));
          }
          self.lookupLines = out;
        });
      },
      doSaveRule: function () {
        var self = this, r = this.ruleModal;
        this.callRpc("save_rule", {
          id: r.id || "", label: r.label, enabled: r.enabled, engine: r.engine,
          outbound: r.outbound, dns_server: r.dns_server, dns_fallback: r.dns_fallback,
          dns_expected_geoip: (r.expGeoText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          domains: (r.domainsText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          geosite: (r.geositeText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          geoip: (r.geoipText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          ip_cidr: (r.cidrText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          port: (r.portText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          network: r.network || "",
          protocol: (r.protoText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean)
        }).then(function () {
          self.ruleModal = null;
          self.toast(self.t("分流规则已保存并重载", "Routing rule saved"));
          self.loadAll();
        });
      },
      doSaveControl: function () {
        var self = this;
        this.callRpc("save_control", this.ctrlForm).then(function () {
          self.toast(self.t("接口与默认策略已保存", "Access control saved"));
          self.loadAll();
        });
      },
      doSaveLan: function () {
        var self = this;
        this.callRpc("save_lan_host", this.lanModal).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.lanModal = null;
          self.toast(self.t("设备规则已保存并重载", "Device rule saved"));
          self.loadAll();
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
      },
      doBindDhcp: function (lh) {
        var self = this, leases = (this.state && this.state.dhcp_leases) || [], found = null;
        leases.forEach(function (d) {
          if (d.mac.toLowerCase() === lh.target.toLowerCase() || d.ip === lh.target) found = d;
        });
        if (!found) { this.toast(self.t("未在 DHCP 租约中找到该设备", "Device not found in DHCP leases")); return; }
        this.callRpc("bind_dhcp_lease", { mac: found.mac, ip: found.ip, name: lh.label || found.name || found.mac.replace(/:/g, "") }).then(function (r) {
          self.toast(r && r.result ? self.t("已绑定静态租约 " + found.ip, "Static lease bound: " + found.ip) : self.t("绑定失败", "Bind failed"));
        });
      },
      scrollLogsBottom: function () {
        var self = this;
        this.$nextTick(function () {
          var el = self.$refs && self.$refs.logPre;
          if (el) el.scrollTop = el.scrollHeight;
        });
      },
      loadLogs: function () {
        var self = this;
        if (this._loadingLogs) return;
        this._loadingLogs = true;
        var reqSource = this.logSource;
        this.callRpc("get_logs", { type: reqSource }).then(function (r) {
          if (reqSource !== self.logSource) return;
          self.logText = (r && r.content) ? r.content : "";
          if (self.logAutoScroll) self.scrollLogsBottom();
        }).catch(function () {}).finally(function () { self._loadingLogs = false; });
      }
    },
    render: function (h) {
      var self = this;
      if (this.loading && !this.state) {
        return h("div", { class: "hpgl-wrap" }, [
          h("gl-title", { props: { title: "HomeProxy (Xray-Core)" } }),
          h("gl-card", [h("div", { style: { padding: "24px", textAlign: "center" } }, this.t("正在加载配置...", "Loading..."))])
        ]);
      }

      var st = this.state || {}, rt = st.runtime || {}, md = st.mode || {}, cfg = st.config || {}, ft = st.features || {};
      var isForcedGlobal = !!md.forced_global, effMode = md.effective_mode || "proxy", isGlobal = effMode === "global";

      var sw = function (checked, onToggle, disabled) {
        return h("button", {
          class: "hpgl-switch" + (checked ? " on" : ""),
          attrs: { type: "button", disabled: !!disabled, role: "switch", "aria-checked": String(!!checked) },
          on: { click: function () { if (!disabled) onToggle(!checked); } }
        });
      };

      var parseTags = function (str) {
        return String(str || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      };
      var toggleTagVal = function (str, tag) {
        var arr = parseTags(str), i = arr.indexOf(tag);
        if (i >= 0) arr.splice(i, 1); else arr.push(tag);
        return arr.join(",");
      };
      var addTagVal = function (str, tag) {
        if (!tag) return str;
        var arr = parseTags(str);
        if (arr.indexOf(tag) < 0) arr.push(tag);
        return arr.join(",");
      };
      var renderGeoPickerObj = function (targetObj, fieldKey, placeholder, groups, quickList) {
        var curStr = targetObj[fieldKey] || "", selected = parseTags(curStr);
        var optgroups = [h("option", { attrs: { value: "" } }, "+ " + self.t("从列表选择添加...", "Pick from list..."))].concat(
          groups.map(function (g) {
            return h("optgroup", { attrs: { label: self.t(g[0], g[1]) } }, g[2].map(function (it) {
              return h("option", { attrs: { value: it[0] } }, it[1]);
            }));
          })
        );
        return h("div", { class: "hpgl-form-ctl", style: { flexDirection: "column", alignItems: "stretch", gap: "6px" } }, [
          selected.length ? h("div", { class: "hpgl-row", style: { gap: "4px" } }, selected.map(function (tag) {
            return h("span", { class: "hpgl-tag" }, [
              h("span", tag),
              h("span", { class: "hpgl-tag-x", on: { click: function () { targetObj[fieldKey] = toggleTagVal(targetObj[fieldKey], tag); } } }, "×")
            ]);
          })) : null,
          h("div", { class: "hpgl-row", style: { flexWrap: "nowrap" } }, [
            h("select", {
              class: "hpgl-select",
              style: { width: "175px", flexShrink: 0 },
              domProps: { value: "" },
              on: { change: function (e) { if (e.target.value) targetObj[fieldKey] = addTagVal(targetObj[fieldKey], e.target.value); e.target.value = ""; } }
            }, optgroups),
            h("input", {
              class: "hpgl-input",
              style: { flex: 1 },
              attrs: { placeholder: placeholder },
              domProps: { value: curStr },
              on: { input: function (e) { targetObj[fieldKey] = e.target.value; } }
            })
          ]),
          h("div", { class: "hpgl-pick-pills" }, quickList.map(function (tag) {
            var on = selected.indexOf(tag) >= 0;
            return h("span", {
              class: "hpgl-pick-pill" + (on ? " on" : ""),
              on: { click: function () { targetObj[fieldKey] = toggleTagVal(targetObj[fieldKey], tag); } }
            }, (on ? "✓ " : "+ ") + tag);
          }))
        ]);
      };

      /* Card 1: Proxy Status */
      var activeLbl = this.nodeMap[cfg.main_node] || this.t("无", "None");
      if (cfg.proxy_nodes && cfg.proxy_nodes.length > 1 && cfg.balancer_strategy && cfg.balancer_strategy !== "disabled")
        activeLbl += " (+" + (cfg.proxy_nodes.length - 1) + " · " + cfg.balancer_strategy + ")";

      var card1 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-card-head" }, [
          h("span", this.t("代理状态", "Proxy Status")),
          h("span", { class: "hpgl-badge " + (rt.running ? "ok" : "err") }, [
            h("span", { class: "hpgl-dot" + (rt.running ? " live" : "") }),
            h("span", "Xray " + (ft.version ? ("v" + ft.version + " ") : "") + (rt.running ? this.t("运行中", "RUNNING") : this.t("未运行", "STOPPED")))
          ])
        ]),
        h("div", { class: "hpgl-metrics" }, [
          rt.pid > 0 ? h("span", { class: "hpgl-metric" }, [h("span", { class: "hpgl-metric-lbl" }, "PID"), h("strong", String(rt.pid))]) : null,
          rt.pid > 0 ? h("span", { class: "hpgl-metric" }, [h("span", { class: "hpgl-metric-lbl" }, this.t("内存", "RAM")), h("strong", (rt.rss_mb || 0) + " MB")]) : null,
          rt.user ? h("span", { class: "hpgl-metric" }, [h("span", { class: "hpgl-metric-lbl" }, this.t("用户", "User")), h("strong", rt.user)]) : null,
          rt.dns_guard_active ? h("span", { class: "hpgl-badge ok" }, "DNS-Guard OK") : null
        ]),
        h("div", { class: "hpgl-active-bar" }, [
          h("span", { style: { color: "var(--primary, #5272f7)", fontWeight: 600, whiteSpace: "nowrap" } }, this.t("当前节点", "Active")),
          h("strong", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }, attrs: { title: activeLbl } }, activeLbl)
        ]),
        (ft.mem_total_mb && ft.mem_total_mb <= 128) ? h("div", { style: { fontSize: "11.5px", color: "var(--warning, #bf8700)" } }, this.t("低内存 (" + ft.mem_total_mb + "MB)：建议在高级设置中配置 GOMEMLIMIT", "Low RAM: recommend setting GOMEMLIMIT")) : null,
        h("div", { class: "hpgl-row", style: { marginTop: "auto", paddingTop: "4px" } }, [
          h("button", { class: "hpgl-btn sm" + (rt.running ? "" : " success"), attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("start"); } } }, this.t("启动", "Start")),
          h("button", { class: "hpgl-btn danger sm", attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("stop"); } } }, this.t("停止", "Stop")),
          h("button", { class: "hpgl-btn primary sm", attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("reload"); } } }, this.t("重载", "Reload")),
          ft.hp_has_conntrack ? h("button", { class: "hpgl-btn sm", style: { marginLeft: "auto" }, on: { click: function () { self.callRpc("conntrack_flush").then(function () { self.toast(self.t("已清空连接跟踪表", "Conntrack flushed")); }); } } }, this.t("清空 CT", "Flush CT")) : null
        ])
      ]);

      /* Card 2: Transparent Proxy + Running Mode + Region Settings */
      var card2 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-card-head" }, [
          h("div", { class: "hpgl-row", style: { gap: "10px" } }, [
            h("span", this.t("透明代理", "Transparent Proxy")),
            sw(cfg.enabled === "1", function (v) { self.doService(v ? "start" : "stop"); }, this.busyAction)
          ]),
          h("span", { class: "hpgl-badge " + (isForcedGlobal ? "err" : (isGlobal ? "warn" : "ok")) },
            isForcedGlobal ? this.t("强制全局（无 GeoData）", "Forced Global") : (isGlobal ? this.t("全局模式", "Global Mode") : this.t("代理模式", "Proxy Mode")))
        ]),
        h("div", { class: "hpgl-form-row" }, [
          h("span", { class: "hpgl-form-lbl sm" }, this.t("运行模式", "Mode")),
          h("div", { class: "hpgl-form-ctl", style: { flexWrap: "nowrap" } }, [
            h("select", { class: "hpgl-select", style: { flex: 1 }, domProps: { value: this.selMode }, on: { change: function (e) { self.selMode = e.target.value; } } }, [
              h("option", { attrs: { value: "proxy", disabled: isForcedGlobal } }, this.t("代理模式", "Proxy Mode")),
              h("option", { attrs: { value: "global" } }, this.t("全局模式", "Global Mode"))
            ]),
            h("button", { class: "hpgl-btn primary sm", on: { click: this.doSwitchMode } }, this.t("切换", "Switch"))
          ])
        ]),
        isForcedGlobal
          ? h("div", { class: "hpgl-row" }, [h("span", { class: "hpgl-badge warn" }, this.t("缺少 GeoData，请先更新下方 GeoIP 与 GeoSite 以启用地区设置", "Update GeoIP & GeoSite below to enable Region Settings"))])
          : (isGlobal
            ? h("div", { style: { fontSize: "12.5px", color: "var(--text-weak, #64748b)" } }, this.t("所有非局域网流量均通过代理转发（分流配置已锁定）。", "All non-LAN traffic is forwarded through proxy (config locked)."))
            : h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl sm" }, this.t("地区设置", "Region")),
              h("div", { class: "hpgl-form-ctl", style: { flexWrap: "nowrap" } }, [
                h("select", { class: "hpgl-select", style: { flex: 1 }, domProps: { value: this.selRegion }, on: { change: function (e) { self.selRegion = e.target.value; } } },
                  REGIONS.map(function (r) { return h("option", { attrs: { value: r[0] } }, r[1]); })),
                h("button", { class: "hpgl-btn sm", on: { click: this.openPresetConfirm } }, this.t("应用", "Apply"))
              ])
            ]))
      ]);

      /* Card 3: IPv6 + Multi Proxy Nodes + Load Balancing */
      var card3 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-card-head" }, [
          h("span", this.t("节点与代理选项", "Proxy & Node Options")),
          h("button", { class: "hpgl-btn primary sm", on: { click: this.doSaveBasic } }, this.t("保存", "Save"))
        ]),
        h("div", { class: "hpgl-form-row" }, [
          h("span", { class: "hpgl-form-lbl sm" }, this.t("IPv6 支持", "IPv6")),
          h("div", { class: "hpgl-form-ctl" }, [
            sw(this.basicForm.ipv6_support === "1", function (v) { self.basicForm.ipv6_support = v ? "1" : "0"; })
          ])
        ]),
        h("div", { class: "hpgl-form-row top" }, [
          h("span", { class: "hpgl-form-lbl sm", style: { paddingTop: "5px" } }, this.t("代理节点", "Nodes")),
          h("div", { class: "hpgl-form-ctl", style: { flexDirection: "column", alignItems: "stretch", gap: "6px" } }, [
            this.basicForm.proxy_nodes.length ? h("div", { class: "hpgl-row", style: { gap: "5px" } },
              this.basicForm.proxy_nodes.map(function (nid, idx) {
                return h("span", { class: "hpgl-tag" }, [
                  h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, (idx === 0 ? "★ " : "") + (self.nodeMap[nid] || nid)),
                  h("span", { class: "hpgl-tag-x", on: { click: function () { self.basicForm.proxy_nodes.splice(idx, 1); } } }, "×")
                ]);
              })) : null,
            h("select", {
              class: "hpgl-select",
              domProps: { value: this.addPoolNodeId },
              on: {
                change: function (e) {
                  var v = e.target.value;
                  if (v && self.basicForm.proxy_nodes.indexOf(v) < 0) self.basicForm.proxy_nodes.push(v);
                  self.addPoolNodeId = ""; e.target.value = "";
                }
              }
            }, [h("option", { attrs: { value: "" } }, "+ " + this.t("添加节点到代理池...", "Add node to pool..."))].concat(
              (st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })
            ))
          ])
        ]),
        h("div", { class: "hpgl-form-row" }, [
          h("span", { class: "hpgl-form-lbl sm" }, this.t("负载均衡", "Balancer")),
          h("div", { class: "hpgl-form-ctl" }, [
            h("select", { class: "hpgl-select", domProps: { value: this.basicForm.balancer_strategy }, on: { change: function (e) { self.basicForm.balancer_strategy = e.target.value; } } }, [
              h("option", { attrs: { value: "disabled" } }, this.t("禁用（仅主节点）", "Disabled (Primary only)")),
              h("option", { attrs: { value: "leastPing" } }, this.t("最低延迟 (Least Ping)", "Least Ping")),
              h("option", { attrs: { value: "roundRobin" } }, this.t("轮询 (Round Robin)", "Round Robin")),
              h("option", { attrs: { value: "random" } }, this.t("随机 (Random)", "Random"))
            ])
          ])
        ]),
        this.basicForm.balancer_strategy === "leastPing" ? h("div", { class: "hpgl-row" }, [
          h("input", { class: "hpgl-input", style: { flex: 2 }, attrs: { placeholder: "https://www.google.com/generate_204" }, domProps: { value: this.basicForm.balancer_probe_url }, on: { input: function (e) { self.basicForm.balancer_probe_url = e.target.value; } } }),
          h("input", { class: "hpgl-input", style: { flex: 1, maxWidth: "90px" }, attrs: { placeholder: "180s" }, domProps: { value: this.basicForm.balancer_probe_interval }, on: { input: function (e) { self.basicForm.balancer_probe_interval = e.target.value; } } })
        ]) : null
      ]);

      /* Card 4: GeoData + Connectivity & Exit IP */
      var latColor = function (cls) {
        if (cls === "ok") return "var(--success, #009688)";
        if (cls === "warn") return "var(--warning, #b7791f)";
        if (cls === "err") return "var(--error, #dc2626)";
        return "var(--text-weak, #64748b)";
      };
      var card4 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-card-head" }, [
          h("span", this.t("规则库与连通性", "GeoData & Connectivity")),
          h("button", { class: "hpgl-btn primary sm", attrs: { disabled: this.testingLat }, on: { click: this.doTestLatency } }, this.testingLat ? "..." : this.t("全部测试", "Test All"))
        ]),
        h("div", { class: "hpgl-geo-grid" }, [
          h("div", { class: "hpgl-geo-tile" }, [
            h("div", { style: { minWidth: 0 } }, [
              h("div", { style: { fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, "GeoIP"),
              h("div", { style: { fontSize: "12.5px", fontWeight: 600, color: (st.geoip && st.geoip.version) ? "var(--success, #009688)" : "var(--error, #dc2626)", fontVariantNumeric: "tabular-nums" } }, (st.geoip && st.geoip.version) || this.t("未找到", "missing"))
            ]),
            h("button", { class: "hpgl-btn sm", attrs: { disabled: !!this.updatingRes.geoip }, on: { click: function () { self.doUpdateRes("geoip"); } } }, this.updatingRes.geoip ? "..." : this.t("更新", "Update"))
          ]),
          h("div", { class: "hpgl-geo-tile" }, [
            h("div", { style: { minWidth: 0 } }, [
              h("div", { style: { fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, "GeoSite"),
              h("div", { style: { fontSize: "12.5px", fontWeight: 600, color: (st.geosite && st.geosite.version) ? "var(--success, #009688)" : "var(--error, #dc2626)", fontVariantNumeric: "tabular-nums" } }, (st.geosite && st.geosite.version) || this.t("未找到", "missing"))
            ]),
            h("button", { class: "hpgl-btn sm", attrs: { disabled: !!this.updatingRes.geosite }, on: { click: function () { self.doUpdateRes("geosite"); } } }, this.updatingRes.geosite ? "..." : this.t("更新", "Update"))
          ])
        ]),
        h("div", { class: "hpgl-lat-grid" }, [
          h("div", { class: "hpgl-lat-tile clickable", attrs: { title: this.t("点击测试百度连通性", "Click to test Baidu latency") }, on: { click: function () { self.testSingleLatency("baidu"); } } }, [
            h("span", { class: "hpgl-lat-lbl" }, this.t("百度 (直连)", "BaiDu")),
            h("span", { class: "hpgl-lat-val", style: { color: latColor(this.latBaidu.cls) } }, this.latBaidu.txt === "-" ? this.t("点击测试", "Test") : this.latBaidu.txt)
          ]),
          h("div", { class: "hpgl-lat-tile clickable", attrs: { title: this.t("点击测试 Google 连通性", "Click to test Google latency") }, on: { click: function () { self.testSingleLatency("google"); } } }, [
            h("span", { class: "hpgl-lat-lbl" }, this.t("Google (代理)", "Google")),
            h("span", { class: "hpgl-lat-val", style: { color: latColor(this.latGoogle.cls) } }, this.latGoogle.txt === "-" ? this.t("点击测试", "Test") : this.latGoogle.txt)
          ]),
          h("div", { class: "hpgl-lat-tile clickable", attrs: { title: this.exitIp.tip || this.t("点击刷新代理出口 IP", "Click to refresh Exit IP") }, on: { click: this.refreshExitIp } }, [
            h("span", { class: "hpgl-lat-lbl" }, this.t("代理出口", "Exit IP")),
            h("span", { class: "hpgl-lat-val", style: { color: latColor(this.exitIp.cls) } }, this.exitIp.txt === "-" ? this.t("点击获取", "Check") : this.exitIp.txt)
          ])
        ])
      ]);

      /* Nodes & Subscriptions Sub-tabs */
      var curSubMeta = null;
      this.subTabs.forEach(function (t) { if (self.activeSubTab === "sub_" + t.hash) curSubMeta = t; });

      var subTabsBar = h("div", { class: "hpgl-subtabs" },
        this.subTabs.map(function (t) {
          var key = "sub_" + t.hash;
          return h("div", { class: "hpgl-subtab" + (self.activeSubTab === key ? " active" : ""), on: { click: function () { self.activeSubTab = key; } } }, self.t("订阅 (" + t.title + ")", "Sub (" + t.title + ")"));
        }).concat([
          h("div", { class: "hpgl-subtab" + (this.activeSubTab === "node" ? " active" : ""), on: { click: function () { self.activeSubTab = "node"; } } }, this.t("默认节点", "Default Nodes")),
          h("div", { class: "hpgl-subtab" + (this.activeSubTab === "settings" ? " active" : ""), on: { click: function () { self.activeSubTab = "settings"; } } }, this.t("订阅设置", "Subscription Settings"))
        ])
      );

      var hours = [];
      for (var hr = 0; hr < 24; hr++) hours.push(h("option", { attrs: { value: String(hr) } }, hr + ":00"));

      var subPanel = this.activeSubTab === "settings"
        ? h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("自动更新", "Auto Update")),
            h("div", { class: "hpgl-form-ctl" }, [
              sw(this.subForm.auto_update === "1", function (v) { self.subForm.auto_update = v ? "1" : "0"; }),
              this.subForm.auto_update === "1" ? h("select", { class: "hpgl-select", style: { width: "100px" }, domProps: { value: this.subForm.auto_update_time }, on: { change: function (e) { self.subForm.auto_update_time = e.target.value; } } }, hours) : null,
              h("span", { style: { fontSize: "12px", opacity: 0.72 } }, this.t("同时自动更新节点订阅与 GeoData", "Auto update subscriptions & GeoData"))
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("通过代理更新", "Update via Proxy")),
            h("div", { class: "hpgl-form-ctl" }, [
              sw(this.subForm.update_via_proxy === "1", function (v) { self.subForm.update_via_proxy = v ? "1" : "0"; })
            ])
          ]),
          h("div", { class: "hpgl-form-row top" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("订阅链接", "Subscription URLs")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("textarea", { class: "hpgl-textarea", attrs: { rows: 3, placeholder: "https://example.com/sub#MySub" }, domProps: { value: this.subForm.urlsText }, on: { input: function (e) { self.subForm.urlsText = e.target.value; } } })
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("节点过滤", "Filter Nodes")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("select", { class: "hpgl-select", style: { width: "140px" }, domProps: { value: this.subForm.filter_nodes }, on: { change: function (e) { self.subForm.filter_nodes = e.target.value; } } }, [
                h("option", { attrs: { value: "disabled" } }, this.t("禁用", "Disable")),
                h("option", { attrs: { value: "blacklist" } }, this.t("黑名单", "Blacklist")),
                h("option", { attrs: { value: "whitelist" } }, this.t("白名单", "Whitelist"))
              ]),
              this.subForm.filter_nodes !== "disabled" ? h("input", { class: "hpgl-input", style: { flex: 1 }, attrs: { placeholder: this.t("正则关键词，逗号分隔", "Regex keywords, comma-separated") }, domProps: { value: this.subForm.keywordsText.replace(/\n/g, ",") }, on: { input: function (e) { self.subForm.keywordsText = e.target.value.replace(/,/g, "\n"); } } }) : null
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, "User-Agent"),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { class: "hpgl-input", style: { flex: 1 }, attrs: { placeholder: "Wget/1.21 (HomeProxy, like v2rayN)" }, domProps: { value: this.subForm.user_agent }, on: { input: function (e) { self.subForm.user_agent = e.target.value; } } }),
              h("select", { class: "hpgl-select", style: { width: "150px" }, domProps: { value: this.subForm.packet_encoding }, on: { change: function (e) { self.subForm.packet_encoding = e.target.value; } } }, [
                h("option", { attrs: { value: "xudp" } }, "Xudp (Xray)"),
                h("option", { attrs: { value: "" } }, this.t("无", "none"))
              ])
            ])
          ]),
          h("div", { class: "hpgl-row", style: { marginTop: "6px" } }, [
            h("button", { class: "hpgl-btn primary", on: { click: this.doSaveSub } }, this.t("保存当前设置", "Save Settings")),
            h("button", { class: "hpgl-btn success", on: { click: this.doUpdateSubs } }, this.t("更新订阅节点", "Update Subscriptions")),
            this.subTabs.length ? h("button", { class: "hpgl-btn", on: { click: this.openAllSubQrs } }, this.t("订阅链接二维码", "Subscription QR Codes")) : null,
            h("button", { class: "hpgl-btn danger", on: { click: function () { self.callRpc("remove_sub_nodes").then(function () { self.toast(self.t("已清空订阅节点", "Subscription nodes removed")); self.loadAll(); }); } } }, this.t("清空订阅节点", "Remove Sub Nodes"))
          ])
        ])
        : h("div", [
          h("div", { class: "hpgl-toolbar" }, [
            h("div", { class: "hpgl-row", style: { flex: 1 } }, [
              h("input", { class: "hpgl-input", style: { maxWidth: "260px" }, attrs: { type: "search", placeholder: this.t("按名称或地址筛选节点...", "Filter nodes...") }, domProps: { value: this.nodeSearch }, on: { input: function (e) { self.nodeSearch = e.target.value; } } }),
              h("span", { style: { fontSize: "12px", opacity: 0.75 } }, this.visibleNodes.length + " / " + this.allTabNodes.length)
            ]),
            h("div", { class: "hpgl-row" }, [
              h("button", { class: "hpgl-btn sm" + (this.nodeSortByPing ? " primary" : ""), on: { click: function () { self.nodeSortByPing = !self.nodeSortByPing; } } }, this.nodeSortByPing ? this.t("已按延迟排序", "Sorted by Ping") : this.t("按延迟排序", "Sort by Ping")),
              curSubMeta ? h("button", { class: "hpgl-btn sm", on: { click: function () { self.openQr(curSubMeta.title, curSubMeta.url); } } }, this.t("订阅二维码", "Sub QR")) : null,
              this.activeSubTab === "node" ? h("button", { class: "hpgl-btn sm", on: { click: function () { self.openNodeModal(null); } } }, "+ " + this.t("添加节点", "Add Node")) : null,
              this.activeSubTab === "node" ? h("button", { class: "hpgl-btn sm", on: { click: function () { self.importModal = true; } } }, this.t("导入分享链接", "Import Links")) : null,
              h("button", { class: "hpgl-btn primary sm", attrs: { disabled: !!this.batchProgress }, on: { click: this.doBatchTcping } }, this.batchProgress || this.t("全部测速 (TCPing)", "Test All (TCPing)"))
            ])
          ]),
          h("div", { class: "hpgl-table-wrap" }, [
            h("table", { class: "hpgl-table" }, [
              h("thead", [h("tr", [
                h("th", this.t("名称", "Label")),
                h("th", this.t("状态", "Active")),
                h("th", this.t("类型", "Type")),
                h("th", this.t("地址", "Address")),
                h("th", this.t("端口", "Port")),
                h("th", "TCPing"),
                h("th", this.t("操作", "Actions"))
              ])]),
              h("tbody", this.visibleNodes.length ? this.visibleNodes.map(function (n) {
                var isCur = cfg.main_node === n.id, tp = self.tcpingMap[n.id];
                return h("tr", { class: isCur ? "active-row" : "" }, [
                  h("td", [h("div", { class: "hpgl-node-name", attrs: { title: n.label } }, n.label)]),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    isCur
                      ? h("span", { class: "hpgl-badge ok" }, "● " + self.t("当前", "Current"))
                      : h("button", { class: "hpgl-btn sm primary", on: { click: function () { self.doActivateNode(n.id); } } }, self.t("启用", "Activate"))
                  ]),
                  h("td", [h("span", { class: "hpgl-proto" }, n.type === "shadowsocks" ? "SS" : (n.type === "hysteria2" ? "HY2" : (n.type || "NODE")))]),
                  h("td", [h("div", { class: "hpgl-addr", attrs: { title: n.address } }, n.address)]),
                  h("td", { style: { fontVariantNumeric: "tabular-nums" } }, n.port),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    h("button", { class: "hpgl-btn ghost sm", style: tp && tp.cls ? { color: tp.cls, fontWeight: 600 } : {}, on: { click: function () { self.doNodeTcping(n.id); } } }, tp ? tp.txt : self.t("测试", "Test"))
                  ]),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    h("button", { class: "hpgl-btn ghost sm", on: { click: function () { var link = buildShareLink(n); if (!link) self.toast(self.t("该节点类型暂不支持二维码", "QR not supported")); else self.openQr(n.label, link); } } }, self.t("二维码", "QR")),
                    h("button", { class: "hpgl-btn ghost sm", on: { click: function () { self.openNodeModal(n); } } }, self.t("编辑", "Edit")),
                    self.activeSubTab === "node" ? h("button", { class: "hpgl-btn ghost danger sm", on: { click: function () { self.callRpc("delete_node", { id: n.id }).then(function () { self.loadAll(); }); } } }, self.t("删除", "Del")) : null
                  ])
                ]);
              }) : [h("tr", [h("td", { attrs: { colspan: 7 }, class: "hpgl-empty" }, this.t("暂无节点", "No nodes"))])])
            ])
          ])
        ]);

      var homeView = h("div", [
        h("div", { class: "hpgl-grid2" }, [card1, card2, card3, card4]),
        subTabsBar,
        subPanel
      ]);

      /* Routing & DNS Tab */
      var dnsSubPanel = this.activeDnsTab === "dns"
        ? h("div", [
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("DNS 劫持", "DNS Redirect")),
            h("div", { class: "hpgl-form-ctl" }, [sw(this.dnsForm.dns_redirect === "1", function (v) { self.dnsForm.dns_redirect = v ? "1" : "0"; })])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("直连 DNS (ECS)", "Direct DNS (ECS)")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { class: "hpgl-input", style: { flex: 1 }, attrs: { placeholder: this.t("留空自动使用运营商 WAN DNS", "Empty = Auto ISP WAN DNS") }, domProps: { value: this.dnsForm.direct_dns }, on: { input: function (e) { self.dnsForm.direct_dns = e.target.value; } } }),
              h("select", { class: "hpgl-select", style: { width: "160px" }, domProps: { value: "__" }, on: { change: function (e) { if (e.target.value !== "__") self.dnsForm.direct_dns = e.target.value; e.target.value = "__"; } } }, [
                h("option", { attrs: { value: "__" } }, this.t("快速预设...", "Presets...")),
                h("option", { attrs: { value: "" } }, this.t("自动 WAN DNS", "Auto WAN DNS")),
                h("option", { attrs: { value: "223.5.5.5" } }, "Aliyun 223.5.5.5"),
                h("option", { attrs: { value: "https://223.5.5.5/dns-query" } }, "Aliyun DoH"),
                h("option", { attrs: { value: "119.29.29.29" } }, "DNSPod 119.29.29.29"),
                h("option", { attrs: { value: "https://1.12.12.12/dns-query" } }, "DNSPod DoH")
              ])
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("代理 DNS (无ECS)", "Proxy DNS (No ECS)")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { class: "hpgl-input", style: { flex: 1 }, domProps: { value: this.dnsForm.proxy_dns }, on: { input: function (e) { self.dnsForm.proxy_dns = e.target.value; } } }),
              h("select", { class: "hpgl-select", style: { width: "160px" }, domProps: { value: "" }, on: { change: function (e) { if (e.target.value) self.dnsForm.proxy_dns = e.target.value; e.target.value = ""; } } }, [
                h("option", { attrs: { value: "" } }, this.t("快速预设...", "Presets...")),
                h("option", { attrs: { value: "https://1.1.1.1/dns-query" } }, "Cloudflare DoH"),
                h("option", { attrs: { value: "https://8.8.8.8/dns-query" } }, "Google DoH"),
                h("option", { attrs: { value: "https://9.9.9.9/dns-query" } }, "Quad9 DoH"),
                h("option", { attrs: { value: "https://94.140.14.14/dns-query" } }, "AdGuard DoH")
              ])
            ])
          ]),
          h("div", { class: "hpgl-form-row", style: { marginBottom: 0 } }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("兜底 DNS (ECS)", "Fallback DNS (ECS)")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { class: "hpgl-input", style: { flex: 1 }, attrs: { placeholder: "https://8.8.8.8/dns-query" }, domProps: { value: this.dnsForm.fallback_dns }, on: { input: function (e) { self.dnsForm.fallback_dns = e.target.value; } } }),
              h("select", { class: "hpgl-select", style: { width: "160px" }, domProps: { value: "__" }, on: { change: function (e) { if (e.target.value !== "__") self.dnsForm.fallback_dns = e.target.value; e.target.value = "__"; } } }, [
                h("option", { attrs: { value: "__" } }, this.t("白/黑名单预设...", "Whitelist/Blacklist...")),
                h("option", { attrs: { value: "https://8.8.8.8/dns-query" } }, this.t("Google DoH (白名单)", "Google DoH (Whitelist)")),
                h("option", { attrs: { value: "https://9.9.9.11/dns-query" } }, this.t("Quad9 ECS (白名单)", "Quad9 ECS (Whitelist)")),
                h("option", { attrs: { value: "223.5.5.5" } }, this.t("阿里 DNS (黑名单)", "Aliyun (Blacklist)")),
                h("option", { attrs: { value: "" } }, this.t("WAN DNS (黑名单)", "WAN DNS (Blacklist)"))
              ])
            ])
          ])
        ])
        : (this.activeDnsTab === "fakedns"
          ? h("div", [
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("启用 FakeDNS", "Enable FakeDNS")),
              h("div", { class: "hpgl-form-ctl" }, [
                sw(this.dnsForm.fakedns_enabled === "1", function (v) { self.dnsForm.fakedns_enabled = v ? "1" : "0"; }),
                h("span", { style: { fontSize: "12px", color: "var(--text-weak, #64748b)" } }, this.t("对匹配的境外域名立即返回虚拟 IP 降低 DNS 延迟，自动联动防火墙与嗅探。", "Instantly return virtual IPs for matched proxy domains to reduce DNS latency."))
              ])
            ]),
            this.dnsForm.fakedns_enabled === "1" ? h("div", { class: "hpgl-grid-3c", style: { marginBottom: "12px" } }, [
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, "IPv4 Pool"),
                h("input", { class: "hpgl-input", attrs: { placeholder: "198.18.0.0/15" }, domProps: { value: this.dnsForm.fakedns_pool_v4 }, on: { input: function (e) { self.dnsForm.fakedns_pool_v4 = e.target.value; } } })
              ]),
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, "IPv6 Pool"),
                h("input", { class: "hpgl-input", attrs: { placeholder: "fc00::/18" }, domProps: { value: this.dnsForm.fakedns_pool_v6 }, on: { input: function (e) { self.dnsForm.fakedns_pool_v6 = e.target.value; } } })
              ]),
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("映射池大小 (Pool Size)", "Pool Size")),
                h("input", { class: "hpgl-input", attrs: { placeholder: "65535" }, domProps: { value: this.dnsForm.fakedns_pool_size }, on: { input: function (e) { self.dnsForm.fakedns_pool_size = e.target.value; } } })
              ])
            ]) : null,
            this.dnsForm.fakedns_enabled === "1" ? h("div", { class: "hpgl-grid-geo", style: { marginBottom: 0 } }, [
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, "FakeDNS GeoSite"),
                renderGeoPickerObj(this.dnsForm, "fakednsGeoText", this.t("例如 geolocation-!cn, gfw", "e.g. geolocation-!cn"), GEOSITE_GROUPS, ["geolocation-!cn", "gfw", "google", "youtube", "openai", "github", "telegram", "netflix"])
              ]),
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("FakeDNS 自定义域名（留空则仅用左侧 GeoSite）", "FakeDNS Custom Domains")),
                h("textarea", { class: "hpgl-textarea", style: { flex: 1, minHeight: "88px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 3, placeholder: "example.com\nfull:a.example.com" }, domProps: { value: this.dnsForm.fakednsDomainsText }, on: { input: function (e) { self.dnsForm.fakednsDomainsText = e.target.value; } } })
              ])
            ]) : null
          ])
          : h("div", [
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("域名解析策略", "Domain Strategy")),
              h("div", { class: "hpgl-form-ctl" }, [
                h("select", { class: "hpgl-select", style: { maxWidth: "200px" }, domProps: { value: this.dnsForm.domain_strategy }, on: { change: function (e) { self.dnsForm.domain_strategy = e.target.value; } } }, [
                  h("option", { attrs: { value: "auto" } }, "Auto"),
                  h("option", { attrs: { value: "IPIfNonMatch" } }, "IPIfNonMatch"),
                  h("option", { attrs: { value: "AsIs" } }, "AsIs"),
                  h("option", { attrs: { value: "IPOnDemand" } }, "IPOnDemand")
                ]),
                h("input", { class: "hpgl-input", style: { maxWidth: "160px" }, attrs: { placeholder: "GOMEMLIMIT (如 48MiB)" }, domProps: { value: this.dnsForm.gomemlimit }, on: { input: function (e) { self.dnsForm.gomemlimit = e.target.value; } } }),
                h("input", { class: "hpgl-input", style: { maxWidth: "160px" }, attrs: { placeholder: "ECS: auto / off / CIDR" }, domProps: { value: this.dnsForm.client_subnet }, on: { input: function (e) { self.dnsForm.client_subnet = e.target.value; } } })
              ])
            ]),
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("高级开关", "Advanced Options")),
              h("div", { class: "hpgl-form-ctl", style: { gap: "16px" } }, [
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(this.dnsForm.sniff_enabled === "1", function (v) { self.dnsForm.sniff_enabled = v ? "1" : "0"; }),
                  h("span", this.t("流量嗅探", "Sniffing"))
                ]),
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(this.dnsForm.sniff_route_only === "1", function (v) { self.dnsForm.sniff_route_only = v ? "1" : "0"; }),
                  h("span", this.t("仅用于分流", "Route Only"))
                ]),
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(this.dnsForm.proxy_dns_ipv4_only === "1", function (v) { self.dnsForm.proxy_dns_ipv4_only = v ? "1" : "0"; }),
                  h("span", this.t("代理 DNS 仅 IPv4", "Proxy DNS IPv4 Only"))
                ]),
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(this.dnsForm.auto_flush_ct === "1", function (v) { self.dnsForm.auto_flush_ct = v ? "1" : "0"; }),
                  h("span", this.t("重载自动清空 CT", "Auto Flush CT"))
                ])
              ])
            ]),
            h("div", { class: "hpgl-form-row top", style: { marginBottom: 0 } }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("静态 Hosts", "Static Hosts")),
              h("div", { class: "hpgl-form-ctl", style: { flexDirection: "column", alignItems: "stretch" } }, [
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(this.dnsForm.static_hosts_enabled === "1", function (v) { self.dnsForm.static_hosts_enabled = v ? "1" : "0"; }),
                  h("span", this.t("启用静态 Hosts", "Enable Static Hosts"))
                ]),
                this.dnsForm.static_hosts_enabled === "1" ? h("textarea", { class: "hpgl-textarea", attrs: { rows: 3, placeholder: "nas.home 192.168.8.10" }, domProps: { value: this.dnsForm.staticHostsText }, on: { input: function (e) { self.dnsForm.staticHostsText = e.target.value; } } }) : null
              ])
            ])
          ]));

      var routingView = h("div", [
        isGlobal ? h("div", { class: "hpgl-alert" }, this.t("当前为全局模式：所有非局域网流量均使用内置全局配置，请在首页切换为代理模式以编辑分流规则。", "Global Mode is active: switch to Proxy Mode on Home to edit routing rules.")) : null,
        h("div", { class: "hpgl-card", style: { marginBottom: "14px" } }, [
          h("div", { class: "hpgl-card-head" }, [
            h("div", { class: "hpgl-row" }, [
              h("div", { class: "hpgl-subtab" + (this.activeDnsTab === "dns" ? " active" : ""), on: { click: function () { self.activeDnsTab = "dns"; } } }, this.t("DNS 设置", "DNS Settings")),
              h("div", { class: "hpgl-subtab" + (this.activeDnsTab === "fakedns" ? " active" : ""), on: { click: function () { self.activeDnsTab = "fakedns"; } } }, "FakeDNS"),
              h("div", { class: "hpgl-subtab" + (this.activeDnsTab === "adv" ? " active" : ""), on: { click: function () { self.activeDnsTab = "adv"; } } }, this.t("高级设置", "Advanced"))
            ]),
            h("button", { class: "hpgl-btn primary sm", attrs: { disabled: isGlobal }, on: { click: this.doSaveDnsAdv } }, this.t("保存并应用", "Save & Apply"))
          ]),
          dnsSubPanel
        ]),
        (function () {
          var allRules = st.rules || [];
          var rq = (self.ruleSearch || "").trim().toLowerCase(), reng = self.ruleEngineFilter;
          var enabledCnt = allRules.filter(function (x) { return x.enabled === "1"; }).length;
          var filteredRules = allRules.filter(function (r) {
            if (reng !== "all" && r.engine !== reng) return false;
            if (rq) {
              var hay = (self.ruleLbl(r.label) + " " + r.label + " " + r.geosite.join(" ") + " " + r.domains.join(" ") + " " + r.geoip.join(" ") + " " + r.ip_cidr.join(" ") + " " + r.port.join(" ")).toLowerCase();
              if (hay.indexOf(rq) < 0) return false;
            }
            return true;
          });
          return h("div", { class: "hpgl-card", style: { marginBottom: "14px" } }, [
            h("div", { class: "hpgl-card-head" }, [
              h("div", { class: "hpgl-row", style: { gap: "8px" } }, [
                h("span", self.t("分流规则", "Routing Rules")),
                h("span", { class: "hpgl-badge muted" }, self.t("已启用 " + enabledCnt + " / 共 " + allRules.length + " 条", enabledCnt + " / " + allRules.length + " active"))
              ]),
              h("button", {
                class: "hpgl-btn primary sm",
                attrs: { disabled: isGlobal },
                on: { click: function () { self.ruleModal = { id: "", label: "", enabled: "1", engine: "xray", outbound: "proxy-out", dns_server: "auto", dns_fallback: "0", expGeoText: "", domainsText: "", geositeText: "", geoipText: "", cidrText: "", portText: "", network: "", protoText: "" }; } }
              }, "+ " + self.t("新增分流规则", "Add Rule"))
            ]),
            h("div", { class: "hpgl-row", style: { justifyContent: "space-between" } }, [
              h("input", {
                class: "hpgl-input",
                style: { flex: 1, maxWidth: "300px" },
                attrs: { type: "search", placeholder: self.t("搜索规则名称 / GeoSite / 域名 / IP...", "Filter rules by name, domain, GeoSite...") },
                domProps: { value: self.ruleSearch },
                on: { input: function (e) { self.ruleSearch = e.target.value; } }
              }),
              h("div", { class: "hpgl-row", style: { gap: "5px" } }, [
                ["all", self.t("全部", "All")],
                ["nft", "NFT"],
                ["xray", "Xray"]
              ].map(function (it) {
                return h("span", {
                  class: "hpgl-pick-pill" + (self.ruleEngineFilter === it[0] ? " on" : ""),
                  on: { click: function () { self.ruleEngineFilter = it[0]; } }
                }, it[1]);
              }))
            ]),
            h("div", { class: "hpgl-table-wrap full" }, [
              h("table", { class: "hpgl-table" }, [
                h("thead", [h("tr", [
                  h("th", self.t("名称", "Label")),
                  h("th", self.t("启用", "On")),
                  h("th", self.t("引擎", "Engine")),
                  h("th", self.t("匹配条件", "Match")),
                  h("th", self.t("策略 / 出站", "Outbound")),
                  h("th", self.t("操作", "Actions"))
                ])]),
                h("tbody", filteredRules.length ? filteredRules.map(function (r) {
                  var isPreset = /^rule_(nft|xray)_/.test(r.id);
                  var allConds = [].concat(r.geosite.map(function (x) { return "geosite:" + x; }), r.domains, r.geoip.map(function (x) { return "geoip:" + x; }), r.ip_cidr, r.port.map(function (x) { return "port:" + x; }), r.protocol.map(function (x) { return "proto:" + x; }));
                  var sum = allConds.slice(0, 4).join(", ") + (allConds.length > 4 ? (" (+" + (allConds.length - 4) + ")") : "");
                  var isRej = r.action === "reject" || r.outbound === "block-out";
                  var outTxt = isRej ? self.t("拦截", "Reject") : (r.outbound === "direct-out" ? self.t("直连", "Direct") : (r.outbound === "proxy-out" ? self.t("主代理", "Main Proxy") : (r.outbound === "auto" ? self.t("自动", "Auto") : (self.nodeMap[r.outbound] || r.outbound))));
                  var outCls = isRej ? "err" : (r.outbound === "direct-out" ? "ok" : (r.outbound === "proxy-out" ? "info" : (r.outbound === "auto" ? "muted" : "purple")));
                  return h("tr", { class: r.enabled !== "1" ? "disabled-row" : "" }, [
                    h("td", { style: { fontWeight: 500 } }, self.ruleLbl(r.label)),
                    h("td", [sw(r.enabled === "1", function (v) { self.callRpc("toggle_rule", { id: r.id, enabled: v ? "1" : "0" }).then(function () { self.loadAll(); }); }, isGlobal)]),
                    h("td", [h("span", { class: "hpgl-proto" }, r.engine === "nft" ? "NFT" : "XRAY")]),
                    h("td", [h("div", { class: "hpgl-addr", style: { maxWidth: "280px" }, attrs: { title: allConds.join(", ") || "-" } }, sum || "-")]),
                    h("td", [h("span", { class: "hpgl-badge " + outCls }, outTxt)]),
                    h("td", { style: { whiteSpace: "nowrap" } }, [
                      h("button", {
                        class: "hpgl-btn ghost sm", attrs: { disabled: isGlobal },
                        on: {
                          click: function () {
                            self.ruleModal = {
                              id: r.id, label: r.label, enabled: r.enabled, engine: r.engine,
                              outbound: r.action === "reject" ? "block-out" : r.outbound,
                              dns_server: r.dns_server || "auto", dns_fallback: r.dns_fallback || "0",
                              expGeoText: (r.dns_expected_geoip || []).join(","),
                              domainsText: r.domains.join("\n"), geositeText: r.geosite.join(","),
                              geoipText: r.geoip.join(","), cidrText: r.ip_cidr.join("\n"),
                              portText: r.port.join(","), network: r.network || "", protoText: (r.protocol || []).join(",")
                            };
                          }
                        }
                      }, self.t("编辑", "Edit")),
                      !isPreset ? h("button", { class: "hpgl-btn ghost danger sm", attrs: { disabled: isGlobal }, on: { click: function () { self.callRpc("delete_rule", { id: r.id }).then(function () { self.loadAll(); }); } } }, self.t("删除", "Del")) : null
                    ])
                  ]);
                }) : [h("tr", [h("td", { attrs: { colspan: 6 }, class: "hpgl-empty" }, self.t("没有匹配的分流规则", "No matching routing rules"))])])
              ])
            ])
          ]);
        })(),
        !isGlobal ? h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-row" }, [
            h("strong", this.t("分流与 IP 查询：", "Routing & IP Lookup:")),
            h("input", {
              class: "hpgl-input", style: { flex: 1, minWidth: "180px", maxWidth: "320px" },
              attrs: { placeholder: "https://www.google.com/ or 114.114.114.114" },
              domProps: { value: this.lookupInput },
              on: { input: function (e) { self.lookupInput = e.target.value; }, keydown: function (e) { if (e.key === "Enter") self.doLookup("match"); } }
            }),
            h("button", { class: "hpgl-btn primary sm", on: { click: function () { self.doLookup("match"); } } }, this.t("匹配规则", "Match Rules")),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.doLookup("direct_dns"); } } }, this.t("直连 DNS 查询 IP", "Direct DNS Lookup")),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.doLookup("proxy_dns"); } } }, this.t("代理 DNS 查询 IP", "Proxy DNS Lookup"))
          ]),
          this.lookupLines.length ? h("div", { style: { fontSize: "12.5px", lineHeight: 1.65 } }, this.lookupLines.map(function (l) { return h("div", l); })) : null
        ]) : null
      ]);

      /* Access Control Tab */
      var accessView = h("div", [
        h("div", { class: "hpgl-card", style: { marginBottom: "14px" } }, [
          h("div", { class: "hpgl-card-head" }, [
            h("span", this.t("接口与默认策略", "Interfaces & Default Policy")),
            h("button", { class: "hpgl-btn primary sm", on: { click: this.doSaveControl } }, this.t("保存", "Save"))
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("默认局域网策略", "Default LAN Policy")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("select", { class: "hpgl-select", style: { maxWidth: "320px" }, domProps: { value: this.ctrlForm.lan_proxy_mode }, on: { change: function (e) { self.ctrlForm.lan_proxy_mode = e.target.value; } } }, [
                h("option", { attrs: { value: "disabled" } }, this.t("代理所有设备（下方作为例外）", "Proxy all devices (apply exceptions below)")),
                h("option", { attrs: { value: "listed_only" } }, this.t("仅代理下方列表中的设备", "Proxy only listed devices")),
                h("option", { attrs: { value: "except_listed" } }, this.t("代理除下方列表外的所有设备", "Proxy all except listed"))
              ])
            ])
          ]),
          h("div", { class: "hpgl-form-row", style: { marginBottom: 0 } }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("绑定出口接口", "Bind WAN Interface")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("select", { class: "hpgl-select", style: { maxWidth: "240px" }, domProps: { value: this.ctrlForm.bind_interface }, on: { change: function (e) { self.ctrlForm.bind_interface = e.target.value; } } },
                [h("option", { attrs: { value: "" } }, this.t("自动（留空）", "Auto (empty)"))].concat((st.net_devices || []).map(function (d) { return h("option", { attrs: { value: d } }, d); })))
            ])
          ])
        ]),
        h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-card-head" }, [
            h("span", this.t("局域网设备控制", "LAN Device Control")),
            h("button", {
              class: "hpgl-btn primary sm",
              on: { click: function () { self.lanModal = { id: "", label: "", enabled: "1", target: "", mode: "bypass", outbound: "", outbound_global: "0" }; } }
            }, "+ " + this.t("添加设备规则", "Add Device"))
          ]),
          h("div", { class: "hpgl-table-wrap full" }, [
            h("table", { class: "hpgl-table" }, [
              h("thead", [h("tr", [
                h("th", this.t("设备名称", "Device")),
                h("th", this.t("启用", "On")),
                h("th", "MAC / IP"),
                h("th", this.t("策略", "Policy")),
                h("th", this.t("静态租约", "DHCP")),
                h("th", this.t("操作", "Actions"))
              ])]),
              h("tbody", (st.lan_hosts && st.lan_hosts.length) ? st.lan_hosts.map(function (lh) {
                var pMap = {
                  bypass: [self.t("直连绕过", "Direct Bypass"), "ok"],
                  global: [self.t("全局代理", "Global Proxy"), "info"],
                  proxy: [self.t("默认分流", "Default Routing"), "muted"],
                  reject: [self.t("阻断联网", "Reject"), "err"],
                  outbound: [self.t(lh.outbound_global === "1" ? "专属全局" : "专属节点", lh.outbound_global === "1" ? "Node (Global)" : "Dedicated Node"), "purple"]
                };
                var pi = pMap[lh.mode] || [lh.mode, "muted"];
                return h("tr", { class: lh.enabled !== "1" ? "disabled-row" : "" }, [
                  h("td", { style: { fontWeight: 500 } }, lh.label || self.t("未命名设备", "Unnamed")),
                  h("td", [sw(lh.enabled === "1", function (v) { self.callRpc("toggle_lan_host", { id: lh.id, enabled: v ? "1" : "0" }).then(function () { self.loadAll(); }); })]),
                  h("td", { style: { fontFamily: "Consolas, Monaco, monospace", fontSize: "12px" } }, lh.target),
                  h("td", [
                    h("div", { class: "hpgl-row", style: { gap: "6px" } }, [
                      h("span", { class: "hpgl-badge " + pi[1] }, pi[0]),
                      lh.mode === "outbound" && lh.outbound ? h("span", { style: { fontSize: "12.5px", color: "var(--text-regular, inherit)" } }, self.nodeMap[lh.outbound] || lh.outbound) : null
                    ])
                  ]),
                  h("td", [h("button", { class: "hpgl-btn ghost sm", on: { click: function () { self.doBindDhcp(lh); } } }, self.t("绑定 DHCP", "Bind DHCP"))]),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    h("button", { class: "hpgl-btn ghost sm", on: { click: function () { self.lanModal = Object.assign({}, lh); } } }, self.t("编辑", "Edit")),
                    h("button", { class: "hpgl-btn ghost danger sm", on: { click: function () { self.callRpc("delete_lan_host", { id: lh.id }).then(function () { self.loadAll(); }); } } }, self.t("删除", "Del"))
                  ])
                ]);
              }) : [h("tr", [h("td", { attrs: { colspan: 6 }, class: "hpgl-empty" }, this.t("暂无局域网设备规则，点击右上角「+ 添加设备规则」创建", "No LAN device rules yet"))])])
            ])
          ])
        ])
      ]);

      /* Logs Tab */
      var rawLogLines = this.logText ? this.logText.split(/\r?\n/).filter(function (l) { return l.length > 0; }) : [];
      var qLog = (this.logQuery || "").trim().toLowerCase(), qf = this.logQuickFilter;
      var filteredLogLines = rawLogLines.filter(function (line) {
        var low = line.toLowerCase();
        if (qf === "err" && low.indexOf("error") < 0 && low.indexOf("fail") < 0) return false;
        if (qf === "warn" && low.indexOf("warn") < 0) return false;
        if (qf === "dns" && low.indexOf("dns") < 0) return false;
        if (qf === "route" && low.indexOf("route") < 0 && low.indexOf("outbound") < 0 && low.indexOf("proxy") < 0 && low.indexOf("direct") < 0) return false;
        if (qLog && low.indexOf(qLog) < 0) return false;
        return true;
      });
      var renderLogLine = function (line) {
        var low = line.toLowerCase();
        var cls = "hpgl-log-line" + (low.indexOf("[error]") >= 0 || low.indexOf("error]") >= 0 ? " err" : (low.indexOf("[warning]") >= 0 || low.indexOf("warn") >= 0 ? " warn" : (low.indexOf("[info]") >= 0 ? " info" : "")));
        if (!qLog) return h("div", { class: cls }, line);
        var parts = [], idx = 0, pos;
        while ((pos = low.indexOf(qLog, idx)) >= 0) {
          if (pos > idx) parts.push(line.slice(idx, pos));
          parts.push(h("mark", { class: "hpgl-log-hl" }, line.slice(pos, pos + qLog.length)));
          idx = pos + qLog.length;
        }
        if (idx < line.length) parts.push(line.slice(idx));
        return h("div", { class: cls }, parts);
      };
      var logsView = h("div", [
        h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-card-head" }, [
            h("div", { class: "hpgl-row" }, [
              h("select", { class: "hpgl-select", style: { width: "160px" }, domProps: { value: this.logSource }, on: { change: function (e) { self.logSource = e.target.value; self.loadLogs(); } } }, [
                h("option", { attrs: { value: "xray-c" } }, this.t("Xray 客户端日志", "Xray Client Log")),
                h("option", { attrs: { value: "homeproxy" } }, this.t("HomeProxy 日志", "HomeProxy Log"))
              ]),
              h("select", { class: "hpgl-select", style: { width: "96px" }, domProps: { value: this.logLevel }, on: { change: function (e) { self.logLevel = e.target.value; self.callRpc("save_basic", { log_level: self.logLevel }).then(function () { self.toast(self.t("日志级别已更新", "Log level updated")); }); } } }, [
                h("option", { attrs: { value: "debug" } }, "Debug"),
                h("option", { attrs: { value: "info" } }, "Info"),
                h("option", { attrs: { value: "warn" } }, "Warn"),
                h("option", { attrs: { value: "error" } }, "Error")
              ]),
              h("button", { class: "hpgl-btn sm", on: { click: this.loadLogs } }, this.t("刷新", "Refresh")),
              h("button", { class: "hpgl-btn sm", on: { click: this.scrollLogsBottom } }, this.t("滚到底部", "Bottom")),
              h("button", { class: "hpgl-btn sm", on: { click: function () { self.copyText(filteredLogLines.join("\n")); } } }, this.t("复制日志", "Copy")),
              h("button", { class: "hpgl-btn danger sm", on: { click: function () { self.callRpc("clean_log", { type: self.logSource }).then(function () { self.loadLogs(); }); } } }, this.t("清空日志", "Clean Log"))
            ]),
            h("div", { class: "hpgl-row", style: { gap: "6px", fontWeight: 500, fontSize: "12.5px" } }, [
              h("span", this.t("自动滚底", "Auto-scroll")),
              sw(this.logAutoScroll, function (v) { self.logAutoScroll = v; if (v) self.scrollLogsBottom(); })
            ])
          ]),
          h("div", { class: "hpgl-row", style: { justifyContent: "space-between" } }, [
            h("div", { class: "hpgl-row", style: { flex: 1, minWidth: "240px" } }, [
              h("input", {
                class: "hpgl-input",
                style: { flex: 1, maxWidth: "340px" },
                attrs: { type: "search", placeholder: this.t("匹配追踪关键词（域名 / IP / 错误信息）...", "Filter & highlight (domain / IP / keyword)...") },
                domProps: { value: this.logQuery },
                on: { input: function (e) { self.logQuery = e.target.value; if (self.logAutoScroll) self.scrollLogsBottom(); } }
              }),
              h("div", { class: "hpgl-row", style: { gap: "4px" } }, [
                ["all", this.t("全部", "All")],
                ["err", "Error"],
                ["warn", "Warn"],
                ["dns", "DNS"],
                ["route", this.t("分流", "Route")]
              ].map(function (it) {
                var on = self.logQuickFilter === it[0];
                return h("span", {
                  class: "hpgl-pick-pill" + (on ? " on" : ""),
                  on: { click: function () { self.logQuickFilter = it[0]; if (self.logAutoScroll) self.scrollLogsBottom(); } }
                }, it[1]);
              }))
            ]),
            h("span", { class: "hpgl-badge muted" }, this.t("匹配 ", "Matched ") + filteredLogLines.length + " / " + rawLogLines.length + this.t(" 行", " lines"))
          ]),
          h("div", { class: "hpgl-pre", ref: "logPre" },
            filteredLogLines.length
              ? filteredLogLines.map(renderLogLine)
              : [h("div", { style: { opacity: 0.65 } }, rawLogLines.length ? this.t("没有匹配该条件的日志行。", "No matching log lines.") : this.t("日志为空。", "Log is empty."))]
          )
        ])
      ]);

      /* Modals */
      var presetModalEl = this.presetModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget && !self.presetModal.busy) self.presetModal = null; } } }, [
        h("div", { class: "hpgl-modal", style: { width: "480px" } }, [
          h("div", { class: "hpgl-modal-head" }, [
            h("span", this.t("加载地区预设：", "Load Preset: ") + this.presetModal.title),
            h("button", { class: "hpgl-btn sm", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.presetModal = null; } } }, "×")
          ]),
          h("div", { class: "hpgl-modal-body" }, [
            h("p", { style: { marginTop: 0 } }, this.t("将自动填充该地区的分流规则与三层 DNS 配置，你的节点、订阅和局域网访问控制设置均会保留。", "Populates Routing Rules & 3-tier DNS for this region while preserving your Nodes, Subscriptions, and Access Control.")),
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("主代理节点", "Primary Node")),
              h("div", { class: "hpgl-form-ctl" }, [
                h("select", { class: "hpgl-select", domProps: { value: this.presetModal.node }, on: { change: function (e) { self.presetModal.node = e.target.value; } } },
                  [h("option", { attrs: { value: "-" } }, this.t("保持当前节点", "Keep current node"))].concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })))
              ])
            ])
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.presetModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "hpgl-btn", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.doApplyPreset(false); } } }, this.t("仅加载参数", "Load Only")),
            h("button", { class: "hpgl-btn primary", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.doApplyPreset(true); } } }, this.t("加载并立即应用", "Load & Apply"))
          ])
        ])
      ]) : null;

      var qrModalEl = this.qrModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.qrModal = null; } } }, [
        h("div", { class: "hpgl-modal", style: { width: "480px" } }, [
          h("div", { class: "hpgl-modal-head" }, [h("span", this.t("二维码 · ", "QR · ") + this.qrModal.title), h("button", { class: "hpgl-btn sm", on: { click: function () { self.qrModal = null; } } }, "×")]),
          h("div", { class: "hpgl-modal-body", style: { textAlign: "center" } }, [
            this.qrModal.svg ? h("div", { style: { display: "inline-block", padding: "8px", background: "#fff", borderRadius: "8px", marginBottom: "10px" }, domProps: { innerHTML: this.qrModal.svg } }) : null,
            h("textarea", { class: "hpgl-textarea", attrs: { rows: 3, readonly: true }, domProps: { value: this.qrModal.link } })
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn primary", on: { click: function () { self.copyText(self.qrModal.link); } } }, this.t("复制链接", "Copy Link")),
            h("button", { class: "hpgl-btn", on: { click: function () { self.qrModal = null; } } }, this.t("关闭", "Close"))
          ])
        ])
      ]) : null;

      var subQrModalEl = this.subQrModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.subQrModal = null; } } }, [
        h("div", { class: "hpgl-modal" }, [
          h("div", { class: "hpgl-modal-head" }, [h("span", this.t("订阅链接二维码", "Subscription QR Codes")), h("button", { class: "hpgl-btn sm", on: { click: function () { self.subQrModal = null; } } }, "×")]),
          h("div", { class: "hpgl-modal-body" }, [
            h("div", { class: "hpgl-qr-grid" }, this.subQrModal.map(function (it) {
              return h("div", { class: "hpgl-qr-card" }, [
                h("strong", { style: { fontSize: "12.5px", textAlign: "center", wordBreak: "break-all" } }, it.title),
                it.svg ? h("div", { style: { padding: "6px", background: "#fff", borderRadius: "6px" }, domProps: { innerHTML: it.svg } }) : null,
                h("button", { class: "hpgl-btn primary sm", on: { click: function () { self.copyText(it.url); } } }, self.t("复制链接", "Copy Link"))
              ]);
            }))
          ]),
          h("div", { class: "hpgl-modal-foot" }, [h("button", { class: "hpgl-btn", on: { click: function () { self.subQrModal = null; } } }, this.t("关闭", "Close"))])
        ])
      ]) : null;

      var importModalEl = this.importModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.importModal = false; } } }, [
        h("div", { class: "hpgl-modal" }, [
          h("div", { class: "hpgl-modal-head" }, [
            h("span", this.t("导入分享链接", "Import Share Links")),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.importModal = false; } } }, "×")
          ]),
          h("div", { class: "hpgl-modal-body" }, [
            h("p", { style: { marginTop: 0, fontSize: "12.5px", opacity: 0.8 } }, this.t("每行一条，支持 vless://、vmess://、trojan://、ss://、hysteria2://、socks5://、http(s)://", "One per line: vless://, vmess://, trojan://, ss://, hysteria2://, socks5://, http(s)://")),
            h("textarea", { class: "hpgl-textarea", attrs: { rows: 7, placeholder: "vless://..." }, domProps: { value: this.importText }, on: { input: function (e) { self.importText = e.target.value; } } })
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn", on: { click: function () { self.importModal = false; } } }, this.t("取消", "Cancel")),
            h("button", { class: "hpgl-btn primary", on: { click: this.doImportLinks } }, this.t("导入", "Import"))
          ])
        ])
      ]) : null;

      var nm = this.nodeModal;
      var nodeModalEl = nm ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.nodeModal = null; } } }, [
        h("div", { class: "hpgl-modal", style: { width: "740px" } }, [
          h("div", { class: "hpgl-modal-head" }, [
            h("div", { class: "hpgl-row", style: { gap: "10px" } }, [
              h("span", nm.id ? this.t("编辑节点", "Edit Node") : this.t("添加节点", "Add Node")),
              h("span", { class: "hpgl-proto" }, (nm.type || "node").toUpperCase())
            ]),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.nodeModal = null; } } }, "×")
          ]),
          h("div", { class: "hpgl-modal-body" }, [
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [h("span", this.t("基础连接", "Connection"))]),
              h("div", { class: "hpgl-grid-2c", style: { marginBottom: "10px" } }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("节点名称", "Label")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: this.t("自定义备注名称", "Node label") }, domProps: { value: nm.label }, on: { input: function (e) { nm.label = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("协议类型", "Protocol")),
                  h("select", { class: "hpgl-select", domProps: { value: nm.type }, on: { change: function (e) { nm.type = e.target.value; if (nm.type === "socks" || nm.type === "shadowsocks" || nm.type === "wireguard") nm.tls = "0"; } } }, [
                    "vless", "vmess", "trojan", "shadowsocks", "hysteria2", "wireguard", "socks", "http"
                  ].map(function (p) { return h("option", { attrs: { value: p } }, p.toUpperCase()); }))
                ])
              ]),
              h("div", { class: "hpgl-grid-geo", style: { marginBottom: 0 } }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("服务器地址", "Server Address")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "example.com / IP" }, domProps: { value: nm.address }, on: { input: function (e) { nm.address = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("端口", "Port")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "443" }, domProps: { value: nm.port }, on: { input: function (e) { nm.port = e.target.value; } } })
                ])
              ])
            ]),
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [h("span", this.t("认证与协议参数", "Authentication & Protocol"))]),
              (nm.type === "vless" || nm.type === "vmess") ? h("div", { class: "hpgl-field" }, [
                h("span", { class: "hpgl-field-lbl" }, "UUID"),
                h("div", { class: "hpgl-row", style: { flexWrap: "nowrap" } }, [
                  h("input", { class: "hpgl-input", style: { flex: 1 }, domProps: { value: nm.uuid }, on: { input: function (e) { nm.uuid = e.target.value; } } }),
                  h("button", { class: "hpgl-btn sm", on: { click: function () { self.callRpc("xray_generator", { type: "uuid" }).then(function (r) { if (r && r.result && r.result.uuid) nm.uuid = r.result.uuid; }); } } }, this.t("随机生成", "Gen"))
                ])
              ]) : null,
              nm.type === "vless" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, "VLESS Flow"),
                h("select", { class: "hpgl-select", domProps: { value: nm.vless_flow }, on: { change: function (e) { nm.vless_flow = e.target.value; } } }, [
                  h("option", { attrs: { value: "" } }, this.t("无", "None")),
                  h("option", { attrs: { value: "xtls-rprx-vision" } }, "xtls-rprx-vision"),
                  h("option", { attrs: { value: "xtls-rprx-vision-udp443" } }, "xtls-rprx-vision-udp443")
                ])
              ]) : null,
              nm.type === "vmess" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("VMess 加密方式", "VMess Security")),
                h("select", { class: "hpgl-select", domProps: { value: nm.vmess_encrypt }, on: { change: function (e) { nm.vmess_encrypt = e.target.value; } } }, ["auto", "aes-128-gcm", "chacha20-poly1305", "none", "zero"].map(function (m) { return h("option", { attrs: { value: m } }, m); }))
              ]) : null,
              (nm.type === "trojan" || nm.type === "shadowsocks" || nm.type === "hysteria2" || nm.type === "http" || nm.type === "socks") ? h("div", { class: "hpgl-grid-2c", style: { marginBottom: nm.type === "hysteria2" ? "10px" : 0 } }, [
                (nm.type === "http" || nm.type === "socks") ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("用户名 (可选)", "Username")),
                  h("input", { class: "hpgl-input", domProps: { value: nm.username }, on: { input: function (e) { nm.username = e.target.value; } } })
                ]) : null,
                nm.type === "shadowsocks" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("加密方式", "Cipher")),
                  h("select", { class: "hpgl-select", domProps: { value: nm.shadowsocks_encrypt_method }, on: { change: function (e) { nm.shadowsocks_encrypt_method = e.target.value; } } }, [
                    "aes-128-gcm", "aes-256-gcm", "chacha20-ietf-poly1305", "2022-blake3-aes-128-gcm", "2022-blake3-aes-256-gcm", "2022-blake3-chacha20-poly1305"
                  ].map(function (m) { return h("option", { attrs: { value: m } }, m); }))
                ]) : null,
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("密码", "Password")),
                  h("input", { class: "hpgl-input", attrs: { type: "password", placeholder: this.t("节点密码", "Password") }, domProps: { value: nm.password }, on: { input: function (e) { nm.password = e.target.value; } } })
                ])
              ]) : null,
              nm.type === "hysteria2" ? h("div", { class: "hpgl-grid-3c", style: { marginBottom: 0 } }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("混淆类型", "Obfs Type")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "salamander" }, domProps: { value: nm.hysteria_obfs_type }, on: { input: function (e) { nm.hysteria_obfs_type = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("混淆密码", "Obfs Password")),
                  h("input", { class: "hpgl-input", domProps: { value: nm.hysteria_obfs_password }, on: { input: function (e) { nm.hysteria_obfs_password = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("跳跃端口", "Hopping Ports")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "20000-30000" }, domProps: { value: nm.hysteria_hopping_text }, on: { input: function (e) { nm.hysteria_hopping_text = e.target.value; } } })
                ])
              ]) : null,
              nm.type === "wireguard" ? h("div", [
                h("div", { class: "hpgl-grid-geo" }, [
                  h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "hpgl-field-lbl" }, "Local Address"),
                    h("input", { class: "hpgl-input", attrs: { placeholder: "10.0.0.2/32,fd00::2/128" }, domProps: { value: nm.wireguard_local_text }, on: { input: function (e) { nm.wireguard_local_text = e.target.value; } } })
                  ]),
                  h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "hpgl-field-lbl" }, "MTU"),
                    h("input", { class: "hpgl-input", attrs: { placeholder: "1420" }, domProps: { value: nm.wireguard_mtu }, on: { input: function (e) { nm.wireguard_mtu = e.target.value; } } })
                  ])
                ]),
                h("div", { class: "hpgl-grid-2c", style: { marginBottom: 0 } }, [
                  h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "hpgl-field-lbl" }, "Private Key"),
                    h("input", { class: "hpgl-input", domProps: { value: nm.wireguard_private_key }, on: { input: function (e) { nm.wireguard_private_key = e.target.value; } } })
                  ]),
                  h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "hpgl-field-lbl" }, "Peer Public Key"),
                    h("input", { class: "hpgl-input", domProps: { value: nm.wireguard_peer_public_key }, on: { input: function (e) { nm.wireguard_peer_public_key = e.target.value; } } })
                  ])
                ])
              ]) : null
            ]),
            nm.type !== "wireguard" ? h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [
                h("span", this.t("传输层与安全 (TLS / Reality)", "Transport & Security")),
                h("div", { class: "hpgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, "TLS"),
                  sw(nm.tls === "1", function (v) { nm.tls = v ? "1" : "0"; })
                ])
              ]),
              (nm.type === "vless" || nm.type === "vmess" || nm.type === "trojan") ? h("div", { class: "hpgl-grid-3c", style: { marginBottom: nm.tls === "1" ? "10px" : 0 } }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("传输层协议", "Transport")),
                  h("select", { class: "hpgl-select", domProps: { value: nm.transport }, on: { change: function (e) { nm.transport = e.target.value; } } }, [
                    h("option", { attrs: { value: "" } }, "TCP"),
                    h("option", { attrs: { value: "ws" } }, "WebSocket"),
                    h("option", { attrs: { value: "grpc" } }, "gRPC"),
                    h("option", { attrs: { value: "httpupgrade" } }, "HTTPUpgrade"),
                    h("option", { attrs: { value: "xhttp" } }, "XHTTP")
                  ])
                ]),
                nm.transport === "ws" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "WS Host"), h("input", { class: "hpgl-input", domProps: { value: nm.ws_host }, on: { input: function (e) { nm.ws_host = e.target.value; } } })]) : null,
                nm.transport === "ws" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "WS Path"), h("input", { class: "hpgl-input", attrs: { placeholder: "/ws" }, domProps: { value: nm.ws_path }, on: { input: function (e) { nm.ws_path = e.target.value; } } })]) : null,
                nm.transport === "grpc" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "Service Name"), h("input", { class: "hpgl-input", domProps: { value: nm.grpc_servicename }, on: { input: function (e) { nm.grpc_servicename = e.target.value; } } })]) : null,
                nm.transport === "httpupgrade" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "Host"), h("input", { class: "hpgl-input", domProps: { value: nm.httpupgrade_host }, on: { input: function (e) { nm.httpupgrade_host = e.target.value; } } })]) : null,
                nm.transport === "httpupgrade" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "Path"), h("input", { class: "hpgl-input", domProps: { value: nm.http_path }, on: { input: function (e) { nm.http_path = e.target.value; } } })]) : null,
                nm.transport === "xhttp" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "XHTTP Host"), h("input", { class: "hpgl-input", domProps: { value: nm.xhttp_host }, on: { input: function (e) { nm.xhttp_host = e.target.value; } } })]) : null,
                nm.transport === "xhttp" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "XHTTP Path"), h("input", { class: "hpgl-input", domProps: { value: nm.xhttp_path }, on: { input: function (e) { nm.xhttp_path = e.target.value; } } })]) : null
              ]) : null,
              nm.tls === "1" ? h("div", { class: "hpgl-grid-2c", style: { marginBottom: (nm.type === "vless") ? "10px" : 0 } }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, "SNI"),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "example.com" }, domProps: { value: nm.tls_sni }, on: { input: function (e) { nm.tls_sni = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, "uTLS " + this.t("指纹", "Fingerprint")),
                  h("select", { class: "hpgl-select", domProps: { value: nm.tls_utls }, on: { change: function (e) { nm.tls_utls = e.target.value; } } }, ["", "chrome", "firefox", "safari", "ios", "edge", "random"].map(function (fp) { return h("option", { attrs: { value: fp } }, fp || "Off"); }))
                ])
              ]) : null,
              (nm.type === "vless" && nm.tls === "1") ? h("div", [
                h("div", { class: "hpgl-row", style: { marginBottom: nm.tls_reality === "1" ? "8px" : 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, "REALITY"),
                  sw(nm.tls_reality === "1", function (v) { nm.tls_reality = v ? "1" : "0"; })
                ]),
                nm.tls_reality === "1" ? h("div", { class: "hpgl-grid-geo", style: { marginBottom: 0 } }, [
                  h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "Public Key (pbk)"), h("input", { class: "hpgl-input", domProps: { value: nm.tls_reality_public_key }, on: { input: function (e) { nm.tls_reality_public_key = e.target.value; } } })]),
                  h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [h("span", { class: "hpgl-field-lbl" }, "Short ID (sid)"), h("input", { class: "hpgl-input", domProps: { value: nm.tls_reality_short_id }, on: { input: function (e) { nm.tls_reality_short_id = e.target.value; } } })])
                ]) : null
              ]) : null
            ]) : null,
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [
                h("span", this.t("高级选项", "Advanced")),
                h("div", { class: "hpgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, this.t("TLS 分片", "TLS Fragment")),
                  sw(nm.tls_fragment === "1", function (v) { nm.tls_fragment = v ? "1" : "0"; })
                ])
              ]),
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("前置链式代理", "Dialer Proxy (Chain)")),
                h("select", { class: "hpgl-select", domProps: { value: nm.dialer_proxy }, on: { change: function (e) { nm.dialer_proxy = e.target.value; } } },
                  [h("option", { attrs: { value: "" } }, this.t("无（直连 WAN）", "None (Direct)"))].concat((st.nodes || []).filter(function (x) { return x.id !== nm.id; }).map(function (x) { return h("option", { attrs: { value: x.id } }, self.nodeMap[x.id]); })))
              ])
            ])
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn", on: { click: function () { self.nodeModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "hpgl-btn primary", on: { click: this.doSaveNode } }, this.t("保存", "Save"))
          ])
        ])
      ]) : null;

      var renderGeoPicker = function (fieldKey, placeholder, groups, quickList) {
        return renderGeoPickerObj(self.ruleModal, fieldKey, placeholder, groups, quickList);
      };

      var ruleModalEl = this.ruleModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.ruleModal = null; } } }, [
        h("div", { class: "hpgl-modal", style: { width: "860px" } }, [
          h("div", { class: "hpgl-modal-head" }, [
            h("div", { class: "hpgl-row", style: { gap: "10px" } }, [
              h("span", this.ruleModal.id ? this.t("编辑分流规则", "Edit Routing Rule") : this.t("新增分流规则", "Add Routing Rule")),
              h("span", { class: "hpgl-proto" }, this.ruleModal.engine === "nft" ? "NFT" : "XRAY")
            ]),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.ruleModal = null; } } }, "×")
          ]),
          h("div", { class: "hpgl-modal-body" }, [
            /* Section 1: Basic */
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [
                h("span", this.t("基础配置", "Basic Settings")),
                h("div", { class: "hpgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, this.t("启用此规则", "Enabled")),
                  sw(this.ruleModal.enabled === "1", function (v) { self.ruleModal.enabled = v ? "1" : "0"; })
                ])
              ]),
              h("div", { class: "hpgl-grid-3c" }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("规则名称", "Rule Name")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: this.t("例如：AI 服务分流", "e.g. AI Services") }, domProps: { value: this.ruleModal.label }, on: { input: function (e) { self.ruleModal.label = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("匹配引擎", "Engine")),
                  h("select", { class: "hpgl-select", domProps: { value: this.ruleModal.engine }, on: { change: function (e) { self.ruleModal.engine = e.target.value; if (e.target.value === "nft" && self.ruleModal.outbound === "auto") self.ruleModal.outbound = "proxy-out"; } } }, [
                    h("option", { attrs: { value: "xray" } }, "Xray (域名/协议)"),
                    h("option", { attrs: { value: "nft" } }, "NFT (内核 IP/端口)")
                  ])
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("策略 / 出站", "Outbound Policy")),
                  h("select", { class: "hpgl-select", domProps: { value: this.ruleModal.outbound }, on: { change: function (e) { self.ruleModal.outbound = e.target.value; } } }, [
                    h("option", { attrs: { value: "proxy-out" } }, this.t("主代理 (Proxy)", "Main Proxy")),
                    h("option", { attrs: { value: "direct-out" } }, this.t("直连 (Direct)", "Direct")),
                    h("option", { attrs: { value: "block-out" } }, this.t("拦截 (Reject)", "Reject")),
                    this.ruleModal.engine !== "nft" ? h("option", { attrs: { value: "auto" } }, this.t("自动（跟随兜底 DNS）", "Auto")) : null
                  ].filter(Boolean).concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })))
                ])
              ])
            ]),

            /* Section 2: Match Conditions */
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [h("span", this.t("匹配条件", "Match Conditions"))]),
              this.ruleModal.engine === "xray" ? h("div", { class: "hpgl-grid-geo" }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, "GeoSite " + this.t("域名规则集", "Domain Lists")),
                  renderGeoPicker("geositeText", this.t("逗号分隔，支持手动输入", "Comma-separated tags"), GEOSITE_GROUPS, GEOSITE_QUICK)
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("自定义域名（每行一个或逗号分隔）", "Custom Domains")),
                  h("textarea", { class: "hpgl-textarea", style: { flex: 1, minHeight: "92px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 4, placeholder: "openai.com\nnetflix.com" }, domProps: { value: this.ruleModal.domainsText }, on: { input: function (e) { self.ruleModal.domainsText = e.target.value; } } })
                ])
              ]) : null,
              h("div", { class: "hpgl-grid-geo" }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, "GeoIP " + this.t("地址规则集", "IP Lists")),
                  renderGeoPicker("geoipText", this.t("逗号分隔，如 cn,private", "Comma-separated tags"), GEOIP_GROUPS, GEOIP_QUICK)
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("自定义 IP / CIDR（每行一个或逗号分隔）", "Custom IP / CIDR")),
                  h("textarea", { class: "hpgl-textarea", style: { flex: 1, minHeight: "74px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 3, placeholder: "1.1.1.1\n192.168.0.0/16" }, domProps: { value: this.ruleModal.cidrText }, on: { input: function (e) { self.ruleModal.cidrText = e.target.value; } } })
                ])
              ]),
              h("div", { class: this.ruleModal.engine === "xray" ? "hpgl-grid-3c" : "hpgl-grid-2c" }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("目标端口", "Port")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "443, 853, 0-65535" }, domProps: { value: this.ruleModal.portText }, on: { input: function (e) { self.ruleModal.portText = e.target.value; } } })
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("传输层网络", "Network")),
                  h("select", { class: "hpgl-select", domProps: { value: this.ruleModal.network }, on: { change: function (e) { self.ruleModal.network = e.target.value; } } }, [
                    h("option", { attrs: { value: "" } }, "TCP + UDP"),
                    h("option", { attrs: { value: "tcp" } }, "TCP"),
                    h("option", { attrs: { value: "udp" } }, "UDP")
                  ])
                ]),
                this.ruleModal.engine === "xray" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("嗅探协议", "Protocol")),
                  h("input", { class: "hpgl-input", attrs: { placeholder: "http, tls, quic, bittorrent" }, domProps: { value: this.ruleModal.protoText }, on: { input: function (e) { self.ruleModal.protoText = e.target.value; } } })
                ]) : null
              ])
            ]),

            /* Section 3: DNS Routing (Xray only) */
            this.ruleModal.engine === "xray" ? h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [
                h("span", this.t("DNS 解析联动", "DNS Routing")),
                h("div", { class: "hpgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, this.t("允许 DNS 回退", "Allow DNS Fallback")),
                  sw(this.ruleModal.dns_fallback === "1", function (v) { self.ruleModal.dns_fallback = v ? "1" : "0"; })
                ])
              ]),
              h("div", { class: "hpgl-grid-2c" }, [
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("DNS 服务器", "DNS Server")),
                  h("select", { class: "hpgl-select", domProps: { value: this.ruleModal.dns_server }, on: { change: function (e) { self.ruleModal.dns_server = e.target.value; } } }, [
                    h("option", { attrs: { value: "auto" } }, this.t("自动（跟随出站）", "Auto")),
                    h("option", { attrs: { value: "direct" } }, this.t("直连 DNS", "Direct DNS")),
                    h("option", { attrs: { value: "proxy" } }, this.t("代理 DNS", "Proxy DNS")),
                    h("option", { attrs: { value: "fallback" } }, this.t("兜底 DNS", "Fallback DNS"))
                  ])
                ]),
                h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "hpgl-field-lbl" }, this.t("期望 GeoIP（防污染校验）", "Expected GeoIP")),
                  h("div", { class: "hpgl-row", style: { flexWrap: "nowrap" } }, [
                    h("select", {
                      class: "hpgl-select",
                      style: { width: "120px", flexShrink: 0 },
                      domProps: { value: "" },
                      on: { change: function (e) { if (e.target.value) self.ruleModal.expGeoText = addTagVal(self.ruleModal.expGeoText, e.target.value); e.target.value = ""; } }
                    }, [h("option", { attrs: { value: "" } }, "+ " + this.t("快速添加", "Quick Add"))].concat(
                      ["cn", "private", "hk", "tw", "jp", "sg", "us", "ir", "ru", "tr", "id", "vn", "by"].map(function (g) { return h("option", { attrs: { value: g } }, g); })
                    )),
                    h("input", { class: "hpgl-input", style: { flex: 1 }, attrs: { placeholder: this.t("如 cn,private", "e.g. cn,private") }, domProps: { value: this.ruleModal.expGeoText }, on: { input: function (e) { self.ruleModal.expGeoText = e.target.value; } } })
                  ])
                ])
              ])
            ]) : null
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn", on: { click: function () { self.ruleModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "hpgl-btn primary", on: { click: this.doSaveRule } }, this.t("保存并应用", "Save & Apply"))
          ])
        ])
      ]) : null;

      var lanModalEl = this.lanModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.lanModal = null; } } }, [
        h("div", { class: "hpgl-modal", style: { width: "600px" } }, [
          h("div", { class: "hpgl-modal-head" }, [
            h("span", this.lanModal.id ? this.t("编辑设备规则", "Edit LAN Device") : this.t("添加局域网设备规则", "Add LAN Device")),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.lanModal = null; } } }, "×")
          ]),
          h("div", { class: "hpgl-modal-body" }, [
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [
                h("span", this.t("设备识别", "Device Identity")),
                h("div", { class: "hpgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, this.t("启用", "Enabled")),
                  sw(this.lanModal.enabled === "1", function (v) { self.lanModal.enabled = v ? "1" : "0"; })
                ])
              ]),
              h("div", { class: "hpgl-field" }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("设备名称", "Device Name")),
                h("input", { class: "hpgl-input", attrs: { placeholder: this.t("例如：客厅电视 / 游戏主机", "e.g. Living Room TV / PS5") }, domProps: { value: this.lanModal.label }, on: { input: function (e) { self.lanModal.label = e.target.value; } } })
              ]),
              h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, "MAC / IP / CIDR"),
                h("div", { class: "hpgl-row", style: { flexWrap: "nowrap" } }, [
                  h("input", { class: "hpgl-input", style: { flex: 1 }, attrs: { placeholder: "AA:BB:CC:DD:EE:FF or 192.168.8.x" }, domProps: { value: this.lanModal.target }, on: { input: function (e) { self.lanModal.target = e.target.value; } } }),
                  h("select", { class: "hpgl-select", style: { width: "175px", flexShrink: 0 }, domProps: { value: "" }, on: { change: function (e) { var v = e.target.value; if (v) { self.lanModal.target = v; if (!self.lanModal.label) { var found = (st.dhcp_leases || []).find(function (d) { return d.mac === v; }); if (found && found.name) self.lanModal.label = found.name; } } e.target.value = ""; } } },
                    [h("option", { attrs: { value: "" } }, "+ " + this.t("从在线设备选择...", "Pick online..."))].concat((st.dhcp_leases || []).map(function (d) { return h("option", { attrs: { value: d.mac } }, (d.name || d.ip) + " (" + d.mac + ")"); })))
                ])
              ])
            ]),
            h("div", { class: "hpgl-sec" }, [
              h("div", { class: "hpgl-sec-title" }, [h("span", this.t("流量策略", "Traffic Policy"))]),
              h("div", { class: "hpgl-field", style: { marginBottom: this.lanModal.mode === "outbound" ? "10px" : 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("代理策略", "Policy")),
                h("select", { class: "hpgl-select", domProps: { value: this.lanModal.mode }, on: { change: function (e) { self.lanModal.mode = e.target.value; if (e.target.value === "outbound" && !self.lanModal.outbound && st.nodes && st.nodes.length) self.lanModal.outbound = st.nodes[0].id; } } }, [
                  h("option", { attrs: { value: "bypass" } }, this.t("直连（绕过代理）", "Direct (Bypass)")),
                  h("option", { attrs: { value: "global" } }, this.t("全局代理", "Global Proxy")),
                  h("option", { attrs: { value: "proxy" } }, this.t("默认分流", "Default Routing")),
                  h("option", { attrs: { value: "reject" } }, this.t("阻断联网", "Reject")),
                  h("option", { attrs: { value: "outbound" } }, this.t("专属出口节点", "Dedicated Node"))
                ])
              ]),
              this.lanModal.mode === "outbound" ? h("div", { class: "hpgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "hpgl-field-lbl" }, this.t("专属出口节点", "Dedicated Node")),
                h("div", { class: "hpgl-row", style: { flexWrap: "nowrap" } }, [
                  h("select", { class: "hpgl-select", style: { flex: 1 }, domProps: { value: this.lanModal.outbound }, on: { change: function (e) { self.lanModal.outbound = e.target.value; } } },
                    [h("option", { attrs: { value: "" } }, this.t("请选择节点...", "Select node..."))].concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); }))),
                  h("div", { class: "hpgl-row", style: { gap: "6px", flexShrink: 0 } }, [
                    sw(this.lanModal.outbound_global === "1", function (v) { self.lanModal.outbound_global = v ? "1" : "0"; }),
                    h("span", { style: { fontSize: "12.5px" } }, this.t("全局", "Global"))
                  ])
                ])
              ]) : null
            ])
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn", on: { click: function () { self.lanModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "hpgl-btn primary", on: { click: this.doSaveLan } }, this.t("保存", "Save"))
          ])
        ])
      ]) : null;

      var body = homeView;
      if (this.activeTab === "routing") body = routingView;
      else if (this.activeTab === "access") body = accessView;
      else if (this.activeTab === "logs") body = logsView;

      return h("div", { class: "hpgl-wrap" }, [
        h("gl-title", { props: { title: "HomeProxy (Xray-Core)" } }),
        h("gl-card", [
          h("div", { class: "hpgl-tabs" }, [
            h("div", { class: "hpgl-tabs-nav" }, [
              h("div", { class: "hpgl-tab" + (this.activeTab === "home" ? " active" : ""), on: { click: function () { self.activeTab = "home"; } } }, this.t("首页", "Home")),
              h("div", { class: "hpgl-tab" + (this.activeTab === "routing" ? " active" : ""), on: { click: function () { self.activeTab = "routing"; } } }, this.t("分流与 DNS", "Routing & DNS")),
              h("div", { class: "hpgl-tab" + (this.activeTab === "access" ? " active" : ""), on: { click: function () { self.activeTab = "access"; } } }, this.t("访问控制", "Access Control")),
              h("div", { class: "hpgl-tab" + (this.activeTab === "logs" ? " active" : ""), on: { click: function () { self.activeTab = "logs"; self.loadLogs(); } } }, this.t("运行日志", "Logs"))
            ]),
            h("div", { class: "hpgl-row", style: { paddingBottom: "6px" } }, [
              h("span", { class: "hpgl-badge " + (rt.running ? "ok" : "err") }, [
                h("span", { class: "hpgl-dot" + (rt.running ? " live" : "") }),
                h("span", (rt.running ? this.t("运行中", "Running") : this.t("已停止", "Stopped")) + " · " + (isGlobal ? this.t("全局模式", "Global") : this.t("代理模式", "Proxy")))
              ])
            ])
          ]),
          body
        ]),
        presetModalEl,
        qrModalEl,
        subQrModalEl,
        importModalEl,
        nodeModalEl,
        ruleModalEl,
        lanModalEl,
        this.toastMsg ? h("div", { class: "hpgl-toast " + this.toastKind }, this.toastMsg) : null
      ]);
    }
  };

  if (typeof module !== "undefined") module.exports = HomeProxyApp;
  return HomeProxyApp;
})();
