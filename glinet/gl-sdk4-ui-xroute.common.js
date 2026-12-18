/*
 * SPDX-License-Identifier: GPL-2.0-only
 * XRoute Full Native UI for GL.iNet SDK 4.x (Vue 2 / oui-httpd)
 */
(function () {
  "use strict";

  if (typeof document !== "undefined" && !document.getElementById("gl-xr-style")) {
    var st = document.createElement("style");
    st.id = "gl-xr-style";
    st.textContent = [
      "@keyframes xrgl-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.82); } }",
      ".xrgl-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }",
      ".xrgl-dot.live { animation: xrgl-pulse 2s ease-in-out infinite; }",
      ".xrgl-wrap { padding: 4px 0 36px; font-size: 13.5px; line-height: 1.5; color: var(--text-regular, #141427); }",
      ".xrgl-tabs { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 18px; border-bottom: 1px solid var(--border, #e5e7eb); }",
      ".xrgl-tabs-nav { display: flex; flex-wrap: wrap; gap: 4px; }",
      ".xrgl-tab { position: relative; padding: 10px 18px; cursor: pointer; font-weight: 500; font-size: 14px; user-select: none; color: var(--text-weak, #64748b); transition: color .15s; margin-bottom: -1px; border-bottom: 2px solid transparent; }",
      ".xrgl-tab:hover { color: var(--text-regular, #141427); }",
      ".xrgl-tab.active { color: var(--primary, #5272f7); font-weight: 600; border-bottom-color: var(--primary, #5272f7); }",
      ".xrgl-subtabs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 18px 0 12px; }",
      ".xrgl-subtab { padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--text-weak, #64748b); background: var(--background-title, #f4f5f9); border: 1px solid transparent; user-select: none; transition: all .15s; }",
      ".xrgl-subtab:hover { color: var(--text-regular, #141427); border-color: var(--border, #d2d2d6); }",
      ".xrgl-subtab.active { background: var(--primary-background, #eef1fe); color: var(--primary, #5272f7); border-color: rgba(82,114,247,0.3); font-weight: 600; }",
      ".xrgl-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 18px; }",
      "@media (max-width: 960px) { .xrgl-grid2 { grid-template-columns: 1fr; } }",
      ".xrgl-card { border: 1px solid var(--border, #e2e4ec); border-radius: 10px; padding: 16px 18px; background: var(--background-card, #fff); box-shadow: 0 2px 8px rgba(15,23,42,0.04); display: flex; flex-direction: column; gap: 12px; transition: border-color .15s, box-shadow .15s; }",
      ".xrgl-card:hover { border-color: rgba(82,114,247,0.28); box-shadow: 0 4px 14px rgba(15,23,42,0.06); }",
      ".xrgl-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-weight: 600; font-size: 14px; color: var(--text-title, #1f1f3d); padding-bottom: 9px; border-bottom: 1px solid var(--border, rgba(140,140,140,0.14)); }",
      ".xrgl-active-bar { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 7px; background: var(--primary-background, rgba(82,114,247,0.08)); border: 1px solid rgba(82,114,247,0.16); font-size: 12.5px; min-width: 0; }",
      ".xrgl-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; }",
      ".xrgl-metrics { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".xrgl-metric { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 6px; background: var(--background-title, #f4f5f9); font-size: 12px; font-variant-numeric: tabular-nums; color: var(--text-regular, inherit); }",
      ".xrgl-metric-lbl { color: var(--text-weak, #64748b); font-weight: 500; }",
      ".xrgl-form-row { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }",
      ".xrgl-form-row:last-child { margin-bottom: 0; }",
      ".xrgl-form-row.top { align-items: flex-start; }",
      ".xrgl-form-lbl { flex: 0 0 120px; font-weight: 500; font-size: 13px; white-space: nowrap; color: var(--text-weak, #555); }",
      ".xrgl-form-lbl.sm { flex: 0 0 76px; }",
      ".xrgl-form-ctl { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
      ".xrgl-hint { font-size: 12px; color: var(--text-weak, #666); width: 100%; margin-top: 2px; }",
      ".xrgl-alert { padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 14px; border: 1px solid var(--warning, #d69e2e); background: var(--warning-background, rgba(191,135,0,0.1)); color: var(--text-regular, #975a16); }",
      ".xrgl-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 12px; font-size: 12px; font-weight: 600; line-height: 1.45; white-space: nowrap; font-variant-numeric: tabular-nums; }",
      ".xrgl-badge.ok { background: rgba(0,200,181,0.14); color: var(--success, #009688); }",
      ".xrgl-badge.err { background: rgba(229,62,62,0.14); color: var(--error, #dc2626); }",
      ".xrgl-badge.warn { background: rgba(214,158,46,0.16); color: var(--warning, #b7791f); }",
      ".xrgl-badge.info { background: var(--primary-background, rgba(82,114,247,0.14)); color: var(--primary, #5272f7); }",
      ".xrgl-badge.purple { background: rgba(139,92,246,0.14); color: #7c3aed; }",
      ".xrgl-badge.muted { background: var(--background-title, rgba(128,128,128,0.14)); color: var(--text-weak, #64748b); }",
      ".xrgl-proto { display: inline-block; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-weight: 600; font-family: Consolas, Monaco, monospace; text-transform: uppercase; background: var(--background-title, #f1f3f9); color: var(--text-weak, #475569); border: 1px solid var(--border, rgba(140,140,140,0.2)); }",
      ".xrgl-geo-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      ".xrgl-geo-tile { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border-radius: 8px; background: var(--background-title, #f5f6fa); border: 1px solid var(--border, rgba(140,140,140,0.16)); }",
      ".xrgl-lat-grid { display: grid; grid-template-columns: 0.72fr 0.72fr 1.56fr; gap: 8px; }",
      ".xrgl-lat-tile { display: flex; flex-direction: column; gap: 3px; padding: 7px 10px; border-radius: 8px; background: var(--background-title, #f5f6fa); border: 1px solid var(--border, rgba(140,140,140,0.14)); min-width: 0; transition: border-color .15s, background .15s; }",
      ".xrgl-lat-tile.clickable { cursor: pointer; }",
      ".xrgl-lat-tile.clickable:hover { border-color: var(--primary, #5272f7); background: var(--primary-background, rgba(82,114,247,0.06)); }",
      ".xrgl-lat-lbl { font-size: 11.5px; color: var(--text-weak, #64748b); }",
      ".xrgl-lat-val { font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }",
      ".xrgl-tag { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 6px; background: var(--primary-background, rgba(82,114,247,0.12)); color: var(--primary, #5272f7); font-size: 12px; font-weight: 500; max-width: 100%; }",
      ".xrgl-tag-x { cursor: pointer; font-weight: 700; opacity: 0.7; padding: 0 2px; }",
      ".xrgl-tag-x:hover { opacity: 1; color: var(--error, #cf222e); }",
      ".xrgl-pick-pills { display: flex; flex-wrap: wrap; gap: 6px; width: 100%; }",
      ".xrgl-pick-pill { padding: 3px 9px; border-radius: 5px; border: 1px solid var(--border, #cbd5e1); background: var(--background-card, #fff); color: var(--text-regular, #1e293b); font-size: 12px; font-weight: 500; cursor: pointer; user-select: none; transition: all .12s; }",
      ".xrgl-pick-pill:hover { border-color: var(--primary, #5272f7); color: var(--primary, #5272f7); background: var(--primary-background, #eef1fe); }",
      ".xrgl-pick-pill.on { background: var(--primary, #5272f7); border-color: var(--primary, #5272f7); color: #fff; font-weight: 600; }",
      ".xrgl-sec { border: 1px solid var(--border, #e2e8f0); border-radius: 8px; padding: 12px 14px; background: var(--background-title, #f8fafc); margin-bottom: 12px; }",
      ".xrgl-sec:last-child { margin-bottom: 0; }",
      ".xrgl-sec-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--primary, #5272f7); margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; }",
      ".xrgl-grid-2c { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      ".xrgl-grid-geo { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; align-items: stretch; margin-bottom: 10px; }",
      "@media (max-width: 720px) { .xrgl-grid-geo { grid-template-columns: 1fr; } }",
      ".xrgl-grid-3c { display: grid; grid-template-columns: 1.2fr 0.8fr 1fr; gap: 10px; }",
      ".xrgl-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }",
      ".xrgl-field:last-child { margin-bottom: 0; }",
      ".xrgl-field-lbl { font-size: 12.5px; font-weight: 600; color: var(--text-regular, #1e293b); }",
      ".xrgl-switch { position: relative; display: inline-flex; align-items: center; width: 38px; height: 21px; border-radius: 11px; background: var(--background-badge, #c0c4cc); cursor: pointer; transition: background .2s; flex-shrink: 0; border: none; padding: 0; vertical-align: middle; }",
      ".xrgl-switch::after { content: ''; position: absolute; left: 2px; top: 2px; width: 17px; height: 17px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.25); transition: transform .2s; }",
      ".xrgl-switch.on { background: var(--primary, #5272f7); }",
      ".xrgl-switch.on::after { transform: translateX(17px); }",
      ".xrgl-switch:disabled { opacity: 0.5; cursor: not-allowed; }",
      ".xrgl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 32px; padding: 0 13px; border-radius: 6px; border: 1px solid var(--border, #cbd5e1); background: var(--background-title, #f1f5f9); color: var(--text-strong, var(--text-regular, #141427)); cursor: pointer; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: all .15s; }",
      ".xrgl-btn:hover:not(:disabled) { border-color: var(--primary, #5272f7); background: var(--primary-background, #eef1fe); color: var(--primary, #5272f7); }",
      ".xrgl-btn:disabled { opacity: 0.48; cursor: not-allowed; }",
      ".xrgl-btn.primary { background: var(--primary, #5272f7); color: #fff; border-color: var(--primary, #5272f7); box-shadow: 0 1px 2px rgba(82,114,247,0.25); }",
      ".xrgl-btn.primary:hover:not(:disabled) { background: var(--primary-hover, #425bc6); border-color: var(--primary-hover, #425bc6); color: #fff; }",
      ".xrgl-btn.success { background: var(--success, #00b8a9); color: #fff; border-color: var(--success, #00b8a9); }",
      ".xrgl-btn.success:hover:not(:disabled) { background: var(--success-hover, #009688); color: #fff; }",
      ".xrgl-btn.danger { background: rgba(239,68,68,0.09); color: var(--error, #dc2626); border-color: rgba(239,68,68,0.38); }",
      ".xrgl-btn.danger:hover:not(:disabled) { background: var(--error, #dc2626); color: #fff; border-color: var(--error, #dc2626); }",
      ".xrgl-btn.ghost { background: var(--background-title, #f1f5f9); border: 1px solid var(--border, #cbd5e1); color: var(--text-strong, var(--text-regular, #1e293b)); padding: 0 10px; margin-right: 5px; }",
      ".xrgl-btn.ghost:last-child { margin-right: 0; }",
      ".xrgl-btn.ghost:hover:not(:disabled) { background: var(--primary-background, #eef1fe); color: var(--primary, #5272f7); border-color: var(--primary, #5272f7); }",
      ".xrgl-btn.ghost.danger { background: rgba(239,68,68,0.09); border-color: rgba(239,68,68,0.35); color: var(--error, #dc2626); }",
      ".xrgl-btn.ghost.danger:hover:not(:disabled) { background: var(--error, #dc2626); color: #fff; border-color: var(--error, #dc2626); }",
      ".xrgl-btn.sm { height: 28px; padding: 0 10px; font-size: 12px; }",
      ".xrgl-input, .xrgl-select, .xrgl-textarea { width: 100%; box-sizing: border-box; padding: 5px 10px; border-radius: 6px; border: 1px solid var(--border, #d2d2d6); background: var(--background-card, #fff); color: var(--text-regular, inherit); font-size: 13px; outline: none; transition: border-color .15s, box-shadow .15s; }",
      ".xrgl-input, .xrgl-select { height: 32px; }",
      ".xrgl-input:focus, .xrgl-select:focus, .xrgl-textarea:focus { border-color: var(--primary, #5272f7); box-shadow: 0 0 0 2px rgba(82,114,247,0.12); }",
      ".xrgl-select option { background: var(--background-card, #fff); color: var(--text-regular, #141427); }",
      ".xrgl-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border: 1px solid var(--border, #e2e4ec); border-bottom: none; border-radius: 10px 10px 0 0; background: var(--background-title, #f7f8fc); }",
      ".xrgl-table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--border, #e2e4ec); border-radius: 0 0 10px 10px; background: var(--background-card, #fff); }",
      ".xrgl-table-wrap.full { border-radius: 8px; }",
      ".xrgl-table { width: 100%; border-collapse: collapse; font-size: 13px; }",
      ".xrgl-table th, .xrgl-table td { padding: 9px 12px; text-align: left; border-bottom: 1px solid var(--border, rgba(140,140,140,0.14)); color: var(--text-regular, inherit); vertical-align: middle; }",
      ".xrgl-table tbody tr:last-child td { border-bottom: none; }",
      ".xrgl-table tbody tr:hover { background: var(--background-title, rgba(82,114,247,0.03)); }",
      ".xrgl-table th { font-weight: 600; font-size: 12px; color: var(--text-weak, #64748b); background: var(--background-title, #f7f8fc); white-space: nowrap; }",
      ".xrgl-table tr.active-row { background: var(--primary-background, rgba(82,114,247,0.07)); }",
      ".xrgl-table tr.active-row td:first-child { box-shadow: inset 3px 0 0 var(--primary, #5272f7); }",
      ".xrgl-table tr.disabled-row { opacity: 0.52; }",
      ".xrgl-table tr.disabled-row:hover { opacity: 0.85; }",
      ".xrgl-addr { max-width: 210px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: Consolas, Monaco, monospace; font-size: 12px; color: var(--text-weak, #555); }",
      ".xrgl-node-name { font-weight: 500; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".xrgl-empty { text-align: center; padding: 30px 12px; color: var(--text-weak, #888); font-size: 13px; }",
      ".xrgl-pre { max-height: 460px; overflow: auto; margin: 0; padding: 12px 14px; border-radius: 8px; background: #14171f; color: #e2e8f0; font-family: Consolas, Monaco, monospace; font-size: 12px; line-height: 1.6; white-space: pre-wrap; word-break: break-all; }",
      ".xrgl-log-line { padding: 1px 4px; border-radius: 3px; }",
      ".xrgl-log-line.err { color: #fca5a5; background: rgba(239,68,68,0.08); }",
      ".xrgl-log-line.warn { color: #fcd34d; }",
      ".xrgl-log-line.info { color: #93c5fd; }",
      ".xrgl-log-hl { background: #facc15; color: #111827; padding: 0 2px; border-radius: 2px; font-weight: 700; }",
      ".xrgl-modal-mask { position: fixed; inset: 0; background: rgba(15,23,42,0.52); backdrop-filter: blur(3px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; }",
      ".xrgl-modal { background: var(--background-card, #fff); color: var(--text-regular, #141427); width: 680px; max-width: 100%; max-height: 90vh; border-radius: 12px; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(15,23,42,0.28); overflow: hidden; border: 1px solid var(--border, rgba(140,140,140,0.22)); }",
      ".xrgl-modal-head { padding: 14px 18px; font-weight: 600; font-size: 15px; color: var(--text-title, inherit); border-bottom: 1px solid var(--border, rgba(140,140,140,0.18)); display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }",
      ".xrgl-modal-body { padding: 16px 18px; overflow-y: auto; flex: 1; min-height: 0; }",
      ".xrgl-modal-foot { padding: 12px 18px; border-top: 1px solid var(--border, rgba(140,140,140,0.18)); display: flex; justify-content: flex-end; gap: 8px; background: var(--background-title, rgba(128,128,128,0.03)); flex-shrink: 0; }",
      ".xrgl-qr-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }",
      ".xrgl-qr-card { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px; border: 1px solid var(--border, rgba(140,140,140,0.22)); border-radius: 8px; }",
      ".xrgl-toast { position: fixed; bottom: 24px; right: 24px; z-index: 10000; display: flex; align-items: center; gap: 8px; padding: 11px 18px; border-radius: 8px; background: #1e293b; color: #f8fafc; font-weight: 500; font-size: 13px; border-left: 4px solid var(--primary, #5272f7); box-shadow: 0 10px 28px rgba(15,23,42,0.28); }",
      ".xrgl-toast.ok { border-left-color: var(--success, #10b981); }",
      ".xrgl-toast.err { border-left-color: var(--error, #ef4444); }"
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
        if (["kcp", "quic", "http", "h2"].indexOf(net) >= 0) return null;
        var sec = p.get("security") || "";
        var wsPath = net === "ws" ? (p.get("path") || "") : "", wsEd = "", wsEdHdr = "";
        if (wsPath.indexOf("?ed=") >= 0) { wsEd = wsPath.split("?ed=")[1]; wsPath = wsPath.split("?ed=")[0]; wsEdHdr = "Sec-WebSocket-Protocol"; }
        cfg = {
          label: u.hash ? decodeURIComponent(u.hash.slice(1)) : (u.hostname + ":" + (u.port || "443")),
          type: "vless", address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || "443",
          uuid: decodeURIComponent(u.username || ""),
          transport: (net === "tcp" || net === "raw") ? "" : net,
          tls: (sec === "tls" || sec === "xtls" || sec === "reality") ? "1" : "0",
          tls_sni: p.get("sni") || "", tls_utls: p.get("fp") || (sec === "reality" ? "chrome" : ""),
          tls_alpn: p.get("alpn") ? decodeURIComponent(p.get("alpn")).split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [],
          tls_reality: sec === "reality" ? "1" : "0",
          tls_reality_public_key: p.get("pbk") || "", tls_reality_short_id: p.get("sid") || "",
          vless_flow: (sec === "tls" || sec === "reality") ? (p.get("flow") || "") : "",
          ws_host: net === "ws" ? (p.get("host") || "") : "", ws_path: wsPath,
          websocket_early_data: wsEd, websocket_early_data_header: wsEdHdr,
          grpc_servicename: net === "grpc" ? (p.get("serviceName") || "") : "",
          httpupgrade_host: net === "httpupgrade" ? (p.get("host") || "") : "", http_path: net === "httpupgrade" ? (p.get("path") || "") : "",
          xhttp_mode: net === "xhttp" ? (p.get("mode") || "auto") : "", xhttp_host: net === "xhttp" ? (p.get("host") || "") : "", xhttp_path: net === "xhttp" ? (p.get("path") || "") : "", xhttp_extra: net === "xhttp" ? (p.get("extra") || "") : ""
        };
      } else if (proto === "vmess") {
        var j = JSON.parse(decB64(body));
        var vnet = j.net || "tcp"; if (vnet === "splithttp") vnet = "xhttp";
        if (["kcp", "quic", "http", "h2"].indexOf(vnet) >= 0) return null;
        var vWsPath = vnet === "ws" ? (j.path || "") : "", vWsEd = "", vWsEdHdr = "";
        if (vWsPath.indexOf("?ed=") >= 0) { vWsEd = vWsPath.split("?ed=")[1]; vWsPath = vWsPath.split("?ed=")[0]; vWsEdHdr = "Sec-WebSocket-Protocol"; }
        cfg = {
          label: j.ps || (j.add + ":" + j.port), type: "vmess",
          address: String(j.add || "").replace(/^\[|\]$/g, ""), port: String(j.port || "443"),
          uuid: j.id || "", vmess_encrypt: j.scy || "auto",
          transport: (vnet === "tcp" || vnet === "raw") ? "" : vnet,
          tls: (j.tls === "tls" || j.tls === "1") ? "1" : "0",
          tls_sni: j.sni || j.host || "", tls_utls: j.fp || "",
          tls_alpn: j.alpn ? String(j.alpn).split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [],
          ws_host: vnet === "ws" ? (j.host || "") : "", ws_path: vWsPath,
          websocket_early_data: vWsEd, websocket_early_data_header: vWsEdHdr,
          grpc_servicename: vnet === "grpc" ? (j.path || "") : "",
          httpupgrade_host: vnet === "httpupgrade" ? (j.host || "") : "", http_path: vnet === "httpupgrade" ? (j.path || "") : "",
          xhttp_mode: vnet === "xhttp" ? (j.type || "auto") : "", xhttp_host: vnet === "xhttp" ? (j.host || "") : "", xhttp_path: vnet === "xhttp" ? (j.path || "") : ""
        };
      } else if (proto === "trojan") {
        u = new URL("http://" + body); p = u.searchParams;
        var tnet = p.get("type") || "tcp"; if (tnet === "splithttp") tnet = "xhttp";
        if (["kcp", "quic", "http", "h2"].indexOf(tnet) >= 0) return null;
        var tWsPath = tnet === "ws" ? (p.get("path") || "") : "", tWsEd = "", tWsEdHdr = "";
        if (tWsPath.indexOf("?ed=") >= 0) { tWsEd = tWsPath.split("?ed=")[1]; tWsPath = tWsPath.split("?ed=")[0]; tWsEdHdr = "Sec-WebSocket-Protocol"; }
        cfg = {
          label: u.hash ? decodeURIComponent(u.hash.slice(1)) : (u.hostname + ":" + (u.port || "443")),
          type: "trojan", address: u.hostname.replace(/^\[|\]$/g, ""), port: u.port || "443",
          password: decodeURIComponent(u.username || ""), tls: "1", tls_sni: p.get("sni") || "", tls_utls: p.get("fp") || "",
          tls_alpn: p.get("alpn") ? decodeURIComponent(p.get("alpn")).split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [],
          transport: (tnet === "tcp" || tnet === "raw") ? "" : tnet,
          ws_host: tnet === "ws" ? (p.get("host") || "") : "", ws_path: tWsPath,
          websocket_early_data: tWsEd, websocket_early_data_header: tWsEdHdr,
          grpc_servicename: tnet === "grpc" ? (p.get("serviceName") || "") : "",
          httpupgrade_host: tnet === "httpupgrade" ? (p.get("host") || "") : "", http_path: tnet === "httpupgrade" ? (p.get("path") || "") : "",
          xhttp_mode: tnet === "xhttp" ? (p.get("mode") || "auto") : "", xhttp_host: tnet === "xhttp" ? (p.get("host") || "") : "", xhttp_path: tnet === "xhttp" ? (p.get("path") || "") : "", xhttp_extra: tnet === "xhttp" ? (p.get("extra") || "") : ""
        };
      } else if (proto === "ss") {
        var parts = body.split("#"), frag = parts[1] ? decodeURIComponent(parts[1]) : "", main = parts[0];
        if (main.indexOf("@") < 0) main = decB64(main);
        u = new URL("http://" + main);
        if (u.searchParams.get("plugin")) return null;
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
          hysteria_hopping_port: p.get("mport") ? decodeURIComponent(p.get("mport")).split(",").map(function (x) { return x.trim().replace(/-/g, ":"); }).filter(Boolean) : [],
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
      else if (net === "xhttp") { setIf("mode", cfg.xhttp_mode || "auto"); setIf("host", cfg.xhttp_host); setIf("path", cfg.xhttp_path); setIf("extra", cfg.xhttp_extra); }
      return "vless://" + encodeURIComponent(cfg.uuid || "") + "@" + host + ":" + port + "?" + q.toString() + frag;
    }
    if (cfg.type === "vmess") {
      var vnet = cfg.transport || "tcp";
      return "vmess://" + b64Utf8(JSON.stringify({ v: "2", ps: label, add: String(cfg.address), port: port, id: cfg.uuid || "", aid: "0", scy: cfg.vmess_encrypt || "auto", net: vnet, type: vnet === "xhttp" ? (cfg.xhttp_mode || "auto") : "none", host: vnet === "ws" ? (cfg.ws_host || "") : (vnet === "httpupgrade" ? (cfg.httpupgrade_host || "") : (vnet === "xhttp" ? (cfg.xhttp_host || "") : "")), path: vnet === "ws" ? (cfg.ws_path || "") : (vnet === "grpc" ? (cfg.grpc_servicename || "") : (vnet === "httpupgrade" ? (cfg.http_path || "") : (vnet === "xhttp" ? (cfg.xhttp_path || "") : ""))), tls: cfg.tls === "1" ? "tls" : "", sni: cfg.tls_sni || "", alpn: Array.isArray(cfg.tls_alpn) ? cfg.tls_alpn.join(",") : "", fp: cfg.tls_utls || "" }));
    }
    if (cfg.type === "trojan") {
      var tsec = cfg.tls === "1" ? "tls" : "none";
      setIf("security", tsec);
      if (tsec === "tls") {
        setIf("sni", cfg.tls_sni); setIf("fp", cfg.tls_utls);
        if (Array.isArray(cfg.tls_alpn) && cfg.tls_alpn.length) setIf("alpn", cfg.tls_alpn.join(","));
      }
      var tnet = cfg.transport || "tcp"; setIf("type", tnet);
      if (tnet === "ws") { setIf("host", cfg.ws_host); setIf("path", cfg.ws_path); }
      else if (tnet === "grpc") setIf("serviceName", cfg.grpc_servicename);
      else if (tnet === "httpupgrade") { setIf("host", cfg.httpupgrade_host); setIf("path", cfg.http_path); }
      else if (tnet === "xhttp") { setIf("mode", cfg.xhttp_mode || "auto"); setIf("host", cfg.xhttp_host); setIf("path", cfg.xhttp_path); setIf("extra", cfg.xhttp_extra); }
      return "trojan://" + encodeURIComponent(cfg.password || "") + "@" + host + ":" + port + "?" + q.toString() + frag;
    }
    if (cfg.type === "shadowsocks") {
      return "ss://" + b64Utf8((cfg.shadowsocks_encrypt_method || "aes-256-gcm") + ":" + (cfg.password || "")) + "@" + host + ":" + port + frag;
    }
    if (cfg.type === "hysteria2") {
      setIf("sni", cfg.tls_sni);
      if (cfg.hysteria_obfs_type) { setIf("obfs", cfg.hysteria_obfs_type); setIf("obfs-password", cfg.hysteria_obfs_password); }
      if (Array.isArray(cfg.hysteria_hopping_port) && cfg.hysteria_hopping_port.length) setIf("mport", cfg.hysteria_hopping_port.map(function (p) { return String(p).replace(/:/g, "-"); }).join(","));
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
    "Quick Direct Domains": "自定义直连域名",
    "Quick Proxy Domains": "自定义代理域名",
    "Quick Block Domains": "自定义阻断域名",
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

  var XRouteApp = {
    name: "XRouteGL",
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
        busyAction: false,
        latBaidu: { txt: "-", cls: "muted" },
        latGoogle: { txt: "-", cls: "muted" },
        exitIp: { txt: "-", cls: "muted", tip: "" },
        testingLat: false,
        updatingRes: {},
        /* Node toolbar */
        nodeSearch: "",
        /* Rule filter */
        ruleSearch: "",
        showSysRules: false,
        ruleModalMore: false,
        toastKind: "info",
        /* Forms */
        basicForm: { ipv6_support: "0", proxy_nodes: [], balancer_strategy: "disabled", balancer_probe_url: "", balancer_probe_interval: "" },
        subForm: { auto_update: "0", auto_update_time: "2", update_via_proxy: "0", urlsText: "", filter_nodes: "disabled", keywordsText: "", user_agent: "", packet_encoding: "xudp" },
        dnsForm: {
          dns_redirect: "1", direct_dns: "", proxy_dns: "https://1.1.1.1/dns-query", fallback_dns: "",
          fakedns_enabled: "0", fakedns_pool_v4: "198.18.0.0/15", fakedns_pool_v6: "fc00::/18", fakedns_pool_size: "65535", fakednsGeoText: "", fakednsDomainsText: "",
          domain_strategy: "auto", client_subnet: "", proxy_dns_ipv4_only: "0", default_strategy: "",
          proxy_protocol: "tcp_udp", proxy_router_output: "1", ipv6_support: "0",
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
        xrayWarnOnly: true,
        unmatchedCat: "fallback",
        unmatchedCounts: { fallback: 0, proxy: 0, direct: 0, all: 0 },
        unmatchedItems: [],
        unmatchedFallback: "",
        unmatchedBusy: {},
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
        var q = (this.nodeSearch || "").trim().toLowerCase();
        return !q ? this.allTabNodes.slice() : this.allTabNodes.filter(function (n) {
          return (n.label + " " + n.address + " " + n.type).toLowerCase().indexOf(q) >= 0;
        });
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
      applyModeHint: function (mode) {
        if (mode === "hot") return this.t("（免重启热更）", " (hot-applied)");
        if (mode === "fast") return this.t("（极速重载 Xray，不断 DNS）", " (fast Xray reload)");
        if (mode === "full") return this.t("（完整重载中）", " (full reload)");
        if (mode === "noop") return this.t("（配置无变化）", " (no change)");
        return "";
      },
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
        if (fn) return fn("call", ["sid", "xroute", method, params || {}], opts || { timeout: 30000 });
        var m = document.cookie.match(/(?:^|;\s*)Admin-Token=([^;]+)/);
        var sid = m ? decodeURIComponent(m[1]) : "";
        return fetch("/rpc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "call", params: [sid, "xroute", method, params || {}] })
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
            proxy_protocol: c.proxy_protocol || "tcp_udp",
            proxy_router_output: c.proxy_router_output || "1",
            ipv6_support: c.ipv6_support || "0",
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
        if (this.updatingRes[rtype]) return;
        this.$set(this.updatingRes, rtype, true);
        var finishRes = function (info) {
          self.$set(self.updatingRes, rtype, false);
          if (info && info.auto_region) self.toast(self.t("GeoData 已就绪，已自动切换至地区：" + info.auto_region, "GeoData ready, switched to: " + info.auto_region));
          else if (info && info.update_state === "done") self.toast(rtype.toUpperCase() + " " + self.t("更新成功", "updated"));
          else if (info && info.update_state === "uptodate") self.toast(rtype.toUpperCase() + " " + self.t("已是最新", "already up to date"));
          else self.toast(rtype.toUpperCase() + " " + self.t("更新失败，请查看日志", "update failed, check logs"));
          self.loadAll();
        };
        var pollRes = function (tries) {
          if (self._isDestroyed) return;
          if (tries > 90) {
            self.$set(self.updatingRes, rtype, false);
            self.toast(rtype.toUpperCase() + " " + self.t("后台更新超时", "update timed out"));
            return;
          }
          setTimeout(function () {
            if (self._isDestroyed) return;
            self.callRpc("get_status").then(function (st) {
              var info = st && st[rtype];
              if (self.state && st) {
                if (st.geoip) self.state.geoip = st.geoip;
                if (st.geosite) self.state.geosite = st.geosite;
              }
              if (info && info.update_state && info.update_state !== "running") {
                finishRes(info);
              } else {
                pollRes(tries + 1);
              }
            }).catch(function () { pollRes(tries + 1); });
          }, 1500);
        };
        this.callRpc("res_update", { type: rtype, lang: (navigator && navigator.language) || "" }, { timeout: 10000 }).then(function (res) {
          if (res && res.async) {
            if (res.status === 2) self.toast(rtype.toUpperCase() + " " + self.t("已在后台更新中...", "update already running..."));
            else self.toast(self.t("正在后台更新 " + rtype.toUpperCase() + "（不影响使用）...", "Updating " + rtype.toUpperCase() + " in background..."));
            pollRes(0);
          } else {
            self.$set(self.updatingRes, rtype, false);
            if (res && res.auto_region) self.toast(self.t("GeoData 已就绪，已自动切换至地区：" + res.auto_region, "GeoData ready, switched to: " + res.auto_region));
            else if (res && (res.status === 0 || res.status === 3)) self.toast(rtype.toUpperCase() + " " + self.t("已是最新", "updated"));
            else self.toast(rtype.toUpperCase() + " " + self.t("更新失败", "update failed"));
            self.loadAll();
          }
        }).catch(function () {
          self.$set(self.updatingRes, rtype, false);
          self.toast(rtype.toUpperCase() + " " + self.t("更新请求失败", "update request failed"));
        });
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
        this.callRpc("set_main_node", { node: id }).then(function (r) {
          if (r && (r.result === false || r.ok === false)) {
            self.toast(r.error || self.t("切换主节点失败", "Failed to switch active node"));
            return;
          }
          self.toast(r && r.hot ? self.t("已热切换主代理节点（无重启）", "Hot-switched active node (no restart)") : self.t("已切换主代理节点并重载", "Active node switched and reloading"));
          self.scheduleReload(r && r.hot ? 300 : 1000);
        }).catch(function () { self.toast(self.t("切换主节点失败", "Failed to switch active node")); });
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
          shadowsocks_encrypt_method: "aes-256-gcm", vmess_encrypt: "auto", vless_flow: "", packet_encoding: "xudp",
          transport: "", ws_host: "", ws_path: "", websocket_early_data: "", grpc_servicename: "", httpupgrade_host: "", http_path: "",
          xhttp_mode: "auto", xhttp_host: "", xhttp_path: "", xhttp_extra: "",
          tls: "1", tls_sni: "", tls_utls: "chrome", tls_alpn_text: "", tls_cert_sha256: "", tls_verify_name: "",
          tls_reality: "0", tls_reality_public_key: "", tls_reality_short_id: "",
          hysteria_obfs_type: "", hysteria_obfs_password: "", hysteria_hopping_text: "", hysteria_hop_interval: "", hysteria_down_mbps: "", hysteria_up_mbps: "",
          wireguard_local_text: "", wireguard_private_key: "", wireguard_peer_public_key: "", wireguard_pre_shared_key: "", wireguard_reserved_text: "", wireguard_mtu: "1420", wireguard_persistent_keepalive_interval: "",
          multiplex: "0", multiplex_max_streams: "8", udp_over_tcp: "0", udp_over_tcp_version: "2", tcp_fast_open: "0", tcp_multi_path: "0",
          dialer_proxy: "", chain_exit_node: "", tls_fragment: "0", tls_fragment_packets: "tlshello", tls_fragment_length: "100-200", tls_fragment_interval: "10-20",
          _showPwd: false
        };
        if (n) {
          Object.keys(base).forEach(function (k) { if (n[k] !== undefined) base[k] = n[k]; });
          base.tls_alpn_text = (n.tls_alpn || []).join(",");
          base.hysteria_hopping_text = (n.hysteria_hopping_port || []).join(",");
          base.wireguard_local_text = (n.wireguard_local_address || []).join(",");
          base.wireguard_reserved_text = (n.wireguard_reserved || []).join(",");
        }
        this.nodeModal = base;
      },
      doSaveNode: function () {
        var self = this, nm = Object.assign({}, this.nodeModal);
        delete nm._showPwd;
        if (nm.type === "chain") {
          if (!nm.dialer_proxy || !nm.chain_exit_node) { this.toast(this.t("请选择前置入口节点和落地出口节点", "Select both entry and exit nodes")); return; }
          if (nm.dialer_proxy === nm.chain_exit_node) { this.toast(this.t("前置节点和出口节点不能相同", "Entry and exit nodes must be different")); return; }
          nm.address = ""; nm.port = ""; nm.tls = "0"; nm.tls_fragment = "0";
        } else {
          if (!nm.address || !nm.port) { this.toast(this.t("请填写地址和端口", "Address and port required")); return; }
          nm.chain_exit_node = "";
        }
        nm.tls_alpn = (nm.tls_alpn_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        nm.hysteria_hopping_port = (nm.hysteria_hopping_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        nm.wireguard_local_address = (nm.wireguard_local_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        nm.wireguard_reserved = (nm.wireguard_reserved_text || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        if (nm.type === "socks" || nm.type === "shadowsocks" || nm.type === "wireguard") nm.tls = "0";
        if (nm.type === "hysteria2") nm.tls = "1";
        if (nm.dialer_proxy) nm.tls_fragment = "0";
        this.callRpc("save_node", nm).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.nodeModal = null;
          self.toast(r && r.hot ? self.t("节点已热更新（无重启）", "Node hot-updated (no restart)") : self.t("节点已保存", "Node saved"));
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
        }).catch(function (e) {
          self.toast((e && e.message) || self.t("订阅更新失败，请查看 XRoute 日志", "Subscription update failed, check XRoute log"));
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
        this.callRpc("save_dns_adv", f).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.toast(self.t("路由与 DNS 设置已保存", "Routing & DNS saved") + self.applyModeHint(r && r.apply_mode));
          self.loadAll();
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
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
        var autoLbl = (r.label || "").trim();
        if (!autoLbl) {
          if (r.outbound === "direct-out") autoLbl = self.t("自定义直连", "Custom Direct");
          else if (r.outbound === "block-out") autoLbl = self.t("自定义拦截", "Custom Block");
          else if (r.outbound === "proxy-out" || r.outbound === "auto") autoLbl = self.t("自定义代理", "Custom Proxy");
          else autoLbl = self.t("专属节点规则", "Dedicated Node Rule");
        }
        this.callRpc("save_rule", {
          id: r.id || "", label: autoLbl, enabled: r.enabled, engine: r.engine,
          outbound: r.outbound, dns_server: r.dns_server, dns_fallback: r.dns_fallback,
          dns_expected_geoip: (r.expGeoText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          domains: (r.domainsText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          geosite: (r.geositeText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          geoip: (r.geoipText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          ip_cidr: (r.cidrText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          port: (r.portText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          network: r.network || "",
          protocol: (r.protoText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean)
        }).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.ruleModal = null;
          self.toast(self.t("分流规则已保存", "Routing rule saved") + self.applyModeHint(r && r.apply_mode));
          self.loadAll();
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
      },
      doSaveControl: function () {
        var self = this;
        this.callRpc("save_control", this.ctrlForm).then(function (r) {
          if (r && r.ok === false) { self.toast(r.error || self.t("保存失败", "Save failed")); return; }
          self.toast(self.t("接口与默认策略已保存", "Access control saved"));
          self.loadAll();
        }).catch(function () { self.toast(self.t("保存失败", "Save failed")); });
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
        if (reqSource === "unmatched") {
          this.callRpc("dns_unmatched_list", {}).then(function (r) {
            if (reqSource !== self.logSource) return;
            self.unmatchedFallback = (r && r.fallback_server) ? r.fallback_server : "";
            self.unmatchedCounts = (r && r.counts) ? r.counts : { fallback: 0, proxy: 0, direct: 0, all: 0 };
            self.unmatchedItems = (r && Array.isArray(r.items)) ? r.items : [];
          }).catch(function () {}).finally(function () { self._loadingLogs = false; });
          return;
        }
        this.callRpc("get_logs", { type: reqSource }).then(function (r) {
          if (reqSource !== self.logSource) return;
          self.logText = (r && r.content) ? r.content : "";
          if (self.logAutoScroll) self.scrollLogsBottom();
        }).catch(function () {}).finally(function () { self._loadingLogs = false; });
      },
      applyHotRule: function (domain, action) {
        var self = this;
        this.$set(this.unmatchedBusy, domain, true);
        this.callRpc("hot_rule_add", { domain: domain, action: action }).then(function (r) {
          if (r && r.result) {
            for (var i = 0; i < self.unmatchedItems.length; i++) {
              if (self.unmatchedItems[i].domain === domain) {
                self.$set(self.unmatchedItems[i], "assigned", action);
                break;
              }
            }
            var lbl = action === "direct" ? self.t("直连", "Direct") : (action === "proxy" ? self.t("代理", "Proxy") : self.t("阻断", "Block"));
            var mode = (r && r.apply_mode) || (r && r.hot ? "hot" : "full");
            self.toast(domain + " → " + lbl + self.applyModeHint(mode));
          }
        }).catch(function () {}).finally(function () {
          self.$set(self.unmatchedBusy, domain, false);
        });
      }
    },
    render: function (h) {
      var self = this;
      if (this.loading && !this.state) {
        return h("div", { class: "xrgl-wrap" }, [
          h("gl-title", { props: { title: "XRoute (Xray-Core)" } }),
          h("gl-card", [h("div", { style: { padding: "24px", textAlign: "center" } }, this.t("正在加载配置...", "Loading..."))])
        ]);
      }

      var st = this.state || {}, rt = st.runtime || {}, md = st.mode || {}, cfg = st.config || {}, ft = st.features || {};
      var isForcedGlobal = !!md.forced_global, effMode = md.effective_mode || "proxy", isGlobal = effMode === "global";

      var sw = function (checked, onToggle, disabled) {
        return h("button", {
          class: "xrgl-switch" + (checked ? " on" : ""),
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
        return h("div", { class: "xrgl-form-ctl", style: { flexDirection: "column", alignItems: "stretch", gap: "6px" } }, [
          selected.length ? h("div", { class: "xrgl-row", style: { gap: "4px" } }, selected.map(function (tag) {
            return h("span", { class: "xrgl-tag" }, [
              h("span", tag),
              h("span", { class: "xrgl-tag-x", on: { click: function () { targetObj[fieldKey] = toggleTagVal(targetObj[fieldKey], tag); } } }, "×")
            ]);
          })) : null,
          h("div", { class: "xrgl-row", style: { flexWrap: "nowrap" } }, [
            h("select", {
              class: "xrgl-select",
              style: { width: "175px", flexShrink: 0 },
              domProps: { value: "" },
              on: { change: function (e) { if (e.target.value) targetObj[fieldKey] = addTagVal(targetObj[fieldKey], e.target.value); e.target.value = ""; } }
            }, optgroups),
            h("input", {
              class: "xrgl-input",
              style: { flex: 1 },
              attrs: { placeholder: placeholder },
              domProps: { value: curStr },
              on: { input: function (e) { targetObj[fieldKey] = e.target.value; } }
            })
          ]),
          h("div", { class: "xrgl-pick-pills" }, quickList.map(function (tag) {
            var on = selected.indexOf(tag) >= 0;
            return h("span", {
              class: "xrgl-pick-pill" + (on ? " on" : ""),
              on: { click: function () { targetObj[fieldKey] = toggleTagVal(targetObj[fieldKey], tag); } }
            }, (on ? "✓ " : "+ ") + tag);
          }))
        ]);
      };

      /* Card 1 (Left): Unified Proxy Control Center (pixel-aligned 2x2 grid) */
      var curNodeObj = null;
      (st.nodes || []).forEach(function (n) { if (n.id === cfg.main_node) curNodeObj = n; });
      var activeLbl = this.nodeMap[cfg.main_node] || this.t("无", "None");
      var activeShort = curNodeObj ? (curNodeObj.label || activeLbl) : activeLbl;
      var isBalActive = !!(cfg.balancer_strategy && cfg.balancer_strategy !== "disabled");
      var balDirty = ((this.basicForm.balancer_strategy || "disabled") !== (cfg.balancer_strategy || "disabled"));
      if (cfg.proxy_nodes && cfg.proxy_nodes.length > 1 && cfg.balancer_strategy && cfg.balancer_strategy !== "disabled") {
        activeLbl += " (+" + (cfg.proxy_nodes.length - 1) + ")";
        activeShort += " (+" + (cfg.proxy_nodes.length - 1) + ")";
      }
      var procTip = (rt.pid > 0 ? ("PID: " + rt.pid) : "") + (rt.user ? (" · User: " + rt.user) : "");
      var fmtVer = function (v) {
        if (!v) return self.t("未找到", "missing");
        var s = String(v);
        return /^\d{8}/.test(s) ? (s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8)) : s;
      };
      var modeDirty = ((this.selMode === "global") !== isGlobal);
      var regionDirty = (!isGlobal && this.selMode !== "global" && this.selRegion !== (cfg.routing_preset || "china"));
      var applyModeOrRegion = function () {
        if (modeDirty) {
          self.doSwitchMode();
        } else if (!isForcedGlobal && self.selMode !== "global") {
          self.openPresetConfirm();
        }
      };

      var rowBoxStyle = {
        display: "flex", alignItems: "center", gap: "8px",
        padding: "6px 10px", borderRadius: "8px", minWidth: 0,
        background: "rgba(128,128,128,0.045)",
        border: "1px solid var(--border-color, rgba(128,128,128,0.14))"
      };

      var leftCard = h("div", { class: "xrgl-card", style: { gap: "8px", padding: "10px 12px" } }, [
        h("div", { class: "xrgl-card-head", style: { marginBottom: "0", paddingBottom: "7px", minHeight: "34px", boxSizing: "border-box" } }, [
          h("div", { class: "xrgl-row", style: { gap: "7px", minWidth: 0 } }, [
            h("span", { style: { display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12.5px", fontWeight: 600, color: rt.running ? "var(--success, #009688)" : "var(--error, #dc2626)", whiteSpace: "nowrap" }, attrs: { title: procTip } }, [
              h("span", { class: "xrgl-dot" + (rt.running ? " live" : "") }),
              rt.running ? this.t("运行中", "Running") : this.t("未运行", "Stopped")
            ]),
            h("span", { style: { fontSize: "11.5px", color: "var(--text-weak, #64748b)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, attrs: { title: procTip } }, [
              ft.version ? ("v" + ft.version) : "",
              rt.pid > 0 ? (" · " + (rt.rss_mb || 0) + " MB") : "",
              rt.dns_guard_active ? " · DNS-Guard" : ""
            ].join(""))
          ]),
          h("div", { class: "xrgl-row", style: { gap: "5px", flexShrink: 0 } }, [
            h("button", {
              class: "xrgl-btn sm " + (cfg.enabled === "1" ? "danger" : "success"),
              attrs: { disabled: this.busyAction },
              on: { click: function () { self.doService(cfg.enabled === "1" ? "stop" : "start"); } }
            }, cfg.enabled === "1" ? this.t("停止", "Stop") : this.t("启动", "Start")),
            h("button", { class: "xrgl-btn sm", attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("reload"); } } }, this.t("重载", "Reload")),
            ft.xr_has_conntrack ? h("button", { class: "xrgl-btn ghost sm", attrs: { title: this.t("清空连接跟踪表", "Flush Conntrack") }, on: { click: function () { self.callRpc("conntrack_flush").then(function (r) { if (r && (r.result === false || r.ok === false)) self.toast(r.error || self.t("清空连接跟踪表失败", "Failed to flush conntrack")); else self.toast(self.t("已清空连接跟踪表", "Conntrack flushed")); }).catch(function () { self.toast(self.t("清空连接跟踪表失败", "Failed to flush conntrack")); }); } } }, this.t("清 CT", "CT")) : null
          ])
        ]),
        (ft.mem_total_mb && ft.mem_total_mb <= 128) ? h("div", { style: { fontSize: "11px", color: "var(--warning, #bf8700)" } }, this.t("低内存 (" + ft.mem_total_mb + "MB)：建议配置 GOMEMLIMIT", "Low RAM: set GOMEMLIMIT")) : null,

        /* Top Row (matches Right Card GeoIP/GeoSite row): Mode + Region + Apply */
        h("div", { style: Object.assign({}, rowBoxStyle, { justifyContent: "space-between", minHeight: "36px", boxSizing: "border-box" }) }, [
          h("div", { style: { display: "inline-flex", flexShrink: 0, height: "28px", boxSizing: "border-box", gap: "2px", padding: "2px", borderRadius: "6px", background: "rgba(128,128,128,0.12)" } }, [
            h("button", {
              class: "xrgl-btn sm",
              style: this.selMode !== "global"
                ? { height: "24px", lineHeight: "20px", background: "var(--card-bg, #fff)", color: "var(--primary, #5272f7)", borderColor: "transparent", boxShadow: "0 1px 2px rgba(0,0,0,0.08)", fontWeight: 600, padding: "0 10px", fontSize: "12px" }
                : { height: "24px", lineHeight: "20px", background: "transparent", borderColor: "transparent", color: "var(--text-weak, #64748b)", padding: "0 10px", fontSize: "12px" },
              attrs: { disabled: isForcedGlobal },
              on: { click: function () { if (!isForcedGlobal) self.selMode = "proxy"; } }
            }, this.t("分流代理", "Proxy")),
            h("button", {
              class: "xrgl-btn sm",
              style: this.selMode === "global"
                ? { height: "24px", lineHeight: "20px", background: "var(--card-bg, #fff)", color: "var(--primary, #5272f7)", borderColor: "transparent", boxShadow: "0 1px 2px rgba(0,0,0,0.08)", fontWeight: 600, padding: "0 10px", fontSize: "12px" }
                : { height: "24px", lineHeight: "20px", background: "transparent", borderColor: "transparent", color: "var(--text-weak, #64748b)", padding: "0 10px", fontSize: "12px" },
              on: { click: function () { self.selMode = "global"; } }
            }, this.t("全局", "Global"))
          ]),
          h("div", { class: "xrgl-row", style: { gap: "6px", flexWrap: "nowrap", flexShrink: 0 } }, [
            h("span", { style: { fontSize: "12px", color: "var(--text-weak, #64748b)", whiteSpace: "nowrap", width: "50px", textAlign: "right" } }, this.t("地区设置", "Region")),
            isForcedGlobal
              ? h("span", { style: { width: "148px", fontSize: "12px", color: "var(--warning, #bf8700)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, this.t("需更新规则库", "Update GeoData"))
              : (this.selMode === "global"
                ? h("span", { style: { width: "148px", fontSize: "12px", color: "var(--text-weak, #64748b)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, modeDirty ? this.t("点应用切全局", "Click Apply") : this.t("全局模式", "Global Mode"))
                : h("select", { class: "xrgl-select", style: { width: "148px", height: "28px", boxSizing: "border-box", padding: "0 8px", fontSize: "12px", background: "var(--card-bg, #fff)" }, domProps: { value: this.selRegion }, on: { change: function (e) { self.selRegion = e.target.value; } } },
                  REGIONS.map(function (r) { return h("option", { attrs: { value: r[0] } }, r[1]); }))),
            h("button", {
              class: "xrgl-btn sm" + ((modeDirty || regionDirty) ? " primary" : ""),
              style: { flexShrink: 0, width: "52px", height: "28px", boxSizing: "border-box", padding: "0", justifyContent: "center", fontSize: "12px", background: (modeDirty || regionDirty) ? "" : "var(--card-bg, #fff)" },
              attrs: { disabled: isForcedGlobal && !modeDirty },
              on: { click: applyModeOrRegion }
            }, this.t("应用", "Apply"))
          ])
        ]),

        /* Bottom Row (matches Right Card Latency/Exit row): Active Node + Balancer + Save */
        h("div", { style: Object.assign({}, rowBoxStyle, { justifyContent: "space-between", flex: 1, minHeight: "44px", boxSizing: "border-box" }) }, [
          h("div", {
            class: "xrgl-row",
            style: { flex: 1, minWidth: 0, gap: "7px", flexWrap: "nowrap", cursor: cfg.main_node ? "pointer" : "default" },
            attrs: { title: activeLbl + (cfg.main_node ? this.t("（点击定位）", " (click to locate)") : "") },
            on: {
              click: function () {
                if (!cfg.main_node || !st.nodes) return;
                for (var i = 0; i < st.nodes.length; i++) {
                  if (st.nodes[i].id === cfg.main_node) {
                    self.activeSubTab = st.nodes[i].grouphash ? ("sub_" + st.nodes[i].grouphash) : "node";
                    self.nodeSearch = "";
                    break;
                  }
                }
              }
            }
          }, [
            h("span", { style: { fontSize: "12px", color: "var(--primary, #5272f7)", fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 } }, this.t("当前节点", "Node")),
            h("strong", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, fontSize: "12.5px" } }, activeShort)
          ]),
          h("div", { class: "xrgl-row", style: { gap: "6px", flexWrap: "nowrap", flexShrink: 0 } }, [
            h("span", { style: { fontSize: "12px", color: "var(--text-weak, #64748b)", whiteSpace: "nowrap", width: "50px", textAlign: "right" } }, this.t("负载均衡", "Balancer")),
            h("select", {
              class: "xrgl-select",
              style: { width: "148px", height: "28px", boxSizing: "border-box", padding: "0 8px", fontSize: "12px", background: "var(--card-bg, #fff)" },
              domProps: { value: this.basicForm.balancer_strategy },
              on: { change: function (e) { self.basicForm.balancer_strategy = e.target.value; } }
            }, [
              h("option", { attrs: { value: "disabled" } }, this.t("禁用（主节点）", "Disabled")),
              h("option", { attrs: { value: "leastPing" } }, this.t("最低延迟", "Least Ping")),
              h("option", { attrs: { value: "roundRobin" } }, this.t("轮询", "Round Robin")),
              h("option", { attrs: { value: "random" } }, this.t("随机", "Random"))
            ]),
            h("button", {
              class: "xrgl-btn sm" + (balDirty ? " primary" : ""),
              style: { flexShrink: 0, width: "52px", height: "28px", boxSizing: "border-box", padding: "0", justifyContent: "center", fontSize: "12px", background: balDirty ? "" : "var(--card-bg, #fff)" },
              on: { click: this.doSaveBasic }
            }, this.t("应用", "Apply"))
          ])
        ])
      ]);

      /* Card 2 (Right): GeoData + Connectivity & Exit IP (matched header & row heights) */
      var latColor = function (cls) {
        if (cls === "ok") return "var(--success, #009688)";
        if (cls === "warn") return "var(--warning, #b7791f)";
        if (cls === "err") return "var(--error, #dc2626)";
        return "var(--text-weak, #64748b)";
      };
      var rightCard = h("div", { class: "xrgl-card", style: { gap: "8px", padding: "10px 12px" } }, [
        h("div", { class: "xrgl-card-head", style: { marginBottom: "0", paddingBottom: "7px", minHeight: "34px", boxSizing: "border-box" } }, [
          h("span", this.t("规则库与连通性", "GeoData & Connectivity")),
          h("button", { class: "xrgl-btn primary sm", attrs: { disabled: this.testingLat }, on: { click: this.doTestLatency } }, this.testingLat ? "..." : this.t("全部测试", "Test All"))
        ]),
        h("div", { class: "xrgl-geo-grid" }, [
          h("div", { class: "xrgl-geo-tile", style: { padding: "4px 9px" }, attrs: { title: (st.geoip && st.geoip.version) || "" } }, [
            h("div", { class: "xrgl-row", style: { gap: "6px", minWidth: 0 } }, [
              h("span", { style: { fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, "GeoIP"),
              h("span", { style: { fontSize: "12px", fontWeight: 600, color: (st.geoip && st.geoip.version) ? "var(--success, #009688)" : "var(--error, #dc2626)", fontVariantNumeric: "tabular-nums" } }, fmtVer(st.geoip && st.geoip.version))
            ]),
            h("button", { class: "xrgl-btn sm", style: { padding: "2px 7px", fontSize: "11.5px" }, attrs: { disabled: !!this.updatingRes.geoip }, on: { click: function () { self.doUpdateRes("geoip"); } } }, this.updatingRes.geoip ? "..." : this.t("更新", "Update"))
          ]),
          h("div", { class: "xrgl-geo-tile", style: { padding: "4px 9px" }, attrs: { title: (st.geosite && st.geosite.version) || "" } }, [
            h("div", { class: "xrgl-row", style: { gap: "6px", minWidth: 0 } }, [
              h("span", { style: { fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, "GeoSite"),
              h("span", { style: { fontSize: "12px", fontWeight: 600, color: (st.geosite && st.geosite.version) ? "var(--success, #009688)" : "var(--error, #dc2626)", fontVariantNumeric: "tabular-nums" } }, fmtVer(st.geosite && st.geosite.version))
            ]),
            h("button", { class: "xrgl-btn sm", style: { padding: "2px 7px", fontSize: "11.5px" }, attrs: { disabled: !!this.updatingRes.geosite }, on: { click: function () { self.doUpdateRes("geosite"); } } }, this.updatingRes.geosite ? "..." : this.t("更新", "Update"))
          ])
        ]),
        h("div", { class: "xrgl-lat-grid", style: { marginTop: "auto" } }, [
          h("div", { class: "xrgl-lat-tile clickable", style: { padding: "5px 9px" }, attrs: { title: this.t("点击测试百度连通性", "Click to test Baidu latency") }, on: { click: function () { self.testSingleLatency("baidu"); } } }, [
            h("span", { class: "xrgl-lat-lbl" }, this.t("百度 (直连)", "BaiDu")),
            h("span", { class: "xrgl-lat-val", style: { color: latColor(this.latBaidu.cls) } }, this.latBaidu.txt === "-" ? this.t("点击测试", "Test") : this.latBaidu.txt)
          ]),
          h("div", { class: "xrgl-lat-tile clickable", style: { padding: "5px 9px" }, attrs: { title: this.t("点击测试 Google 连通性", "Click to test Google latency") }, on: { click: function () { self.testSingleLatency("google"); } } }, [
            h("span", { class: "xrgl-lat-lbl" }, this.t("Google (代理)", "Google")),
            h("span", { class: "xrgl-lat-val", style: { color: latColor(this.latGoogle.cls) } }, this.latGoogle.txt === "-" ? this.t("点击测试", "Test") : this.latGoogle.txt)
          ]),
          h("div", { class: "xrgl-lat-tile clickable", style: { padding: "5px 9px" }, attrs: { title: this.exitIp.tip || this.t("点击刷新代理出口 IP", "Click to refresh Exit IP") }, on: { click: this.refreshExitIp } }, [
            h("span", { class: "xrgl-lat-lbl" }, this.t("代理出口", "Exit IP")),
            h("span", { class: "xrgl-lat-val", style: { color: latColor(this.exitIp.cls) } }, this.exitIp.txt === "-" ? this.t("点击获取", "Check") : this.exitIp.txt)
          ])
        ])
      ]);

      /* Full-width Balancer Pool Bar (only shown when load balancing is enabled; click × auto-saves!) */
      var poolBar = isBalActive ? h("div", { class: "xrgl-card", style: { padding: "8px 14px", marginBottom: "12px", flexDirection: "row", alignItems: "center", gap: "10px", flexWrap: "wrap" } }, [
        h("span", { style: { fontSize: "12px", fontWeight: 600, color: "var(--primary, #5272f7)", whiteSpace: "nowrap" } }, this.t("负载均衡池 (" + this.basicForm.proxy_nodes.length + ")", "Balancer Pool (" + this.basicForm.proxy_nodes.length + ")")),
        h("div", { class: "xrgl-row", style: { flex: 1, gap: "5px", maxHeight: "68px", overflowY: "auto" } },
          this.basicForm.proxy_nodes.length ? this.basicForm.proxy_nodes.map(function (nid, idx) {
            var canRemove = self.basicForm.proxy_nodes.length > 1;
            return h("span", { class: "xrgl-tag" }, [
              h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, (idx === 0 ? "★ " : "") + (self.nodeMap[nid] || nid)),
              canRemove ? h("span", { class: "xrgl-tag-x", attrs: { title: self.t("移出负载均衡池", "Remove from pool") }, on: { click: function () { self.basicForm.proxy_nodes.splice(idx, 1); self.doSaveBasic(); } } }, "×") : null
            ]);
          }) : [h("span", { style: { fontSize: "12px", opacity: 0.65 } }, this.t("请在下方节点列表点击「添加并切换」加入节点", "Click 'Add & Switch' on nodes below"))])
      ]) : null;

      /* Nodes & Subscriptions Sub-tabs */
      var curSubMeta = null;
      this.subTabs.forEach(function (t) { if (self.activeSubTab === "sub_" + t.hash) curSubMeta = t; });
      var manualNodeCnt = (st.nodes || []).filter(function (n) { return !n.grouphash; }).length;

      var subTabsBar = h("div", { class: "xrgl-subtabs" },
        this.subTabs.map(function (t) {
          var key = "sub_" + t.hash;
          var cnt = (st.nodes || []).filter(function (n) { return n.grouphash === t.hash; }).length;
          return h("div", { class: "xrgl-subtab" + (self.activeSubTab === key ? " active" : ""), on: { click: function () { self.activeSubTab = key; } } }, t.title + " (" + cnt + ")");
        }).concat([
          h("div", { class: "xrgl-subtab" + (this.activeSubTab === "node" ? " active" : ""), on: { click: function () { self.activeSubTab = "node"; } } }, this.t("自建节点", "Manual") + (manualNodeCnt ? (" (" + manualNodeCnt + ")") : "")),
          h("div", { class: "xrgl-subtab" + (this.activeSubTab === "settings" ? " active" : ""), on: { click: function () { self.activeSubTab = "settings"; } } }, this.t("订阅设置", "Subscriptions"))
        ])
      );

      var hours = [];
      for (var hr = 0; hr < 24; hr++) hours.push(h("option", { attrs: { value: String(hr) } }, hr + ":00"));

      var subPanel = this.activeSubTab === "settings"
        ? h("div", { class: "xrgl-card" }, [
          h("div", { class: "xrgl-form-row" }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("自动更新", "Auto Update")),
            h("div", { class: "xrgl-form-ctl" }, [
              sw(this.subForm.auto_update === "1", function (v) { self.subForm.auto_update = v ? "1" : "0"; }),
              this.subForm.auto_update === "1" ? h("select", { class: "xrgl-select", style: { width: "100px" }, domProps: { value: this.subForm.auto_update_time }, on: { change: function (e) { self.subForm.auto_update_time = e.target.value; } } }, hours) : null,
              h("span", { style: { fontSize: "12px", opacity: 0.72 } }, this.t("同时自动更新节点订阅与 GeoData", "Auto update subscriptions & GeoData"))
            ])
          ]),
          h("div", { class: "xrgl-form-row" }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("通过代理更新", "Update via Proxy")),
            h("div", { class: "xrgl-form-ctl" }, [
              sw(this.subForm.update_via_proxy === "1", function (v) { self.subForm.update_via_proxy = v ? "1" : "0"; })
            ])
          ]),
          h("div", { class: "xrgl-form-row top" }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("订阅链接", "Subscription URLs")),
            h("div", { class: "xrgl-form-ctl" }, [
              h("textarea", { class: "xrgl-textarea", attrs: { rows: 3, placeholder: "https://example.com/sub#MySub" }, domProps: { value: this.subForm.urlsText }, on: { input: function (e) { self.subForm.urlsText = e.target.value; } } })
            ])
          ]),
          h("div", { class: "xrgl-form-row" }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("节点过滤", "Filter Nodes")),
            h("div", { class: "xrgl-form-ctl" }, [
              h("select", { class: "xrgl-select", style: { width: "140px" }, domProps: { value: this.subForm.filter_nodes }, on: { change: function (e) { self.subForm.filter_nodes = e.target.value; } } }, [
                h("option", { attrs: { value: "disabled" } }, this.t("禁用", "Disable")),
                h("option", { attrs: { value: "blacklist" } }, this.t("黑名单", "Blacklist")),
                h("option", { attrs: { value: "whitelist" } }, this.t("白名单", "Whitelist"))
              ]),
              this.subForm.filter_nodes !== "disabled" ? h("input", { class: "xrgl-input", style: { flex: 1 }, attrs: { placeholder: this.t("正则关键词，逗号分隔", "Regex keywords, comma-separated") }, domProps: { value: this.subForm.keywordsText.replace(/\n/g, ",") }, on: { input: function (e) { self.subForm.keywordsText = e.target.value.replace(/,/g, "\n"); } } }) : null
            ])
          ]),
          h("div", { class: "xrgl-form-row" }, [
            h("span", { class: "xrgl-form-lbl" }, "User-Agent"),
            h("div", { class: "xrgl-form-ctl" }, [
              h("input", { class: "xrgl-input", style: { flex: 1 }, attrs: { placeholder: "Wget/1.21 (XRoute, like v2rayN)" }, domProps: { value: this.subForm.user_agent }, on: { input: function (e) { self.subForm.user_agent = e.target.value; } } }),
              h("select", { class: "xrgl-select", style: { width: "150px" }, domProps: { value: this.subForm.packet_encoding }, on: { change: function (e) { self.subForm.packet_encoding = e.target.value; } } }, [
                h("option", { attrs: { value: "xudp" } }, "Xudp (Xray)"),
                h("option", { attrs: { value: "" } }, this.t("无", "none"))
              ])
            ])
          ]),
          h("div", { class: "xrgl-row", style: { marginTop: "6px" } }, [
            h("button", { class: "xrgl-btn primary", on: { click: this.doSaveSub } }, this.t("保存当前设置", "Save Settings")),
            h("button", { class: "xrgl-btn success", on: { click: this.doUpdateSubs } }, this.t("更新订阅节点", "Update Subscriptions")),
            this.subTabs.length ? h("button", { class: "xrgl-btn", on: { click: this.openAllSubQrs } }, this.t("订阅链接二维码", "Subscription QR Codes")) : null,
            h("button", { class: "xrgl-btn danger", on: { click: function () { self.callRpc("remove_sub_nodes").then(function (r) { if (r && r.ok === false) { self.toast(r.error || self.t("清空失败", "Remove failed")); return; } self.toast(self.t("已清空订阅节点", "Subscription nodes removed")); self.loadAll(); }).catch(function () { self.toast(self.t("清空失败", "Remove failed")); }); } } }, this.t("清空订阅节点", "Remove Sub Nodes"))
          ])
        ])
        : h("div", [
          h("div", { class: "xrgl-toolbar" }, [
            h("div", { class: "xrgl-row", style: { flex: 1 } }, [
              h("input", { class: "xrgl-input", style: { maxWidth: "260px" }, attrs: { type: "search", placeholder: this.t("按名称或地址筛选节点...", "Filter nodes...") }, domProps: { value: this.nodeSearch }, on: { input: function (e) { self.nodeSearch = e.target.value; } } }),
              h("span", { style: { fontSize: "12px", opacity: 0.75 } }, this.visibleNodes.length + " / " + this.allTabNodes.length)
            ]),
            h("div", { class: "xrgl-row" }, [
              curSubMeta ? h("button", { class: "xrgl-btn sm", on: { click: function () { self.openQr(curSubMeta.title, curSubMeta.url); } } }, this.t("订阅二维码", "Sub QR")) : null,
              this.activeSubTab === "node" ? h("button", { class: "xrgl-btn sm", on: { click: function () { self.openNodeModal(null); } } }, "+ " + this.t("添加节点", "Add Node")) : null,
              this.activeSubTab === "node" ? h("button", { class: "xrgl-btn sm", on: { click: function () { self.importModal = true; } } }, this.t("导入分享链接", "Import Links")) : null
            ])
          ]),
          h("div", { class: "xrgl-table-wrap" }, [
            h("table", { class: "xrgl-table" }, [
              h("thead", [h("tr", [
                h("th", { style: { width: "22%" } }, this.t("名称", "Label")),
                h("th", { style: { width: "100px" } }, this.t("状态", "Active")),
                h("th", { style: { width: "66px" } }, this.t("类型", "Type")),
                h("th", this.t("地址", "Address")),
                h("th", { style: { width: "68px" } }, this.t("端口", "Port")),
                h("th", { style: { width: "118px" } }, this.t("操作", "Actions"))
              ])]),
              h("tbody", this.visibleNodes.length ? this.visibleNodes.map(function (n) {
                var isCur = cfg.main_node === n.id;
                var isBalOn = !!(cfg.balancer_strategy && cfg.balancer_strategy !== "disabled");
                return h("tr", { class: isCur ? "active-row" : "" }, [
                  h("td", [h("div", { class: "xrgl-node-name", style: { maxWidth: "none" }, attrs: { title: n.label } }, n.label)]),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    isCur
                      ? h("span", { class: "xrgl-badge ok" }, "● " + self.t("当前", "Current"))
                      : h("button", { class: "xrgl-btn sm primary", on: { click: function () { self.doActivateNode(n.id); } } }, isBalOn ? self.t("添加并切换", "Add & Switch") : self.t("切换", "Switch"))
                  ]),
                  h("td", [h("span", {
                    class: "xrgl-proto",
                    style: n.type === "chain" ? { background: "rgba(139,92,246,0.14)", color: "#7c3aed", borderColor: "rgba(139,92,246,0.32)" } : {}
                  }, n.type === "shadowsocks" ? "SS" : (n.type === "hysteria2" ? "HY2" : (n.type === "chain" ? "CHAIN" : (n.type || "NODE"))))]),
                  h("td", [h("div", {
                    class: "xrgl-addr",
                    style: { maxWidth: "none" },
                    attrs: { title: n.type === "chain" ? ((self.nodeMap[n.dialer_proxy] || n.dialer_proxy || "?") + " → " + (self.nodeMap[n.chain_exit_node] || n.chain_exit_node || "?")) : n.address }
                  }, n.type === "chain" ? ((self.nodeMap[n.dialer_proxy] || n.dialer_proxy || "?") + " → " + (self.nodeMap[n.chain_exit_node] || n.chain_exit_node || "?")) : n.address)]),
                  h("td", { style: { fontVariantNumeric: "tabular-nums" } }, n.type === "chain" ? "-" : n.port),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    n.type !== "chain" ? h("button", { class: "xrgl-btn ghost sm", on: { click: function () { var link = buildShareLink(n); if (!link) self.toast(self.t("该节点类型暂不支持二维码", "QR not supported")); else self.openQr(n.label, link); } } }, self.t("二维码", "QR")) : null,
                    h("button", { class: "xrgl-btn ghost sm", on: { click: function () { self.openNodeModal(n); } } }, self.t("编辑", "Edit")),
                    self.activeSubTab === "node" ? h("button", { class: "xrgl-btn ghost danger sm", on: { click: function () { self.callRpc("delete_node", { id: n.id }).then(function (r) { if (r && r.ok === false) { self.toast(r.error || self.t("删除失败", "Delete failed")); return; } self.toast(r && r.hot ? self.t("节点已热删除（无重启）", "Node hot-removed") : self.t("节点已删除", "Node deleted")); self.loadAll(); }).catch(function () { self.toast(self.t("删除失败", "Delete failed")); }); } } }, self.t("删除", "Del")) : null
                  ])
                ]);
              }) : [h("tr", [h("td", { attrs: { colspan: 6 }, class: "xrgl-empty" }, this.t("暂无节点", "No nodes"))])])
            ])
          ])
        ]);

      var homeView = h("div", [
        h("div", { class: "xrgl-grid2", style: { marginBottom: isBalActive ? "10px" : "12px" } }, [leftCard, rightCard]),
        poolBar,
        subTabsBar,
        subPanel
      ]);

      /* Routing & DNS Tab — 3 semantic groups inside one clean card */
      var mkDnsTile = function (title, valKey, placeholder, presetOpts) {
        return h("div", {
          style: {
            padding: "9px 11px",
            borderRadius: "8px",
            background: "var(--card-bg, #fff)",
            border: "1px solid var(--border-color, rgba(128,128,128,0.16))",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            minWidth: 0
          }
        }, [
          h("div", { class: "xrgl-row", style: { justifyContent: "space-between", gap: "6px", flexWrap: "nowrap" } }, [
            h("span", { style: { fontSize: "12px", fontWeight: 600, color: "var(--text-regular, inherit)", whiteSpace: "nowrap" } }, title),
            h("select", {
              style: {
                fontSize: "11.5px", color: "var(--primary, #5272f7)", background: "transparent",
                border: "none", outline: "none", cursor: "pointer", padding: "0 2px", textAlign: "right", maxWidth: "100px"
              },
              domProps: { value: "__" },
              on: { change: function (e) { if (e.target.value !== "__") self.dnsForm[valKey] = e.target.value; e.target.value = "__"; } }
            }, [h("option", { attrs: { value: "__" } }, self.t("快速预设", "Preset"))].concat(
              presetOpts.map(function (o) { return h("option", { attrs: { value: o[0] } }, o[1]); })
            ))
          ]),
          h("input", {
            class: "xrgl-input",
            style: { fontSize: "12.5px", padding: "5px 8px" },
            attrs: { placeholder: placeholder },
            domProps: { value: self.dnsForm[valKey] },
            on: { input: function (e) { self.dnsForm[valKey] = e.target.value; } }
          })
        ]);
      };
      var mkToggleCell = function (checked, label, tip, onChange) {
        return h("label", {
          style: { display: "inline-flex", alignItems: "center", gap: "7px", cursor: "pointer", fontSize: "12.5px", userSelect: "none", whiteSpace: "nowrap" },
          attrs: { title: tip || "" }
        }, [
          sw(checked, onChange),
          h("span", label)
        ]);
      };
      var grpBoxStyle = {
        display: "flex", flexDirection: "column", gap: "10px",
        padding: "11px 14px", borderRadius: "8px",
        background: "rgba(128,128,128,0.038)",
        border: "1px solid var(--border-color, rgba(128,128,128,0.13))"
      };
      var grpTitleStyle = { fontSize: "12px", fontWeight: 600, color: "var(--text-weak, #64748b)", letterSpacing: "0.2px" };

      var routingView = h("div", [
        isGlobal ? h("div", { class: "xrgl-alert" }, this.t("当前为全局模式：所有非局域网流量均使用内置全局配置，请在首页切换为代理模式以编辑分流规则。", "Global Mode is active: switch to Proxy Mode on Home to edit routing rules.")) : null,
        !isGlobal ? h("div", { class: "xrgl-card", style: { marginBottom: "14px", padding: "12px 16px" } }, [
          h("div", { class: "xrgl-row" }, [
            h("strong", { style: { fontSize: "13px", whiteSpace: "nowrap" } }, this.t("分流与 IP 查询：", "Routing & IP Lookup:")),
            h("input", {
              class: "xrgl-input", style: { flex: 1, minWidth: "180px", maxWidth: "340px" },
              attrs: { placeholder: "https://www.google.com/ or 114.114.114.114" },
              domProps: { value: this.lookupInput },
              on: { input: function (e) { self.lookupInput = e.target.value; }, keydown: function (e) { if (e.key === "Enter") self.doLookup("match"); } }
            }),
            h("button", { class: "xrgl-btn primary sm", on: { click: function () { self.doLookup("match"); } } }, this.t("匹配规则", "Match Rules")),
            h("button", { class: "xrgl-btn sm", on: { click: function () { self.doLookup("direct_dns"); } } }, this.t("直连 DNS 查询 IP", "Direct DNS Lookup")),
            h("button", { class: "xrgl-btn sm", on: { click: function () { self.doLookup("proxy_dns"); } } }, this.t("代理 DNS 查询 IP", "Proxy DNS Lookup"))
          ]),
          this.lookupLines.length ? h("div", { style: { fontSize: "12.5px", lineHeight: 1.65 } }, this.lookupLines.map(function (l) { return h("div", l); })) : null
        ]) : null,
        h("div", { class: "xrgl-card", style: { marginBottom: "14px", gap: "12px", padding: "14px 16px" } }, [
          h("div", { class: "xrgl-card-head", style: { marginBottom: "0", paddingBottom: "10px" } }, [
            h("span", this.t("DNS 与网络设置", "DNS & Network Settings")),
            h("button", { class: "xrgl-btn primary sm", attrs: { disabled: isGlobal }, on: { click: this.doSaveDnsAdv } }, this.t("保存并应用", "Save & Apply"))
          ]),

          /* Group 1: DNS Resolution */
          h("div", { style: grpBoxStyle }, [
            h("div", { class: "xrgl-row", style: { justifyContent: "space-between", gap: "12px", flexWrap: "wrap" } }, [
              h("span", { style: grpTitleStyle }, this.t("DNS 解析", "DNS Resolution")),
              h("div", { class: "xrgl-row", style: { gap: "16px", flexWrap: "wrap" } }, [
                mkToggleCell(this.dnsForm.dns_redirect === "1", this.t("DNS 劫持", "DNS Redirect"), this.t("将局域网 DNS 请求统一交由 Xray 分流解析", "Redirect LAN DNS queries to Xray"), function (v) { self.dnsForm.dns_redirect = v ? "1" : "0"; }),
                mkToggleCell(this.dnsForm.proxy_dns_ipv4_only === "1", this.t("代理 DNS 仅解析 IPv4", "Proxy DNS IPv4 Only"), this.t("代理域名只返回 A 记录，避免境外节点无 IPv6 导致超时", "Return IPv4 only for proxy domains"), function (v) { self.dnsForm.proxy_dns_ipv4_only = v ? "1" : "0"; })
              ])
            ]),
            h("div", { class: "xrgl-grid-3c", style: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" } }, [
              mkDnsTile(this.t("直连 DNS (ECS)", "Direct DNS (ECS)"), "direct_dns", this.t("留空自动使用 WAN DNS", "Empty = Auto WAN"), [
                ["", this.t("自动 WAN DNS", "Auto WAN DNS")],
                ["223.5.5.5", "Aliyun 223.5.5.5"],
                ["https://223.5.5.5/dns-query", "Aliyun DoH"],
                ["119.29.29.29", "DNSPod 119.29.29.29"],
                ["https://1.12.12.12/dns-query", "DNSPod DoH"]
              ]),
              mkDnsTile(this.t("代理 DNS (无ECS)", "Proxy DNS (No ECS)"), "proxy_dns", "https://1.1.1.1/dns-query", [
                ["https://1.1.1.1/dns-query", "Cloudflare DoH"],
                ["https://8.8.8.8/dns-query", "Google DoH"],
                ["https://9.9.9.9/dns-query", "Quad9 DoH"],
                ["https://94.140.14.14/dns-query", "AdGuard DoH"]
              ]),
              mkDnsTile(this.t("兜底 DNS (ECS)", "Fallback DNS (ECS)"), "fallback_dns", "https://8.8.8.8/dns-query", [
                ["https://8.8.8.8/dns-query", this.t("Google DoH (白名单)", "Google DoH (Whitelist)")],
                ["https://9.9.9.11/dns-query", this.t("Quad9 ECS (白名单)", "Quad9 ECS (Whitelist)")],
                ["223.5.5.5", this.t("阿里 DNS (黑名单)", "Aliyun (Blacklist)")],
                ["", this.t("WAN DNS (黑名单)", "WAN DNS (Blacklist)")]
              ])
            ]),
            h("div", { class: "xrgl-row", style: { gap: "10px", flexWrap: "wrap", alignItems: "center" } }, [
              h("span", { style: { fontSize: "12px", color: "var(--text-weak, #64748b)", whiteSpace: "nowrap" } }, this.t("客户端子网 (ECS)", "Client Subnet (ECS)")),
              h("input", { class: "xrgl-input", style: { width: "260px", maxWidth: "100%", background: "var(--card-bg, #fff)", fontSize: "12.5px", padding: "5px 8px" }, attrs: { placeholder: this.t("留空自动获取 WAN IPv4；填 off 关闭", "Empty = Auto WAN IPv4; 'off' = Disable") }, domProps: { value: this.dnsForm.client_subnet }, on: { input: function (e) { self.dnsForm.client_subnet = e.target.value; } } }),
              h("span", { style: { flex: 1, textAlign: "center", fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, this.t("向直连/兜底 DNS 上报客户端 IP 段，便于返回就近 CDN 节点", "Send client IP subnet to Direct/Fallback DNS for optimal CDN routing"))
            ])
          ]),

          /* Group 1.5: Static Hosts (right above FakeDNS) */
          h("div", { style: grpBoxStyle }, [
            h("div", { class: "xrgl-row", style: { justifyContent: "space-between", gap: "10px", flexWrap: "wrap" } }, [
              h("div", { class: "xrgl-row", style: { gap: "10px" } }, [
                h("span", { style: grpTitleStyle }, this.t("静态 Hosts", "Static Hosts")),
                sw(this.dnsForm.static_hosts_enabled === "1", function (v) { self.dnsForm.static_hosts_enabled = v ? "1" : "0"; })
              ]),
              h("span", { style: { flex: 1, textAlign: "center", fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, this.t("每行一条：域名 IP（如 nas.home 192.168.8.10）", "One per line: domain ip (e.g. nas.home 192.168.8.10)"))
            ]),
            this.dnsForm.static_hosts_enabled === "1" ? h("textarea", {
              class: "xrgl-textarea",
              style: { background: "var(--card-bg, #fff)", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" },
              attrs: { rows: 3, placeholder: "nas.home 192.168.8.10" },
              domProps: { value: this.dnsForm.staticHostsText },
              on: { input: function (e) { self.dnsForm.staticHostsText = e.target.value; } }
            }) : null
          ]),

          /* Group 2: FakeDNS Acceleration (switch + detail all in one self-contained box) */
          h("div", {
            style: {
              display: "flex", flexDirection: "column", gap: "10px",
              padding: "11px 14px", borderRadius: "8px",
              background: this.dnsForm.fakedns_enabled === "1" ? "rgba(82,114,247,0.045)" : "rgba(128,128,128,0.038)",
              border: this.dnsForm.fakedns_enabled === "1" ? "1px solid rgba(82,114,247,0.22)" : "1px solid var(--border-color, rgba(128,128,128,0.13))"
            }
          }, [
            h("div", { class: "xrgl-row", style: { justifyContent: "space-between", gap: "10px", flexWrap: "wrap" } }, [
              h("div", { class: "xrgl-row", style: { gap: "10px" } }, [
                h("span", { style: { fontSize: "12px", fontWeight: 600, color: this.dnsForm.fakedns_enabled === "1" ? "var(--primary, #5272f7)" : "var(--text-weak, #64748b)" } }, this.t("FakeDNS 加速", "FakeDNS")),
                sw(this.dnsForm.fakedns_enabled === "1", function (v) { self.dnsForm.fakedns_enabled = v ? "1" : "0"; })
              ]),
              h("span", { style: { flex: 1, textAlign: "center", fontSize: "11.5px", color: "var(--text-weak, #64748b)" } }, this.t("命中下方范围的境外域名立即返回虚拟 IP，降低 DNS 延迟", "Instantly return virtual IPs for matched proxy domains"))
            ]),
            this.dnsForm.fakedns_enabled === "1" ? h("div", { class: "xrgl-grid-3c", style: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" } }, [
              h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, "IPv4 Pool"),
                h("input", { class: "xrgl-input", style: { background: "var(--card-bg, #fff)" }, attrs: { placeholder: "198.18.0.0/15" }, domProps: { value: this.dnsForm.fakedns_pool_v4 }, on: { input: function (e) { self.dnsForm.fakedns_pool_v4 = e.target.value; } } })
              ]),
              h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, "IPv6 Pool"),
                h("input", { class: "xrgl-input", style: { background: "var(--card-bg, #fff)" }, attrs: { placeholder: "fc00::/18" }, domProps: { value: this.dnsForm.fakedns_pool_v6 }, on: { input: function (e) { self.dnsForm.fakedns_pool_v6 = e.target.value; } } })
              ]),
              h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("映射池大小 (Pool Size)", "Pool Size")),
                h("input", { class: "xrgl-input", style: { background: "var(--card-bg, #fff)" }, attrs: { placeholder: "65535" }, domProps: { value: this.dnsForm.fakedns_pool_size }, on: { input: function (e) { self.dnsForm.fakedns_pool_size = e.target.value; } } })
              ])
            ]) : null,
            this.dnsForm.fakedns_enabled === "1" ? h("div", { class: "xrgl-grid-geo", style: { marginBottom: 0 } }, [
              h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, "FakeDNS GeoSite"),
                renderGeoPickerObj(this.dnsForm, "fakednsGeoText", this.t("例如 geolocation-!cn, gfw", "e.g. geolocation-!cn"), GEOSITE_GROUPS, ["geolocation-!cn", "gfw", "google", "youtube", "openai", "github", "telegram", "netflix"])
              ]),
              h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("FakeDNS 自定义域名（可选）", "FakeDNS Custom Domains (Optional)")),
                h("textarea", { class: "xrgl-textarea", style: { flex: 1, minHeight: "72px", background: "var(--card-bg, #fff)", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 3, placeholder: "example.com\nfull:a.example.com" }, domProps: { value: this.dnsForm.fakednsDomainsText }, on: { input: function (e) { self.dnsForm.fakednsDomainsText = e.target.value; } } })
              ])
            ]) : null
          ]),

          /* Group 3: Transparent Proxy & Network */
          h("div", { style: grpBoxStyle }, [
            h("span", { style: grpTitleStyle }, this.t("透明代理与网络", "Transparent Proxy & Network")),
            h("div", { class: "xrgl-row", style: { gap: "18px", flexWrap: "wrap", alignItems: "center" } }, [
              h("div", { class: "xrgl-row", style: { gap: "8px", flexWrap: "nowrap" } }, [
                h("span", { style: { fontSize: "12.5px", color: "var(--text-weak, #64748b)", whiteSpace: "nowrap" } }, this.t("代理协议", "Protocol")),
                h("select", { class: "xrgl-select", style: { width: "175px", background: "var(--card-bg, #fff)", padding: "4px 8px", fontSize: "12.5px" }, domProps: { value: this.dnsForm.proxy_protocol }, on: { change: function (e) { self.dnsForm.proxy_protocol = e.target.value; } } }, [
                  h("option", { attrs: { value: "tcp_udp" } }, this.t("TCP + UDP（默认）", "TCP + UDP (Default)")),
                  h("option", { attrs: { value: "tcp" } }, this.t("仅 TCP（UDP 直连）", "TCP Only (UDP Direct)"))
                ])
              ]),
              mkToggleCell(this.dnsForm.ipv6_support === "1", this.t("IPv6 代理支持", "IPv6 Proxy"), this.t("启用 IPv6 透明代理与双栈 DNS 查询", "Enable IPv6 TProxy and dual-stack DNS"), function (v) { self.dnsForm.ipv6_support = v ? "1" : "0"; }),
              mkToggleCell(this.dnsForm.proxy_router_output === "1", this.t("代理路由器本机流量", "Proxy Router Output"), this.t("接管路由器自身发出的出站流量 (OUTPUT)", "Proxy traffic originated by the router itself"), function (v) { self.dnsForm.proxy_router_output = v ? "1" : "0"; }),
              mkToggleCell(this.dnsForm.auto_flush_ct === "1", this.t("重载自动清空 CT", "Auto Flush CT"), this.t("重载服务时自动清理旧连接跟踪表", "Flush conntrack table on reload"), function (v) { self.dnsForm.auto_flush_ct = v ? "1" : "0"; })
            ])
          ])
        ]),
        (function () {
          var allRules = st.rules || [];
          var rq = (self.ruleSearch || "").trim().toLowerCase();
          var GEODATA_IDS = { rule_xray_ads: 1, rule_xray_proxy_dom: 1, rule_xray_direct_dom: 1, rule_nft_proxy_ip: 1, rule_nft_direct_ip: 1 };
          var classifyRule = function (r) {
            if (!/^rule_(nft|xray)_/.test(r.id)) return "custom";
            if (GEODATA_IDS[r.id]) return "geodata";
            return "system";
          };
          var matchSearch = function (r) {
            if (!rq) return true;
            var hay = (self.ruleLbl(r.label) + " " + r.label + " " + r.geosite.join(" ") + " " + r.domains.join(" ") + " " + r.geoip.join(" ") + " " + r.ip_cidr.join(" ") + " " + r.port.join(" ")).toLowerCase();
            return hay.indexOf(rq) >= 0;
          };
          var customRules = [], geoRules = [], sysRules = [];
          allRules.forEach(function (r) {
            if (!matchSearch(r)) return;
            var cat = classifyRule(r);
            if (cat === "custom") customRules.push(r);
            else if (cat === "geodata") geoRules.push(r);
            else sysRules.push(r);
          });
          var sysAllCnt = allRules.filter(function (r) { return classifyRule(r) === "system"; }).length;
          var sysOnCnt = allRules.filter(function (r) { return classifyRule(r) === "system" && r.enabled === "1"; }).length;
          var openEditRule = function (r, mode) {
            self.ruleModalMore = false;
            self.ruleModal = {
              mode: mode || classifyRule(r),
              id: r.id, label: r.label, enabled: r.enabled, engine: r.engine,
              outbound: r.action === "reject" ? "block-out" : r.outbound,
              dns_server: r.dns_server || "auto", dns_fallback: r.dns_fallback || "0",
              expGeoText: (r.dns_expected_geoip || []).join(","),
              domainsText: (r.domains || []).join("\n"), geositeText: (r.geosite || []).join(","),
              geoipText: (r.geoip || []).join(","), cidrText: (r.ip_cidr || []).join("\n"),
              portText: (r.port || []).join(","), network: r.network || "", protoText: (r.protocol || []).join(",")
            };
          };
          var openNewCustom = function (presetOut, presetLabel) {
            self.ruleModalMore = false;
            self.ruleModal = {
              mode: "custom",
              id: "", label: presetLabel || "", enabled: "1", engine: "xray",
              outbound: presetOut || "proxy-out", dns_server: "auto", dns_fallback: "0",
              expGeoText: "", domainsText: "", geositeText: "", geoipText: "", cidrText: "",
              portText: "", network: "", protoText: ""
            };
          };
          var renderRuleRow = function (r, mode) {
            var isPreset = /^rule_(nft|xray)_/.test(r.id);
            var allConds = [].concat(r.geosite.map(function (x) { return "geosite:" + x; }), r.domains, r.geoip.map(function (x) { return "geoip:" + x; }), r.ip_cidr, r.port.map(function (x) { return "port:" + x; }), r.protocol.map(function (x) { return "proto:" + x; }));
            var sum = allConds.slice(0, 4).join(", ") + (allConds.length > 4 ? (" (+" + (allConds.length - 4) + ")") : "");
            var isRej = r.action === "reject" || r.outbound === "block-out";
            var outTxt = isRej ? self.t("拦截", "Reject") : (r.outbound === "direct-out" ? self.t("直连", "Direct") : (r.outbound === "proxy-out" ? self.t("主代理", "Main Proxy") : (r.outbound === "auto" ? self.t("自动", "Auto") : (self.nodeMap[r.outbound] || r.outbound))));
            var outCls = isRej ? "err" : (r.outbound === "direct-out" ? "ok" : (r.outbound === "proxy-out" ? "info" : (r.outbound === "auto" ? "muted" : "purple")));
            var engBadge = h("span", { class: "xrgl-proto", style: r.engine === "nft" ? { background: "rgba(191,135,0,0.14)", color: "#9a6700", borderColor: "rgba(191,135,0,0.35)" } : {} }, r.engine === "nft" ? "NFT" : "XRAY");
            return h("tr", { class: r.enabled !== "1" ? "disabled-row" : "" }, [
              h("td", { style: { fontWeight: 500, whiteSpace: "nowrap" } }, [
                engBadge,
                " ",
                h("span", self.ruleLbl(r.label))
              ]),
              h("td", [sw(r.enabled === "1", function (v) { self.callRpc("toggle_rule", { id: r.id, enabled: v ? "1" : "0" }).then(function (res) { if (res && res.ok === false) self.toast(res.error || self.t("操作失败", "Action failed")); else { self.toast(self.t(v ? "规则已启用" : "规则已停用", v ? "Rule enabled" : "Rule disabled") + self.applyModeHint(res && res.apply_mode)); self.loadAll(); } }).catch(function () { self.toast(self.t("操作失败", "Action failed")); }); }, isGlobal)]),
              h("td", [h("div", { class: "xrgl-addr", style: { maxWidth: "320px" }, attrs: { title: allConds.join(", ") || "-" } }, sum || "-")]),
              h("td", [h("span", { class: "xrgl-badge " + outCls }, outTxt)]),
              h("td", { style: { whiteSpace: "nowrap" } }, [
                h("button", { class: "xrgl-btn ghost sm", attrs: { disabled: isGlobal }, on: { click: function () { openEditRule(r, mode); } } }, self.t("编辑", "Edit")),
                !isPreset ? h("button", { class: "xrgl-btn ghost danger sm", attrs: { disabled: isGlobal }, on: { click: function () { self.callRpc("delete_rule", { id: r.id }).then(function (res) { if (res && res.ok === false) self.toast(res.error || self.t("删除失败", "Delete failed")); else { self.toast(self.t("规则已删除", "Rule deleted") + self.applyModeHint(res && res.apply_mode)); self.loadAll(); } }).catch(function () { self.toast(self.t("删除失败", "Delete failed")); }); } } }, self.t("删除", "Del")) : null
              ])
            ]);
          };
          var renderRuleTable = function (rows, mode, emptyTxt) {
            return h("div", { class: "xrgl-table-wrap full" }, [
              h("table", { class: "xrgl-table" }, [
                h("thead", [h("tr", [
                  h("th", self.t("规则", "Rule")),
                  h("th", self.t("启用", "On")),
                  h("th", self.t("匹配内容", "Match")),
                  h("th", self.t("动作 / 出站", "Action")),
                  h("th", self.t("操作", "Actions"))
                ])]),
                h("tbody", rows.length ? rows.map(function (r) { return renderRuleRow(r, mode); }) : [
                  h("tr", [h("td", { attrs: { colspan: 5 }, class: "xrgl-empty" }, emptyTxt)])
                ])
              ])
            ]);
          };
          var sysExpanded = self.showSysRules || (!!rq && sysRules.length > 0);
          var subSecHeadStyle = {
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
            padding: "8px 12px", borderRadius: "8px",
            background: "rgba(128,128,128,0.045)",
            border: "1px solid var(--border-color, rgba(128,128,128,0.13))"
          };
          return h("div", { class: "xrgl-card", style: { gap: "12px", padding: "14px 16px" } }, [
            /* Unified Rules Card Header + Search */
            h("div", { class: "xrgl-card-head", style: { marginBottom: "0", paddingBottom: "10px", flexWrap: "wrap", gap: "10px" } }, [
              h("div", { class: "xrgl-row", style: { gap: "10px", flexWrap: "wrap" } }, [
                h("span", self.t("分流规则", "Routing Rules")),
                h("span", { style: { fontSize: "11.5px", fontWeight: 400, color: "var(--text-weak, #64748b)" } }, self.t("优先级：自定义分流 → 地区 GeoData → 底层保护", "Priority: Custom → GeoData → System"))
              ]),
              h("div", { class: "xrgl-row", style: { gap: "8px", flexWrap: "nowrap" } }, [
                h("input", {
                  class: "xrgl-input",
                  style: { width: "240px", fontSize: "12.5px", padding: "5px 9px" },
                  attrs: { type: "search", placeholder: self.t("搜索规则、域名、GeoSite...", "Search rules, domains...") },
                  domProps: { value: self.ruleSearch },
                  on: { input: function (e) { self.ruleSearch = e.target.value; } }
                }),
                h("button", {
                  class: "xrgl-btn primary sm",
                  style: { flexShrink: 0 },
                  attrs: { disabled: isGlobal },
                  on: { click: function () { openNewCustom("proxy-out", ""); } }
                }, "+ " + self.t("新增自定义规则", "Add Custom Rule"))
              ])
            ]),

            /* Section 1: My Custom Rules */
            h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } }, [
              h("div", { style: subSecHeadStyle }, [
                h("div", { class: "xrgl-row", style: { gap: "8px" } }, [
                  h("span", { style: { fontSize: "12.5px", fontWeight: 600 } }, self.t("① 我的自定义分流", "1. Custom Rules")),
                  h("span", { class: "xrgl-badge purple" }, self.t("最高优先级 · 切地区不丢失", "Top Priority · Persistent"))
                ])
              ]),
              renderRuleTable(customRules, "custom", self.t("暂无自定义规则，点击右上角新增或在「DNS 日志」中一键添加", "No custom rules yet. Click Add or quick-assign from DNS Logs."))
            ]),

            /* Section 2: Region GeoData Library */
            h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } }, [
              h("div", { style: subSecHeadStyle }, [
                h("div", { class: "xrgl-row", style: { gap: "8px" } }, [
                  h("span", { style: { fontSize: "12.5px", fontWeight: 600 } }, self.t("② 地区分流库 (GeoData)", "2. Region GeoData")),
                  h("span", { class: "xrgl-badge info" }, self.t("纯大类标签 · 切地区自动更新", "Pure GeoSite/GeoIP · Auto by Region"))
                ])
              ]),
              renderRuleTable(geoRules, "geodata", self.t("当前搜索无匹配的 GeoData 规则", "No matching GeoData rules"))
            ]),

            /* Section 3: System Protection & Fallback (collapsed by default) */
            h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } }, [
              h("div", {
                style: Object.assign({}, subSecHeadStyle, { cursor: "pointer", userSelect: "none" }),
                on: { click: function () { self.showSysRules = !self.showSysRules; } }
              }, [
                h("div", { class: "xrgl-row", style: { gap: "8px" } }, [
                  h("span", { style: { fontSize: "12.5px", fontWeight: 600 } }, (sysExpanded ? "▼ " : "▶ ") + self.t("③ 底层网络保护与兜底", "3. System Protection & Fallback")),
                  h("span", { class: "xrgl-badge muted" }, self.t("已启用 " + sysOnCnt + " / " + sysAllCnt + " 项 · 平时无需调整", sysOnCnt + " / " + sysAllCnt + " active"))
                ]),
                h("span", { style: { fontSize: "12px", color: "var(--text-weak, #64748b)" } }, sysExpanded ? self.t("点击收起", "Collapse") : self.t("点击展开", "Expand"))
              ]),
              sysExpanded ? renderRuleTable(sysRules, "system", self.t("无匹配的底层规则", "No matching system rules")) : null
            ])
          ]);
        })()
      ]);

      /* Access Control Tab */
      var accessView = h("div", [
        h("div", { class: "xrgl-card", style: { marginBottom: "14px" } }, [
          h("div", { class: "xrgl-card-head" }, [
            h("span", this.t("接口与默认策略", "Interfaces & Default Policy")),
            h("button", { class: "xrgl-btn primary sm", on: { click: this.doSaveControl } }, this.t("保存", "Save"))
          ]),
          h("div", { class: "xrgl-form-row" }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("默认局域网策略", "Default LAN Policy")),
            h("div", { class: "xrgl-form-ctl" }, [
              h("select", { class: "xrgl-select", style: { maxWidth: "320px" }, domProps: { value: this.ctrlForm.lan_proxy_mode }, on: { change: function (e) { self.ctrlForm.lan_proxy_mode = e.target.value; } } }, [
                h("option", { attrs: { value: "disabled" } }, this.t("代理所有设备（下方作为例外）", "Proxy all devices (apply exceptions below)")),
                h("option", { attrs: { value: "listed_only" } }, this.t("仅代理下方列表中的设备", "Proxy only listed devices")),
                h("option", { attrs: { value: "except_listed" } }, this.t("代理除下方列表外的所有设备", "Proxy all except listed"))
              ])
            ])
          ]),
          h("div", { class: "xrgl-form-row" }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("监听局域网接口", "Listen Interfaces")),
            h("div", { class: "xrgl-form-ctl", style: { flexDirection: "column", alignItems: "flex-start", gap: "6px" } }, [
              h("div", { class: "xrgl-pick-pills" }, (st.net_devices || []).map(function (d) {
                var on = (self.ctrlForm.listen_interfaces || []).indexOf(d) >= 0;
                return h("span", {
                  class: "xrgl-pick-pill" + (on ? " on" : ""),
                  on: {
                    click: function () {
                      var arr = (self.ctrlForm.listen_interfaces || []).slice();
                      var idx = arr.indexOf(d);
                      if (idx >= 0) arr.splice(idx, 1); else arr.push(d);
                      self.ctrlForm.listen_interfaces = arr;
                    }
                  }
                }, (on ? "✓ " : "+ ") + d);
              })),
              h("span", { class: "xrgl-hint" }, this.t("留空则监听全部局域网接口；例如仅选 br-lan 可排除访客 Wi-Fi。", "Leave empty for all LAN interfaces; e.g. select br-lan only to exclude Guest Wi-Fi."))
            ])
          ]),
          h("div", { class: "xrgl-form-row", style: { marginBottom: 0 } }, [
            h("span", { class: "xrgl-form-lbl" }, this.t("绑定出口接口", "Bind WAN Interface")),
            h("div", { class: "xrgl-form-ctl" }, [
              h("select", { class: "xrgl-select", style: { maxWidth: "240px" }, domProps: { value: this.ctrlForm.bind_interface }, on: { change: function (e) { self.ctrlForm.bind_interface = e.target.value; } } },
                [h("option", { attrs: { value: "" } }, this.t("自动（留空）", "Auto (empty)"))].concat((st.net_devices || []).map(function (d) { return h("option", { attrs: { value: d } }, d); })))
            ])
          ])
        ]),
        h("div", { class: "xrgl-card" }, [
          h("div", { class: "xrgl-card-head" }, [
            h("span", this.t("局域网设备控制", "LAN Device Control")),
            h("button", {
              class: "xrgl-btn primary sm",
              on: { click: function () { self.lanModal = { id: "", label: "", enabled: "1", target: "", mode: "bypass", outbound: "", outbound_global: "0" }; } }
            }, "+ " + this.t("添加设备规则", "Add Device"))
          ]),
          h("div", { class: "xrgl-table-wrap full" }, [
            h("table", { class: "xrgl-table" }, [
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
                  h("td", [sw(lh.enabled === "1", function (v) { self.callRpc("toggle_lan_host", { id: lh.id, enabled: v ? "1" : "0" }).then(function (res) { if (res && res.ok === false) self.toast(res.error || self.t("操作失败", "Action failed")); else self.loadAll(); }).catch(function () { self.toast(self.t("操作失败", "Action failed")); }); })]),
                  h("td", { style: { fontFamily: "Consolas, Monaco, monospace", fontSize: "12px" } }, lh.target),
                  h("td", [
                    h("div", { class: "xrgl-row", style: { gap: "6px" } }, [
                      h("span", { class: "xrgl-badge " + pi[1] }, pi[0]),
                      lh.mode === "outbound" && lh.outbound ? h("span", { style: { fontSize: "12.5px", color: "var(--text-regular, inherit)" } }, self.nodeMap[lh.outbound] || lh.outbound) : null
                    ])
                  ]),
                  h("td", [h("button", { class: "xrgl-btn ghost sm", on: { click: function () { self.doBindDhcp(lh); } } }, self.t("绑定 DHCP", "Bind DHCP"))]),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    h("button", { class: "xrgl-btn ghost sm", on: { click: function () { self.lanModal = Object.assign({}, lh); } } }, self.t("编辑", "Edit")),
                    h("button", { class: "xrgl-btn ghost danger sm", on: { click: function () { self.callRpc("delete_lan_host", { id: lh.id }).then(function (res) { if (res && res.ok === false) self.toast(res.error || self.t("删除失败", "Delete failed")); else { self.toast(self.t("设备规则已删除", "Device rule deleted")); self.loadAll(); } }).catch(function () { self.toast(self.t("删除失败", "Delete failed")); }); } } }, self.t("删除", "Del"))
                  ])
                ]);
              }) : [h("tr", [h("td", { attrs: { colspan: 6 }, class: "xrgl-empty" }, this.t("暂无局域网设备规则，点击右上角「+ 添加设备规则」创建", "No LAN device rules yet"))])])
            ])
          ])
        ])
      ]);

      /* Logs Tab */
      var isXrayLog = (this.logSource === "xray-c");
      var isHpLog = (this.logSource === "xroute");
      var isDnsLog = (this.logSource === "unmatched");
      var rawLogLines = this.logText ? this.logText.split(/\r?\n/).filter(function (l) { return l.length > 0; }) : [];
      var qLog = (this.logQuery || "").trim().toLowerCase();
      var filteredLogLines = rawLogLines.filter(function (line) {
        var low = line.toLowerCase();
        if (isXrayLog && self.xrayWarnOnly) {
          if (low.indexOf("[warning]") < 0 && low.indexOf("[error]") < 0 && low.indexOf("failed") < 0 && low.indexOf("fatal") < 0)
            return false;
        }
        if (qLog && low.indexOf(qLog) < 0) return false;
        return true;
      });
      var renderLogLine = function (line) {
        var low = line.toLowerCase();
        var cls = "xrgl-log-line" + (low.indexOf("[error]") >= 0 || low.indexOf("error]") >= 0 || low.indexOf("failed") >= 0 ? " err" : (low.indexOf("[warning]") >= 0 || low.indexOf("warn") >= 0 ? " warn" : (low.indexOf("[info]") >= 0 ? " info" : "")));
        if (!qLog) return h("div", { class: cls }, line);
        var parts = [], idx = 0, pos;
        while ((pos = low.indexOf(qLog, idx)) >= 0) {
          if (pos > idx) parts.push(line.slice(idx, pos));
          parts.push(h("mark", { class: "xrgl-log-hl" }, line.slice(pos, pos + qLog.length)));
          idx = pos + qLog.length;
        }
        if (idx < line.length) parts.push(line.slice(idx));
        return h("div", { class: cls }, parts);
      };
      var uCat = this.unmatchedCat || "fallback";
      if (uCat !== "fallback" && uCat !== "proxy" && uCat !== "direct") uCat = "fallback";
      var filteredUnmatched = (this.unmatchedItems || []).filter(function (it) {
        if ((it.category || "fallback") !== uCat) return false;
        if (!qLog) return true;
        if ((it.domain || "").toLowerCase().indexOf(qLog) >= 0) return true;
        var ips = it.ips || [];
        for (var i = 0; i < ips.length; i++) {
          if (String(ips[i]).toLowerCase().indexOf(qLog) >= 0) return true;
        }
        return false;
      });
      var logsView = h("div", [
        h("div", { class: "xrgl-card" }, [
          /* Top 3 primary log tabs */
          h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "12px", paddingBottom: "10px", borderBottom: "1px solid rgba(128,128,128,0.16)" } }, [
            h("div", { style: { display: "inline-flex", gap: "4px", padding: "3px", borderRadius: "8px", background: "rgba(128,128,128,0.09)" } }, [
              ["xray-c", this.t("Xray 日志", "Xray Log")],
              ["xroute", this.t("XRoute 日志", "XRoute Log")],
              ["unmatched", this.t("DNS 日志", "DNS Log")]
            ].map(function (it) {
              var on = self.logSource === it[0];
              return h("button", {
                class: "xrgl-btn sm" + (on ? " primary" : ""),
                style: { border: "none", borderRadius: "6px", padding: "5px 14px", fontWeight: on ? 600 : 500, background: on ? "" : "transparent", boxShadow: on ? "0 1px 3px rgba(0,0,0,0.12)" : "none" },
                on: { click: function () { if (self.logSource !== it[0]) { self.logSource = it[0]; self.logQuery = ""; self.loadLogs(); } } }
              }, it[1]);
            })),
            h("div", { class: "xrgl-row", style: { gap: "6px" } }, [
              isXrayLog ? h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12.5px", opacity: 0.9, marginRight: "4px", cursor: "pointer" } }, [
                h("span", this.t("仅警告/错误", "Warn & Error only")),
                sw(this.xrayWarnOnly, function (v) { self.xrayWarnOnly = v; })
              ]) : null,
              !isDnsLog ? h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12.5px", opacity: 0.85, marginRight: "4px" } }, [
                h("span", this.t("自动滚底", "Auto-scroll")),
                sw(this.logAutoScroll, function (v) { self.logAutoScroll = v; if (v) self.scrollLogsBottom(); })
              ]) : null,
              h("button", { class: "xrgl-btn sm", on: { click: this.loadLogs } }, this.t("刷新", "Refresh")),
              !isDnsLog ? h("button", { class: "xrgl-btn sm", on: { click: function () { self.copyText(filteredLogLines.join("\n")); } } }, this.t("复制", "Copy")) : null,
              h("button", { class: "xrgl-btn danger sm", on: { click: function () { self.callRpc("clean_log", { type: isDnsLog ? "xray-c" : self.logSource }).then(function () { self.loadLogs(); }); } } }, this.t("清空", "Clear"))
            ])
          ]),
          /* Toolbar row: DNS sub-tabs (when DNS Log) + search + count */
          h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "10px" } }, [
            isDnsLog
              ? h("div", { style: { display: "inline-flex", gap: "6px", flexWrap: "wrap" } }, [
                  ["fallback", this.t("兜底 DNS", "Fallback DNS"), (this.unmatchedCounts && this.unmatchedCounts.fallback) || 0],
                  ["proxy", this.t("代理 DNS", "Proxy DNS"), (this.unmatchedCounts && this.unmatchedCounts.proxy) || 0],
                  ["direct", this.t("直连 DNS", "Direct DNS"), (this.unmatchedCounts && this.unmatchedCounts.direct) || 0]
                ].map(function (it) {
                  var on = uCat === it[0];
                  return h("span", {
                    class: "xrgl-pick-pill" + (on ? " on" : ""),
                    style: { padding: "4px 12px", fontSize: "12.5px" },
                    on: { click: function () { self.unmatchedCat = it[0]; } }
                  }, it[1] + " · " + it[2]);
                }))
              : h("span", { class: "xrgl-badge muted" }, filteredLogLines.length + this.t(" 条记录", " entries")),
            h("div", { class: "xrgl-row", style: { gap: "8px", flex: isDnsLog ? "0 1 280px" : "1 1 260px", justifyContent: "flex-end" } }, [
              h("input", {
                class: "xrgl-input",
                style: { width: "100%", maxWidth: "280px" },
                attrs: { type: "search", placeholder: isDnsLog ? this.t("筛选域名或 IP...", "Filter domain or IP...") : this.t("搜索日志关键词...", "Search logs...") },
                domProps: { value: this.logQuery },
                on: { input: function (e) { self.logQuery = e.target.value; if (!isDnsLog && self.logAutoScroll) self.scrollLogsBottom(); } }
              })
            ])
          ]),
          /* Content area */
          isDnsLog
            ? h("div", { style: { maxHeight: "520px", overflow: "auto", border: "1px solid rgba(128,128,128,0.16)", borderRadius: "10px" } }, [
                filteredUnmatched.length
                  ? h("table", { class: "xrgl-table", style: { width: "100%", borderCollapse: "collapse", fontSize: "13px", lineHeight: "1.45" } }, [
                      h("thead", [h("tr", { style: { background: "rgba(128,128,128,0.05)", borderBottom: "1px solid rgba(128,128,128,0.14)" } }, [
                        h("th", { style: { textAlign: "left", padding: "10px 12px", fontWeight: 600, fontSize: "12px", opacity: 0.75 } }, this.t("域名（最近 5 分钟）", "Domain (Last 5 min)")),
                        h("th", { style: { textAlign: "left", padding: "10px 12px", fontWeight: 600, fontSize: "12px", opacity: 0.75 } }, this.t("解析 IP", "Resolved IPs")),
                        h("th", { style: { textAlign: "center", padding: "10px 10px", width: "80px", fontWeight: 600, fontSize: "12px", opacity: 0.75 } }, this.t("时间", "Time")),
                        h("th", { style: { textAlign: "right", padding: "10px 12px", width: "188px", fontWeight: 600, fontSize: "12px", opacity: 0.75 } }, this.t("快捷分流", "Quick Route"))
                      ])]),
                      h("tbody", filteredUnmatched.map(function (it) {
                        var busy = !!self.unmatchedBusy[it.domain];
                        var ips = Array.isArray(it.ips) ? it.ips : [];
                        var isFakeRow = !!(it.fakedns || ips.some(function (ip) { return /^198\.(18|19)\./.test(ip) || /^fc00:/i.test(ip); }));
                        var shownIps = ips.slice(0, 3);
                        var moreIps = ips.length - shownIps.length;
                        var monoFont = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
                        var fakeTip = self.t("FakeIP 域名已禁用快捷分流，请在路由/FakeDNS 中调整", "Quick routing is disabled for FakeIP domains; adjust in Routing/FakeDNS");
                        var mkBtn = function (act, lbl, cls) {
                          var active = !isFakeRow && it.assigned === act;
                          return h("button", {
                            class: "xrgl-btn sm" + (active ? (" " + cls) : ""),
                            style: { marginLeft: "5px", padding: "3px 10px", fontSize: "12px", borderRadius: "6px", fontWeight: active ? 600 : 500, opacity: isFakeRow ? 0.42 : 1, cursor: isFakeRow ? "not-allowed" : "pointer" },
                            attrs: { disabled: busy || isFakeRow, title: isFakeRow ? fakeTip : "" },
                            on: { click: function () { if (!isFakeRow) self.applyHotRule(it.domain, act); } }
                          }, lbl);
                        };
                        return h("tr", { key: uCat + "|" + it.domain, style: { borderTop: "1px solid rgba(128,128,128,0.1)" } }, [
                          h("td", { style: { padding: "9px 12px", wordBreak: "break-word", fontWeight: 500, fontSize: "13px" } }, [
                            h("span", it.domain),
                            it.count > 1 ? h("span", { style: { display: "inline-block", marginLeft: "6px", padding: "0 6px", borderRadius: "999px", background: "rgba(128,128,128,0.13)", fontSize: "11px", fontWeight: 500, opacity: 0.8 } }, "×" + it.count) : null
                          ]),
                          h("td", { style: { padding: "9px 12px" }, attrs: { title: ips.join(", ") } }, [
                            shownIps.length
                              ? h("div", { style: { display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" } },
                                  shownIps.map(function (ip) {
                                    var isFake = !!(it.fakedns || /^198\.(18|19)\./.test(ip) || /^fc00:/i.test(ip));
                                    return h("span", {
                                      style: isFake
                                        ? { display: "inline-flex", alignItems: "center", gap: "5px", padding: "1px 7px", borderRadius: "5px", background: "rgba(139,92,246,0.14)", color: "#7c3aed", fontFamily: monoFont, fontSize: "11.5px", fontWeight: 500, letterSpacing: "-0.01em" }
                                        : { display: "inline-block", padding: "1px 7px", borderRadius: "5px", background: "rgba(128,128,128,0.1)", fontFamily: monoFont, fontSize: "11.5px", letterSpacing: "-0.01em" }
                                    }, isFake ? [h("span", { style: { fontSize: "10px", fontWeight: 700, padding: "0 4px", borderRadius: "3px", background: "rgba(139,92,246,0.2)", fontFamily: "inherit" } }, "FakeIP"), h("span", ip)] : ip);
                                  }).concat(moreIps > 0 ? [h("span", { style: { fontSize: "11.5px", opacity: 0.65, paddingLeft: "2px" } }, "+" + moreIps)] : [])
                                )
                              : h("span", { style: { opacity: 0.45 } }, "-")
                          ]),
                          h("td", { style: { whiteSpace: "nowrap", textAlign: "center", fontFamily: monoFont, fontVariantNumeric: "tabular-nums", fontSize: "12px", opacity: 0.68, padding: "9px 10px" } }, it.last_time || "-"),
                          h("td", { style: { whiteSpace: "nowrap", textAlign: "right", padding: "9px 12px" } }, [
                            mkBtn("direct", self.t("直连", "Direct"), "primary"),
                            mkBtn("proxy", self.t("代理", "Proxy"), "primary"),
                            mkBtn("block", self.t("阻断", "Block"), "danger")
                          ])
                        ]);
                      }))
                    ])
                  : h("div", { style: { padding: "32px 16px", textAlign: "center", opacity: 0.65, fontSize: "13px" } },
                      this.t("最近 5 分钟内暂无该类 DNS 查询记录。", "No DNS queries in this category during the last 5 minutes."))
              ])
            : h("div", { class: "xrgl-pre", ref: "logPre" },
                filteredLogLines.length
                  ? filteredLogLines.map(renderLogLine)
                  : [h("div", { style: { opacity: 0.65 } }, isXrayLog && self.xrayWarnOnly ? this.t("暂无警告或错误日志。", "No warnings or errors.") : this.t("日志为空。", "Log is empty."))]
              )
        ])
      ]);

      /* Modals */
      var presetModalEl = this.presetModal ? h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget && !self.presetModal.busy) self.presetModal = null; } } }, [
        h("div", { class: "xrgl-modal", style: { width: "480px" } }, [
          h("div", { class: "xrgl-modal-head" }, [
            h("span", this.t("加载地区预设：", "Load Preset: ") + this.presetModal.title),
            h("button", { class: "xrgl-btn sm", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.presetModal = null; } } }, "×")
          ]),
          h("div", { class: "xrgl-modal-body" }, [
            h("p", { style: { marginTop: 0 } }, this.t("将自动填充该地区的分流规则与三层 DNS 配置，你的节点、订阅和局域网访问控制设置均会保留。", "Populates Routing Rules & 3-tier DNS for this region while preserving your Nodes, Subscriptions, and Access Control.")),
            h("div", { class: "xrgl-form-row" }, [
              h("span", { class: "xrgl-form-lbl" }, this.t("主代理节点", "Primary Node")),
              h("div", { class: "xrgl-form-ctl" }, [
                h("select", { class: "xrgl-select", domProps: { value: this.presetModal.node }, on: { change: function (e) { self.presetModal.node = e.target.value; } } },
                  [h("option", { attrs: { value: "-" } }, this.t("保持当前节点", "Keep current node"))].concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })))
              ])
            ])
          ]),
          h("div", { class: "xrgl-modal-foot" }, [
            h("button", { class: "xrgl-btn", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.presetModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "xrgl-btn", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.doApplyPreset(false); } } }, this.t("仅加载参数", "Load Only")),
            h("button", { class: "xrgl-btn primary", attrs: { disabled: this.presetModal.busy }, on: { click: function () { self.doApplyPreset(true); } } }, this.t("加载并立即应用", "Load & Apply"))
          ])
        ])
      ]) : null;

      var qrModalEl = this.qrModal ? h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.qrModal = null; } } }, [
        h("div", { class: "xrgl-modal", style: { width: "480px" } }, [
          h("div", { class: "xrgl-modal-head" }, [h("span", this.t("二维码 · ", "QR · ") + this.qrModal.title), h("button", { class: "xrgl-btn sm", on: { click: function () { self.qrModal = null; } } }, "×")]),
          h("div", { class: "xrgl-modal-body", style: { textAlign: "center" } }, [
            this.qrModal.svg ? h("div", { style: { display: "inline-block", padding: "8px", background: "#fff", borderRadius: "8px", marginBottom: "10px" }, domProps: { innerHTML: this.qrModal.svg } }) : null,
            h("textarea", { class: "xrgl-textarea", attrs: { rows: 3, readonly: true }, domProps: { value: this.qrModal.link } })
          ]),
          h("div", { class: "xrgl-modal-foot" }, [
            h("button", { class: "xrgl-btn primary", on: { click: function () { self.copyText(self.qrModal.link); } } }, this.t("复制链接", "Copy Link")),
            h("button", { class: "xrgl-btn", on: { click: function () { self.qrModal = null; } } }, this.t("关闭", "Close"))
          ])
        ])
      ]) : null;

      var subQrModalEl = this.subQrModal ? h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.subQrModal = null; } } }, [
        h("div", { class: "xrgl-modal" }, [
          h("div", { class: "xrgl-modal-head" }, [h("span", this.t("订阅链接二维码", "Subscription QR Codes")), h("button", { class: "xrgl-btn sm", on: { click: function () { self.subQrModal = null; } } }, "×")]),
          h("div", { class: "xrgl-modal-body" }, [
            h("div", { class: "xrgl-qr-grid" }, this.subQrModal.map(function (it) {
              return h("div", { class: "xrgl-qr-card" }, [
                h("strong", { style: { fontSize: "12.5px", textAlign: "center", wordBreak: "break-all" } }, it.title),
                it.svg ? h("div", { style: { padding: "6px", background: "#fff", borderRadius: "6px" }, domProps: { innerHTML: it.svg } }) : null,
                h("button", { class: "xrgl-btn primary sm", on: { click: function () { self.copyText(it.url); } } }, self.t("复制链接", "Copy Link"))
              ]);
            }))
          ]),
          h("div", { class: "xrgl-modal-foot" }, [h("button", { class: "xrgl-btn", on: { click: function () { self.subQrModal = null; } } }, this.t("关闭", "Close"))])
        ])
      ]) : null;

      var importModalEl = this.importModal ? h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.importModal = false; } } }, [
        h("div", { class: "xrgl-modal" }, [
          h("div", { class: "xrgl-modal-head" }, [
            h("span", this.t("导入分享链接", "Import Share Links")),
            h("button", { class: "xrgl-btn sm", on: { click: function () { self.importModal = false; } } }, "×")
          ]),
          h("div", { class: "xrgl-modal-body" }, [
            h("p", { style: { marginTop: 0, fontSize: "12.5px", opacity: 0.8 } }, this.t("每行一条，支持 vless://、vmess://、trojan://、ss://、hysteria2://、socks5://、http(s)://", "One per line: vless://, vmess://, trojan://, ss://, hysteria2://, socks5://, http(s)://")),
            h("textarea", { class: "xrgl-textarea", attrs: { rows: 7, placeholder: "vless://..." }, domProps: { value: this.importText }, on: { input: function (e) { self.importText = e.target.value; } } })
          ]),
          h("div", { class: "xrgl-modal-foot" }, [
            h("button", { class: "xrgl-btn", on: { click: function () { self.importModal = false; } } }, this.t("取消", "Cancel")),
            h("button", { class: "xrgl-btn primary", on: { click: this.doImportLinks } }, this.t("导入", "Import"))
          ])
        ])
      ]) : null;

      var nm = this.nodeModal;
      var nodeModalEl = nm ? h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.nodeModal = null; } } }, [
        h("div", { class: "xrgl-modal", style: { width: "740px" } }, [
          h("div", { class: "xrgl-modal-head" }, [
            h("div", { class: "xrgl-row", style: { gap: "10px" } }, [
              h("span", nm.id ? this.t("编辑节点", "Edit Node") : this.t("添加节点", "Add Node")),
              h("span", { class: "xrgl-proto" }, (nm.type || "node").toUpperCase())
            ]),
            h("button", { class: "xrgl-btn sm", on: { click: function () { self.nodeModal = null; } } }, "×")
          ]),
          h("div", { class: "xrgl-modal-body" }, [
            h("div", { class: "xrgl-sec" }, [
              h("div", { class: "xrgl-sec-title" }, [h("span", this.t("基础连接", "Connection"))]),
              h("div", { class: "xrgl-grid-2c", style: { marginBottom: "10px" } }, [
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("节点名称", "Label")),
                  h("input", { class: "xrgl-input", attrs: { placeholder: nm.type === "chain" ? this.t("留空自动生成：入口 → 出口", "Auto: Entry → Exit") : this.t("自定义备注名称", "Node label") }, domProps: { value: nm.label }, on: { input: function (e) { nm.label = e.target.value; } } })
                ]),
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("协议类型", "Protocol")),
                  h("select", {
                    class: "xrgl-select",
                    domProps: { value: nm.type },
                    on: {
                      change: function (e) {
                        nm.type = e.target.value;
                        if (nm.type === "socks" || nm.type === "shadowsocks" || nm.type === "wireguard" || nm.type === "chain") nm.tls = "0";
                        else if (nm.type === "hysteria2" || nm.type === "trojan") nm.tls = "1";
                      }
                    }
                  }, [
                    ["vless", "VLESS"], ["vmess", "VMESS"], ["trojan", "TROJAN"], ["shadowsocks", "SHADOWSOCKS"],
                    ["hysteria2", "HYSTERIA2"], ["wireguard", "WIREGUARD"], ["socks", "SOCKS"], ["http", "HTTP"],
                    ["chain", this.t("链式组合 (节点套节点)", "CHAIN (Node-over-Node)")]
                  ].map(function (p) { return h("option", { attrs: { value: p[0] } }, p[1]); }))
                ])
              ]),
              nm.type === "chain" ? h("div", {
                style: {
                  display: "flex", flexDirection: "column", gap: "10px",
                  padding: "12px 14px", borderRadius: "8px",
                  background: "rgba(139,92,246,0.05)",
                  border: "1px solid rgba(139,92,246,0.22)"
                }
              }, [
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("前置入口节点（第一跳）", "Entry Node (Hop 1)")),
                  h("select", {
                    class: "xrgl-select",
                    style: { background: "var(--card-bg, #fff)" },
                    domProps: { value: nm.dialer_proxy },
                    on: { change: function (e) { nm.dialer_proxy = e.target.value; if (nm.chain_exit_node === nm.dialer_proxy) nm.chain_exit_node = ""; } }
                  }, [h("option", { attrs: { value: "" } }, this.t("请选择前置节点...", "Select entry node..."))].concat(
                    (st.nodes || []).filter(function (x) { return x.id !== nm.id; }).map(function (x) {
                      return h("option", { attrs: { value: x.id } }, self.nodeMap[x.id]);
                    })
                  ))
                ]),
                h("div", { style: { textAlign: "center", fontSize: "12px", color: "#7c3aed", fontWeight: 600 } }, this.t("↓ 流量经前置节点转发至 ↓", "↓ Traffic relayed through Entry to ↓")),
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("落地出口节点（最终出口）", "Exit Node (Final Hop)")),
                  h("select", {
                    class: "xrgl-select",
                    style: { background: "var(--card-bg, #fff)" },
                    domProps: { value: nm.chain_exit_node },
                    on: { change: function (e) { nm.chain_exit_node = e.target.value; } }
                  }, [h("option", { attrs: { value: "" } }, this.t("请选择出口节点...", "Select exit node..."))].concat(
                    (st.nodes || []).filter(function (x) { return x.id !== nm.id && x.id !== nm.dialer_proxy && x.type !== "chain"; }).map(function (x) {
                      return h("option", { attrs: { value: x.id } }, self.nodeMap[x.id]);
                    })
                  ))
                ]),
                h("div", { style: { fontSize: "11.5px", color: "var(--text-weak, #64748b)", lineHeight: 1.55 } }, this.t(
                  "不修改原订阅节点，更新订阅不丢失；如需使用自建 WireGuard / 本地 Tor SOCKS5 等自定义协议，先在「自建节点」中新建该节点，再在此处选择组合即可。",
                  "Does not modify original subscription nodes. To chain custom protocols (e.g. WireGuard / local Tor SOCKS5), create them in Custom Nodes first, then combine here."
                ))
              ]) : h("div", { class: "xrgl-grid-geo", style: { marginBottom: 0 } }, [
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("服务器地址", "Server Address")),
                  h("input", { class: "xrgl-input", attrs: { placeholder: "example.com / IP" }, domProps: { value: nm.address }, on: { input: function (e) { nm.address = e.target.value; } } })
                ]),
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("端口", "Port")),
                  h("input", { class: "xrgl-input", attrs: { placeholder: "443" }, domProps: { value: nm.port }, on: { input: function (e) { nm.port = e.target.value; } } })
                ])
              ])
            ]),
            nm.type !== "chain" ? h("div", { class: "xrgl-sec" }, [
              h("div", { class: "xrgl-sec-title" }, [h("span", this.t("认证与协议参数", "Authentication & Protocol"))]),
              (nm.type === "vless" || nm.type === "vmess") ? h("div", { class: "xrgl-field" }, [
                h("span", { class: "xrgl-field-lbl" }, "UUID"),
                h("div", { class: "xrgl-row", style: { flexWrap: "nowrap" } }, [
                  h("input", { class: "xrgl-input", style: { flex: 1 }, domProps: { value: nm.uuid }, on: { input: function (e) { nm.uuid = e.target.value; } } }),
                  h("button", { class: "xrgl-btn sm", on: { click: function () { self.callRpc("xray_generator", { type: "uuid" }).then(function (r) { if (r && r.result && r.result.uuid) nm.uuid = r.result.uuid; }); } } }, this.t("随机生成", "Gen"))
                ])
              ]) : null,
              (nm.type === "vless" || nm.type === "vmess") ? h("div", { class: "xrgl-grid-2c", style: { marginBottom: 0 } }, [
                nm.type === "vless" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, "VLESS Flow"),
                  h("select", { class: "xrgl-select", domProps: { value: nm.vless_flow }, on: { change: function (e) { nm.vless_flow = e.target.value; } } }, [
                    h("option", { attrs: { value: "" } }, this.t("无", "None")),
                    h("option", { attrs: { value: "xtls-rprx-vision" } }, "xtls-rprx-vision"),
                    h("option", { attrs: { value: "xtls-rprx-vision-udp443" } }, "xtls-rprx-vision-udp443")
                  ])
                ]) : h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("VMess 加密方式", "VMess Security")),
                  h("select", { class: "xrgl-select", domProps: { value: nm.vmess_encrypt }, on: { change: function (e) { nm.vmess_encrypt = e.target.value; } } }, ["auto", "aes-128-gcm", "chacha20-poly1305", "none", "zero"].map(function (m) { return h("option", { attrs: { value: m } }, m); }))
                ]),
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("数据包编码", "Packet Encoding")),
                  h("select", { class: "xrgl-select", domProps: { value: nm.packet_encoding }, on: { change: function (e) { nm.packet_encoding = e.target.value; } } }, [
                    h("option", { attrs: { value: "xudp" } }, "Xudp (Xray-core)"),
                    h("option", { attrs: { value: "" } }, this.t("无", "None"))
                  ])
                ])
              ]) : null,
              (nm.type === "trojan" || nm.type === "shadowsocks" || nm.type === "hysteria2" || nm.type === "http" || nm.type === "socks") ? h("div", { class: (nm.type === "trojan" || nm.type === "hysteria2") ? "xrgl-field" : "xrgl-grid-2c", style: { marginBottom: (nm.type === "hysteria2" || nm.type === "shadowsocks") ? "10px" : 0 } }, [
                (nm.type === "http" || nm.type === "socks") ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("用户名 (可选)", "Username")),
                  h("input", { class: "xrgl-input", domProps: { value: nm.username }, on: { input: function (e) { nm.username = e.target.value; } } })
                ]) : null,
                nm.type === "shadowsocks" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("加密方式", "Cipher")),
                  h("select", { class: "xrgl-select", domProps: { value: nm.shadowsocks_encrypt_method }, on: { change: function (e) { nm.shadowsocks_encrypt_method = e.target.value; } } }, [
                    "aes-128-gcm", "aes-256-gcm", "chacha20-ietf-poly1305", "2022-blake3-aes-128-gcm", "2022-blake3-aes-256-gcm", "2022-blake3-chacha20-poly1305", "none"
                  ].map(function (m) { return h("option", { attrs: { value: m } }, m); }))
                ]) : null,
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("密码", "Password")),
                  h("div", { class: "xrgl-row", style: { flexWrap: "nowrap" } }, [
                    h("input", { class: "xrgl-input", style: { flex: 1 }, attrs: { type: nm._showPwd ? "text" : "password", placeholder: this.t("节点密码", "Password") }, domProps: { value: nm.password }, on: { input: function (e) { nm.password = e.target.value; } } }),
                    h("button", { class: "xrgl-btn sm", attrs: { type: "button" }, on: { click: function () { nm._showPwd = !nm._showPwd; } } }, nm._showPwd ? this.t("隐藏", "Hide") : this.t("显示", "Show"))
                  ])
                ])
              ]) : null,
              nm.type === "shadowsocks" ? h("div", { class: "xrgl-row", style: { gap: "10px" } }, [
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(nm.udp_over_tcp === "1", function (v) { nm.udp_over_tcp = v ? "1" : "0"; if (v) nm.multiplex = "0"; }),
                  h("span", this.t("UDP over TCP (SUoT)", "UDP over TCP (SUoT)"))
                ]),
                nm.udp_over_tcp === "1" ? h("select", { class: "xrgl-select", style: { width: "90px" }, domProps: { value: nm.udp_over_tcp_version || "2" }, on: { change: function (e) { nm.udp_over_tcp_version = e.target.value; } } }, [
                  h("option", { attrs: { value: "2" } }, "v2"),
                  h("option", { attrs: { value: "1" } }, "v1")
                ]) : null
              ]) : null,
              nm.type === "hysteria2" ? h("div", [
                h("div", { class: "xrgl-grid-3c", style: { marginBottom: "10px" } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("混淆类型", "Obfs Type")),
                    h("select", { class: "xrgl-select", domProps: { value: nm.hysteria_obfs_type }, on: { change: function (e) { nm.hysteria_obfs_type = e.target.value; } } }, [
                      h("option", { attrs: { value: "" } }, this.t("禁用", "Disable")),
                      h("option", { attrs: { value: "salamander" } }, "Salamander")
                    ])
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("混淆密码", "Obfs Password")),
                    h("input", { class: "xrgl-input", attrs: { disabled: !nm.hysteria_obfs_type }, domProps: { value: nm.hysteria_obfs_password }, on: { input: function (e) { nm.hysteria_obfs_password = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("跳跃端口", "Hopping Ports")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "20000-30000" }, domProps: { value: nm.hysteria_hopping_text }, on: { input: function (e) { nm.hysteria_hopping_text = e.target.value; } } })
                  ])
                ]),
                h("div", { class: "xrgl-grid-3c", style: { marginBottom: 0 } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("端口跳跃间隔 (秒)", "Hop Interval (s)")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "30" }, domProps: { value: nm.hysteria_hop_interval }, on: { input: function (e) { nm.hysteria_hop_interval = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("最大下载 (Mbps)", "Down Mbps")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: this.t("留空自动", "Auto") }, domProps: { value: nm.hysteria_down_mbps }, on: { input: function (e) { nm.hysteria_down_mbps = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("最大上传 (Mbps)", "Up Mbps")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: this.t("留空自动", "Auto") }, domProps: { value: nm.hysteria_up_mbps }, on: { input: function (e) { nm.hysteria_up_mbps = e.target.value; } } })
                  ])
                ])
              ]) : null,
              nm.type === "wireguard" ? h("div", [
                h("div", { class: "xrgl-grid-geo" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("本地地址 (CIDR)", "Local Address")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "10.0.0.2/32,fd00::2/128" }, domProps: { value: nm.wireguard_local_text }, on: { input: function (e) { nm.wireguard_local_text = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "MTU"),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "1420" }, domProps: { value: nm.wireguard_mtu }, on: { input: function (e) { nm.wireguard_mtu = e.target.value; } } })
                  ])
                ]),
                h("div", { class: "xrgl-grid-2c", style: { marginBottom: "10px" } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "Private Key"),
                    h("input", { class: "xrgl-input", domProps: { value: nm.wireguard_private_key }, on: { input: function (e) { nm.wireguard_private_key = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "Peer Public Key"),
                    h("input", { class: "xrgl-input", domProps: { value: nm.wireguard_peer_public_key }, on: { input: function (e) { nm.wireguard_peer_public_key = e.target.value; } } })
                  ])
                ]),
                h("div", { class: "xrgl-grid-3c", style: { marginBottom: 0 } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "Pre-Shared Key"),
                    h("input", { class: "xrgl-input", attrs: { placeholder: this.t("可选", "Optional") }, domProps: { value: nm.wireguard_pre_shared_key }, on: { input: function (e) { nm.wireguard_pre_shared_key = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "Reserved"),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "0,0,0" }, domProps: { value: nm.wireguard_reserved_text }, on: { input: function (e) { nm.wireguard_reserved_text = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "Keepalive (s)"),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "25" }, domProps: { value: nm.wireguard_persistent_keepalive_interval }, on: { input: function (e) { nm.wireguard_persistent_keepalive_interval = e.target.value; } } })
                  ])
                ])
              ]) : null
            ]) : null,
            (nm.type === "vless" || nm.type === "vmess" || nm.type === "trojan" || nm.type === "hysteria2" || nm.type === "http") ? h("div", { class: "xrgl-sec" }, [
              h("div", { class: "xrgl-sec-title" }, [
                h("span", this.t("传输层与安全 (TLS / Reality)", "Transport & Security")),
                h("div", { class: "xrgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, "TLS"),
                  sw(nm.type === "hysteria2" || nm.tls === "1", function (v) { nm.tls = v ? "1" : "0"; }, nm.type === "hysteria2")
                ])
              ]),
              (nm.type === "vless" || nm.type === "vmess" || nm.type === "trojan") ? h("div", { style: { marginBottom: nm.tls === "1" ? "10px" : 0 } }, [
                h("div", { class: "xrgl-grid-3c", style: { marginBottom: (nm.transport === "ws" || nm.transport === "xhttp") ? "10px" : 0 } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("传输层协议", "Transport")),
                    h("select", { class: "xrgl-select", domProps: { value: nm.transport }, on: { change: function (e) { nm.transport = e.target.value; } } }, [
                      h("option", { attrs: { value: "" } }, "RAW (TCP)"),
                      h("option", { attrs: { value: "ws" } }, "WebSocket"),
                      h("option", { attrs: { value: "grpc" } }, "gRPC"),
                      h("option", { attrs: { value: "httpupgrade" } }, "HTTPUpgrade"),
                      h("option", { attrs: { value: "xhttp" } }, "XHTTP")
                    ])
                  ]),
                  nm.transport === "ws" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "WS Host"), h("input", { class: "xrgl-input", domProps: { value: nm.ws_host }, on: { input: function (e) { nm.ws_host = e.target.value; } } })]) : null,
                  nm.transport === "ws" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "WS Path"), h("input", { class: "xrgl-input", attrs: { placeholder: "/ws" }, domProps: { value: nm.ws_path }, on: { input: function (e) { nm.ws_path = e.target.value; } } })]) : null,
                  nm.transport === "grpc" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "Service Name"), h("input", { class: "xrgl-input", domProps: { value: nm.grpc_servicename }, on: { input: function (e) { nm.grpc_servicename = e.target.value; } } })]) : null,
                  nm.transport === "httpupgrade" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "Host"), h("input", { class: "xrgl-input", domProps: { value: nm.httpupgrade_host }, on: { input: function (e) { nm.httpupgrade_host = e.target.value; } } })]) : null,
                  nm.transport === "httpupgrade" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "Path"), h("input", { class: "xrgl-input", domProps: { value: nm.http_path }, on: { input: function (e) { nm.http_path = e.target.value; } } })]) : null,
                  nm.transport === "xhttp" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "XHTTP Mode"),
                    h("select", { class: "xrgl-select", domProps: { value: nm.xhttp_mode || "auto" }, on: { change: function (e) { nm.xhttp_mode = e.target.value; } } }, ["auto", "packet-up", "stream-up", "stream-one"].map(function (m) { return h("option", { attrs: { value: m } }, m); }))
                  ]) : null,
                  nm.transport === "xhttp" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "XHTTP Host"), h("input", { class: "xrgl-input", domProps: { value: nm.xhttp_host }, on: { input: function (e) { nm.xhttp_host = e.target.value; } } })]) : null
                ]),
                nm.transport === "ws" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, "Early Data (?ed=)"),
                  h("input", { class: "xrgl-input", style: { maxWidth: "200px" }, attrs: { placeholder: "2048" }, domProps: { value: nm.websocket_early_data }, on: { input: function (e) { nm.websocket_early_data = e.target.value; } } })
                ]) : null,
                nm.transport === "xhttp" ? h("div", { class: "xrgl-grid-2c", style: { marginBottom: 0 } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "XHTTP Path"), h("input", { class: "xrgl-input", attrs: { placeholder: "/" }, domProps: { value: nm.xhttp_path }, on: { input: function (e) { nm.xhttp_path = e.target.value; } } })]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "XHTTP Extra JSON"), h("input", { class: "xrgl-input", attrs: { placeholder: this.t("可选 JSON", "Optional JSON") }, domProps: { value: nm.xhttp_extra }, on: { input: function (e) { nm.xhttp_extra = e.target.value; } } })])
                ]) : null
              ]) : null,
              (nm.type === "hysteria2" || nm.tls === "1") ? h("div", [
                h("div", { class: nm.type === "hysteria2" ? "xrgl-grid-2c" : "xrgl-grid-3c", style: { marginBottom: "10px" } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "SNI"),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "example.com" }, domProps: { value: nm.tls_sni }, on: { input: function (e) { nm.tls_sni = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "ALPN"),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "h2,http/1.1" }, domProps: { value: nm.tls_alpn_text }, on: { input: function (e) { nm.tls_alpn_text = e.target.value; } } })
                  ]),
                  nm.type !== "hysteria2" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "uTLS " + this.t("指纹", "Fingerprint")),
                    h("select", { class: "xrgl-select", domProps: { value: nm.tls_utls }, on: { change: function (e) { nm.tls_utls = e.target.value; } } }, ["", "chrome", "firefox", "safari", "ios", "android", "edge", "random", "randomized"].map(function (fp) { return h("option", { attrs: { value: fp } }, fp || this.t("禁用", "Off")); }.bind(this)))
                  ]) : null
                ]),
                nm.tls_reality !== "1" ? h("div", { class: "xrgl-grid-2c", style: { marginBottom: (nm.type === "vless") ? "10px" : 0 } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("固定证书 SHA256 (自签证书)", "Pinned Cert SHA256")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: this.t("可选，替代 allowInsecure", "Optional") }, domProps: { value: nm.tls_cert_sha256 }, on: { input: function (e) { nm.tls_cert_sha256 = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, this.t("证书校验域名", "Verify Cert By Name")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: this.t("可选", "Optional") }, domProps: { value: nm.tls_verify_name }, on: { input: function (e) { nm.tls_verify_name = e.target.value; } } })
                  ])
                ]) : null
              ]) : null,
              (nm.type === "vless" && nm.tls === "1") ? h("div", [
                h("div", { class: "xrgl-row", style: { marginBottom: nm.tls_reality === "1" ? "8px" : 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, "REALITY"),
                  sw(nm.tls_reality === "1", function (v) { nm.tls_reality = v ? "1" : "0"; })
                ]),
                nm.tls_reality === "1" ? h("div", { class: "xrgl-grid-geo", style: { marginBottom: 0 } }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "Public Key (pbk)"), h("input", { class: "xrgl-input", domProps: { value: nm.tls_reality_public_key }, on: { input: function (e) { nm.tls_reality_public_key = e.target.value; } } })]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [h("span", { class: "xrgl-field-lbl" }, "Short ID (sid)"), h("input", { class: "xrgl-input", domProps: { value: nm.tls_reality_short_id }, on: { input: function (e) { nm.tls_reality_short_id = e.target.value; } } })])
                ]) : null
              ]) : null
            ]) : null,
            nm.type !== "chain" ? h("div", { class: "xrgl-sec" }, [
              h("div", { class: "xrgl-sec-title" }, [
                h("span", this.t("高级选项", "Advanced"))
              ]),
              h("div", { class: "xrgl-field" }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("前置链式代理", "Dialer Proxy (Chain)")),
                h("select", { class: "xrgl-select", domProps: { value: nm.dialer_proxy }, on: { change: function (e) { nm.dialer_proxy = e.target.value; if (nm.dialer_proxy) nm.tls_fragment = "0"; } } },
                  [h("option", { attrs: { value: "" } }, this.t("无（直连 WAN）", "None (Direct)"))].concat((st.nodes || []).filter(function (x) { return x.id !== nm.id; }).map(function (x) { return h("option", { attrs: { value: x.id } }, self.nodeMap[x.id]); })))
              ]),
              h("div", { class: "xrgl-row", style: { gap: "18px", marginBottom: (nm.tls_fragment === "1" && !nm.dialer_proxy) || nm.multiplex === "1" ? "10px" : 0 } }, [
                !nm.dialer_proxy ? h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(nm.tls_fragment === "1", function (v) { nm.tls_fragment = v ? "1" : "0"; }),
                  h("span", this.t("TLS 分片 (防 DPI)", "TLS Fragment"))
                ]) : null,
                ((nm.type === "vless" && !nm.vless_flow) || nm.type === "vmess" || nm.type === "trojan" || (nm.type === "shadowsocks" && nm.udp_over_tcp !== "1")) ? h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(nm.multiplex === "1", function (v) { nm.multiplex = v ? "1" : "0"; }),
                  h("span", this.t("多路复用 (Mux)", "Multiplex"))
                ]) : null,
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(nm.tcp_fast_open === "1", function (v) { nm.tcp_fast_open = v ? "1" : "0"; }),
                  h("span", "TCP Fast Open")
                ]),
                h("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" } }, [
                  sw(nm.tcp_multi_path === "1", function (v) { nm.tcp_multi_path = v ? "1" : "0"; }),
                  h("span", "MPTCP")
                ])
              ]),
              nm.multiplex === "1" ? h("div", { class: "xrgl-field", style: { marginBottom: (nm.tls_fragment === "1" && !nm.dialer_proxy) ? "10px" : 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("Mux 并发连接数", "Mux Concurrency")),
                h("input", { class: "xrgl-input", style: { maxWidth: "160px" }, attrs: { placeholder: "8" }, domProps: { value: nm.multiplex_max_streams }, on: { input: function (e) { nm.multiplex_max_streams = e.target.value; } } })
              ]) : null,
              (nm.tls_fragment === "1" && !nm.dialer_proxy) ? h("div", { class: "xrgl-grid-3c", style: { marginBottom: 0 } }, [
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("分片包范围", "Fragment Packets")),
                  h("input", { class: "xrgl-input", attrs: { placeholder: "tlshello" }, domProps: { value: nm.tls_fragment_packets }, on: { input: function (e) { nm.tls_fragment_packets = e.target.value; } } })
                ]),
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("分片长度", "Length")),
                  h("input", { class: "xrgl-input", attrs: { placeholder: "100-200" }, domProps: { value: nm.tls_fragment_length }, on: { input: function (e) { nm.tls_fragment_length = e.target.value; } } })
                ]),
                h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                  h("span", { class: "xrgl-field-lbl" }, this.t("分片间隔 (ms)", "Interval (ms)")),
                  h("input", { class: "xrgl-input", attrs: { placeholder: "10-20" }, domProps: { value: nm.tls_fragment_interval }, on: { input: function (e) { nm.tls_fragment_interval = e.target.value; } } })
                ])
              ]) : null
            ]) : null
          ]),
          h("div", { class: "xrgl-modal-foot" }, [
            h("button", { class: "xrgl-btn", on: { click: function () { self.nodeModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "xrgl-btn primary", on: { click: this.doSaveNode } }, this.t("保存", "Save"))
          ])
        ])
      ]) : null;

      var renderGeoPicker = function (fieldKey, placeholder, groups, quickList) {
        return renderGeoPickerObj(self.ruleModal, fieldKey, placeholder, groups, quickList);
      };

      var ruleModalEl = this.ruleModal ? (function () {
        var rm = self.ruleModal;
        var rMode = rm.mode || "system";
        var isCustomMode = (rMode === "custom");
        var isGeoMode = (rMode === "geodata");
        var showMore = !isCustomMode && !isGeoMode ? true : !!self.ruleModalMore;
        var modalTitle = isCustomMode
          ? (rm.id ? self.t("编辑自定义分流", "Edit Custom Rule") : self.t("新增自定义分流", "Add Custom Rule"))
          : (isGeoMode ? self.t("编辑地区分流库 (GeoData)", "Edit GeoData Rule") : self.t("编辑底层规则", "Edit System Rule"));
        var engStyle = rm.engine === "nft" ? { background: "rgba(191,135,0,0.14)", color: "#9a6700", borderColor: "rgba(191,135,0,0.35)" } : {};
        var modeBadge = h("span", { class: "xrgl-row", style: { gap: "6px" } }, [
          h("span", { class: "xrgl-proto", style: engStyle }, rm.engine === "nft" ? "NFT" : "XRAY"),
          isCustomMode
            ? h("span", { class: "xrgl-badge purple" }, self.t("自定义", "Custom"))
            : (isGeoMode ? h("span", { class: "xrgl-badge info" }, rm.engine === "nft" ? "GeoIP + IP" : "GeoSite") : null)
        ].filter(Boolean));
        return h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.ruleModal = null; } } }, [
          h("div", { class: "xrgl-modal", style: { width: isCustomMode || isGeoMode ? "780px" : "860px" } }, [
            h("div", { class: "xrgl-modal-head" }, [
              h("div", { class: "xrgl-row", style: { gap: "10px" } }, [
                h("span", modalTitle),
                modeBadge
              ]),
              h("button", { class: "xrgl-btn sm", on: { click: function () { self.ruleModal = null; } } }, "×")
            ]),
            h("div", { class: "xrgl-modal-body" }, [
              /* Section 1: Basic — ONLY custom rules can switch NFT / XRAY engine */
              h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [
                  h("span", self.t("基础配置", "Basic Settings")),
                  h("div", { class: "xrgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                    h("span", { style: { fontSize: "12px" } }, self.t("启用此规则", "Enabled")),
                    sw(rm.enabled === "1", function (v) { rm.enabled = v ? "1" : "0"; })
                  ])
                ]),
                h("div", { class: isCustomMode ? "xrgl-grid-3c" : "xrgl-grid-2c" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("规则名称", "Rule Name")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: self.t("例如：我的直连网站", "e.g. My Direct Sites") }, domProps: { value: rm.label }, on: { input: function (e) { rm.label = e.target.value; } } })
                  ]),
                  isCustomMode ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("分流引擎", "Engine")),
                    h("select", { class: "xrgl-select", domProps: { value: rm.engine }, on: { change: function (e) { rm.engine = e.target.value; if (e.target.value === "nft" && rm.outbound === "auto") rm.outbound = "proxy-out"; } } }, [
                      h("option", { attrs: { value: "xray" } }, "XRAY (" + self.t("域名 / 协议", "Domain / Proto") + ")"),
                      h("option", { attrs: { value: "nft" } }, "NFT (" + self.t("GeoIP / IP / 端口", "GeoIP / IP / Port") + ")")
                    ])
                  ]) : null,
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("策略 / 出站", "Outbound Policy")),
                    h("select", { class: "xrgl-select", domProps: { value: rm.outbound }, on: { change: function (e) { rm.outbound = e.target.value; } } }, [
                      h("option", { attrs: { value: "proxy-out" } }, self.t("主代理 (Proxy)", "Main Proxy")),
                      h("option", { attrs: { value: "direct-out" } }, self.t("直连 (Direct)", "Direct")),
                      h("option", { attrs: { value: "block-out" } }, self.t("拦截 (Reject)", "Reject")),
                      rm.engine !== "nft" ? h("option", { attrs: { value: "auto" } }, self.t("自动（跟随兜底 DNS）", "Auto")) : null
                    ].filter(Boolean).concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })))
                  ])
                ].filter(Boolean))
              ]),

              /* Section 2: Match Conditions
               * - NFT (any mode): GeoIP + Custom IP/CIDR
               * - GeoData XRAY: ONLY GeoSite tag picker
               * - Custom XRAY: Custom Domains + Custom IP/CIDR
               * - System XRAY: Domains + IP/CIDR (and GeoSite if present)
               */
              rm.engine === "nft" ? h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [
                  h("span", self.t("NFT 匹配条件（GeoIP / 自定义 IP）", "NFT Match (GeoIP / Custom IP)")),
                  h("span", { style: { fontSize: "11px", opacity: 0.65, fontWeight: 400 } }, self.t("内核级 IP 分流，支持 GeoIP 标签与手写 IP/CIDR", "Kernel IP routing via GeoIP tags & custom IP/CIDR"))
                ]),
                h("div", { class: "xrgl-grid-geo" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, "GeoIP " + self.t("地址规则集", "IP Lists")),
                    renderGeoPicker("geoipText", self.t("逗号分隔，如 cn,telegram,private", "Comma-separated tags"), GEOIP_GROUPS, GEOIP_QUICK)
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("自定义 IP / 网段 (CIDR)", "Custom IP / CIDR")),
                    h("textarea", { class: "xrgl-textarea", style: { flex: 1, minHeight: "92px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 4, placeholder: "1.1.1.1\n192.168.0.0/16" }, domProps: { value: rm.cidrText }, on: { input: function (e) { rm.cidrText = e.target.value; } } })
                  ])
                ])
              ]) : (isGeoMode ? h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [
                  h("span", self.t("XRAY GeoSite 域名规则集", "XRAY GeoSite Tags")),
                  h("span", { style: { fontSize: "11px", opacity: 0.65, fontWeight: 400 } }, self.t("仅选择 GeoSite 标签；手写域名请放到「① 我的自定义分流」", "GeoSite tags only; put custom domains in Custom Rules"))
                ]),
                renderGeoPicker("geositeText", self.t("逗号分隔，如 google,gfw,cn", "Comma-separated tags"), GEOSITE_GROUPS, GEOSITE_QUICK)
              ]) : (isCustomMode ? h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [
                  h("span", self.t("XRAY 手写匹配内容", "XRAY Manual Match")),
                  h("span", { style: { fontSize: "11px", opacity: 0.65, fontWeight: 400 } }, self.t("每行一个或逗号分隔；支持 full:精确 / domain:后缀", "One per line or comma-separated"))
                ]),
                h("div", { class: "xrgl-grid-2c" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("自定义域名", "Custom Domains")),
                    h("textarea", { class: "xrgl-textarea", style: { minHeight: "120px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 5, placeholder: "example.com\nfull:sub.example.com" }, domProps: { value: rm.domainsText }, on: { input: function (e) { rm.domainsText = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("自定义 IP / 网段 (CIDR)", "Custom IP / CIDR")),
                    h("textarea", { class: "xrgl-textarea", style: { minHeight: "120px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 5, placeholder: "1.1.1.1\n192.168.0.0/16" }, domProps: { value: rm.cidrText }, on: { input: function (e) { rm.cidrText = e.target.value; } } })
                  ])
                ])
              ]) : h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [h("span", self.t("XRAY 底层匹配条件", "XRAY Match Conditions"))]),
                h("div", { class: "xrgl-grid-2c" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("域名列表（每行一个或逗号分隔）", "Domains")),
                    h("textarea", { class: "xrgl-textarea", style: { minHeight: "92px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 4, placeholder: "dns.alidns.com" }, domProps: { value: rm.domainsText }, on: { input: function (e) { rm.domainsText = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("IP / CIDR（每行一个或逗号分隔）", "IP / CIDR")),
                    h("textarea", { class: "xrgl-textarea", style: { minHeight: "92px", fontFamily: "Consolas, Monaco, monospace", fontSize: "12.5px" }, attrs: { rows: 4, placeholder: "1.1.1.1" }, domProps: { value: rm.cidrText }, on: { input: function (e) { rm.cidrText = e.target.value; } } })
                  ])
                ])
              ]))),

              /* Collapsible toggle for custom / geodata modes */
              (isCustomMode || (isGeoMode && rm.engine === "xray")) ? h("div", { style: { margin: "8px 0 4px" } }, [
                h("button", {
                  class: "xrgl-btn ghost sm",
                  on: { click: function () { self.ruleModalMore = !self.ruleModalMore; } }
                }, (showMore ? "▼ " : "▶ ") + (isCustomMode
                  ? (rm.engine === "nft"
                    ? self.t("更多条件（目标端口 / 传输层协议）", "More Options (Port / Network)")
                    : self.t("更多条件与 DNS 设置（端口 / 协议 / DNS）", "More Options (Port / Protocol / DNS)"))
                  : self.t("高级与 DNS 回退设置（DNS 服务器 / Expected GeoIP）", "Advanced & DNS Fallback Settings")))
              ]) : null,

              /* Extra Port / Network / Protocol (shown in system mode or when expanded in custom mode) */
              (showMore && !isGeoMode) ? h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [h("span", self.t("端口与协议过滤（可选）", "Port & Protocol (Optional)"))]),
                h("div", { class: rm.engine === "xray" ? "xrgl-grid-3c" : "xrgl-grid-2c" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("目标端口", "Port")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "443, 853, 0-65535" }, domProps: { value: rm.portText }, on: { input: function (e) { rm.portText = e.target.value; } } })
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("传输层网络", "Network")),
                    h("select", { class: "xrgl-select", domProps: { value: rm.network }, on: { change: function (e) { rm.network = e.target.value; } } }, [
                      h("option", { attrs: { value: "" } }, "TCP + UDP"),
                      h("option", { attrs: { value: "tcp" } }, "TCP"),
                      h("option", { attrs: { value: "udp" } }, "UDP")
                    ])
                  ]),
                  rm.engine === "xray" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("嗅探协议", "Protocol")),
                    h("input", { class: "xrgl-input", attrs: { placeholder: "http, tls, quic, bittorrent" }, domProps: { value: rm.protoText }, on: { input: function (e) { rm.protoText = e.target.value; } } })
                  ]) : null
                ].filter(Boolean))
              ]) : null,

              /* Section 3: DNS Routing (Xray only, shown when expanded or in system mode) */
              (showMore && rm.engine === "xray") ? h("div", { class: "xrgl-sec" }, [
                h("div", { class: "xrgl-sec-title" }, [
                  h("span", self.t("DNS 解析联动", "DNS Routing")),
                  h("div", { class: "xrgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                    h("span", { style: { fontSize: "12px" } }, self.t("允许 DNS 回退", "Allow DNS Fallback")),
                    sw(rm.dns_fallback === "1", function (v) { rm.dns_fallback = v ? "1" : "0"; })
                  ])
                ]),
                h("div", { class: "xrgl-grid-2c" }, [
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("DNS 服务器", "DNS Server")),
                    h("select", { class: "xrgl-select", domProps: { value: rm.dns_server }, on: { change: function (e) { rm.dns_server = e.target.value; } } }, [
                      h("option", { attrs: { value: "auto" } }, self.t("自动（跟随出站）", "Auto (Follow Outbound)")),
                      h("option", { attrs: { value: "preset_dns_direct" } }, self.t("直连 DNS (ECS)", "Direct DNS (with ECS)")),
                      h("option", { attrs: { value: "preset_dns_proxy" } }, self.t("代理 DNS (无 ECS)", "Proxy DNS (No ECS)")),
                      h("option", { attrs: { value: "preset_dns_fallback" } }, self.t("兜底 DNS (ECS)", "Fallback DNS (with ECS)")),
                      h("option", { attrs: { value: "default-dns" } }, self.t("运营商 WAN DNS (ECS)", "ISP WAN DNS (with ECS)")),
                      h("option", { attrs: { value: "reject" } }, self.t("拒绝解析 (NXDOMAIN)", "Reject DNS (NXDOMAIN)")),
                      h("option", { attrs: { value: "none" } }, self.t("跳过 DNS", "Skip DNS"))
                    ])
                  ]),
                  h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                    h("span", { class: "xrgl-field-lbl" }, self.t("期望 GeoIP（防污染校验）", "Expected GeoIP")),
                    h("div", { class: "xrgl-row", style: { flexWrap: "nowrap" } }, [
                      h("select", {
                        class: "xrgl-select",
                        style: { width: "120px", flexShrink: 0 },
                        domProps: { value: "" },
                        on: { change: function (e) { if (e.target.value) rm.expGeoText = addTagVal(rm.expGeoText, e.target.value); e.target.value = ""; } }
                      }, [h("option", { attrs: { value: "" } }, "+ " + self.t("快速添加", "Quick Add"))].concat(
                        ["cn", "private", "hk", "tw", "jp", "sg", "us", "ir", "ru", "tr", "id", "vn", "by"].map(function (g) { return h("option", { attrs: { value: g } }, g); })
                      )),
                      h("input", { class: "xrgl-input", style: { flex: 1 }, attrs: { placeholder: self.t("如 cn,private", "e.g. cn,private") }, domProps: { value: rm.expGeoText }, on: { input: function (e) { rm.expGeoText = e.target.value; } } })
                    ])
                  ])
                ])
              ]) : null
            ]),
            h("div", { class: "xrgl-modal-foot" }, [
              h("button", { class: "xrgl-btn", on: { click: function () { self.ruleModal = null; } } }, self.t("取消", "Cancel")),
              h("button", { class: "xrgl-btn primary", on: { click: self.doSaveRule } }, self.t("保存并应用", "Save & Apply"))
            ])
          ])
        ]);
      })() : null;

      var lanModalEl = this.lanModal ? h("div", { class: "xrgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.lanModal = null; } } }, [
        h("div", { class: "xrgl-modal", style: { width: "600px" } }, [
          h("div", { class: "xrgl-modal-head" }, [
            h("span", this.lanModal.id ? this.t("编辑设备规则", "Edit LAN Device") : this.t("添加局域网设备规则", "Add LAN Device")),
            h("button", { class: "xrgl-btn sm", on: { click: function () { self.lanModal = null; } } }, "×")
          ]),
          h("div", { class: "xrgl-modal-body" }, [
            h("div", { class: "xrgl-sec" }, [
              h("div", { class: "xrgl-sec-title" }, [
                h("span", this.t("设备识别", "Device Identity")),
                h("div", { class: "xrgl-row", style: { gap: "6px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "var(--text-regular, inherit)" } }, [
                  h("span", { style: { fontSize: "12px" } }, this.t("启用", "Enabled")),
                  sw(this.lanModal.enabled === "1", function (v) { self.lanModal.enabled = v ? "1" : "0"; })
                ])
              ]),
              h("div", { class: "xrgl-field" }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("设备名称", "Device Name")),
                h("input", { class: "xrgl-input", attrs: { placeholder: this.t("例如：客厅电视 / 游戏主机", "e.g. Living Room TV / PS5") }, domProps: { value: this.lanModal.label }, on: { input: function (e) { self.lanModal.label = e.target.value; } } })
              ]),
              h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, "MAC / IP / CIDR"),
                h("div", { class: "xrgl-row", style: { flexWrap: "nowrap" } }, [
                  h("input", { class: "xrgl-input", style: { flex: 1 }, attrs: { placeholder: "AA:BB:CC:DD:EE:FF or 192.168.8.x" }, domProps: { value: this.lanModal.target }, on: { input: function (e) { self.lanModal.target = e.target.value; } } }),
                  h("select", { class: "xrgl-select", style: { width: "175px", flexShrink: 0 }, domProps: { value: "" }, on: { change: function (e) { var v = e.target.value; if (v) { self.lanModal.target = v; if (!self.lanModal.label) { var found = (st.dhcp_leases || []).find(function (d) { return d.mac === v; }); if (found && found.name) self.lanModal.label = found.name; } } e.target.value = ""; } } },
                    [h("option", { attrs: { value: "" } }, "+ " + this.t("从在线设备选择...", "Pick online..."))].concat((st.dhcp_leases || []).map(function (d) { return h("option", { attrs: { value: d.mac } }, (d.name || d.ip) + " (" + d.mac + ")"); })))
                ])
              ])
            ]),
            h("div", { class: "xrgl-sec" }, [
              h("div", { class: "xrgl-sec-title" }, [h("span", this.t("流量策略", "Traffic Policy"))]),
              h("div", { class: "xrgl-field", style: { marginBottom: this.lanModal.mode === "outbound" ? "10px" : 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("代理策略", "Policy")),
                h("select", { class: "xrgl-select", domProps: { value: this.lanModal.mode }, on: { change: function (e) { self.lanModal.mode = e.target.value; if (e.target.value === "outbound" && !self.lanModal.outbound && st.nodes && st.nodes.length) self.lanModal.outbound = st.nodes[0].id; } } }, [
                  h("option", { attrs: { value: "bypass" } }, this.t("直连（绕过代理）", "Direct (Bypass)")),
                  h("option", { attrs: { value: "global" } }, this.t("全局代理", "Global Proxy")),
                  h("option", { attrs: { value: "proxy" } }, this.t("默认分流", "Default Routing")),
                  h("option", { attrs: { value: "reject" } }, this.t("阻断联网", "Reject")),
                  h("option", { attrs: { value: "outbound" } }, this.t("专属出口节点", "Dedicated Node"))
                ])
              ]),
              this.lanModal.mode === "outbound" ? h("div", { class: "xrgl-field", style: { marginBottom: 0 } }, [
                h("span", { class: "xrgl-field-lbl" }, this.t("专属出口节点", "Dedicated Node")),
                h("div", { class: "xrgl-row", style: { flexWrap: "nowrap" } }, [
                  h("select", { class: "xrgl-select", style: { flex: 1 }, domProps: { value: this.lanModal.outbound }, on: { change: function (e) { self.lanModal.outbound = e.target.value; } } },
                    [h("option", { attrs: { value: "" } }, this.t("请选择节点...", "Select node..."))].concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); }))),
                  h("div", { class: "xrgl-row", style: { gap: "6px", flexShrink: 0 } }, [
                    sw(this.lanModal.outbound_global === "1", function (v) { self.lanModal.outbound_global = v ? "1" : "0"; }),
                    h("span", { style: { fontSize: "12.5px" } }, this.t("全局", "Global"))
                  ])
                ])
              ]) : null
            ])
          ]),
          h("div", { class: "xrgl-modal-foot" }, [
            h("button", { class: "xrgl-btn", on: { click: function () { self.lanModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "xrgl-btn primary", on: { click: this.doSaveLan } }, this.t("保存", "Save"))
          ])
        ])
      ]) : null;

      var body = homeView;
      if (this.activeTab === "routing") body = routingView;
      else if (this.activeTab === "access") body = accessView;
      else if (this.activeTab === "logs") body = logsView;

      return h("div", { class: "xrgl-wrap" }, [
        h("gl-title", { props: { title: "XRoute (Xray-Core)" } }),
        h("gl-card", [
          h("div", { class: "xrgl-tabs" }, [
            h("div", { class: "xrgl-tabs-nav" }, [
              h("div", { class: "xrgl-tab" + (this.activeTab === "home" ? " active" : ""), on: { click: function () { self.activeTab = "home"; } } }, this.t("首页", "Home")),
              h("div", { class: "xrgl-tab" + (this.activeTab === "routing" ? " active" : ""), on: { click: function () { self.activeTab = "routing"; } } }, this.t("分流与 DNS", "Routing & DNS")),
              h("div", { class: "xrgl-tab" + (this.activeTab === "access" ? " active" : ""), on: { click: function () { self.activeTab = "access"; } } }, this.t("访问控制", "Access Control")),
              h("div", { class: "xrgl-tab" + (this.activeTab === "logs" ? " active" : ""), on: { click: function () { self.activeTab = "logs"; self.loadLogs(); } } }, this.t("运行日志", "Logs"))
            ]),
            h("div", { class: "xrgl-row", style: { paddingBottom: "6px" } }, [
              h("span", { class: "xrgl-badge " + (rt.running ? "ok" : "err") }, [
                h("span", { class: "xrgl-dot" + (rt.running ? " live" : "") }),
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
        this.toastMsg ? h("div", { class: "xrgl-toast " + this.toastKind }, this.toastMsg) : null
      ]);
    }
  };

  if (typeof module !== "undefined") module.exports = XRouteApp;
  return XRouteApp;
})();
