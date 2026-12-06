/*
 * SPDX-License-Identifier: GPL-2.0-only
 * HomeProxy-Xray Native UI for GL.iNet SDK 4.x (Vue 2 / oui-httpd)
 */
(function () {
  "use strict";

  if (typeof document !== "undefined" && !document.getElementById("gl-hp-style")) {
    var st = document.createElement("style");
    st.id = "gl-hp-style";
    st.textContent = [
      ".hpgl-wrap { padding: 4px 0 28px; font-size: 13.5px; line-height: 1.5; }",
      ".hpgl-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; border-bottom: 1px solid rgba(140,140,140,0.22); padding-bottom: 8px; }",
      ".hpgl-tab { padding: 7px 14px; border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 13px; user-select: none; opacity: 0.78; transition: all .15s; }",
      ".hpgl-tab:hover { opacity: 1; background: rgba(128,128,128,0.12); }",
      ".hpgl-tab.active { opacity: 1; background: #2b6cb0; color: #fff; font-weight: 600; }",
      ".hpgl-subtabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 10px; border-bottom: 1px solid rgba(140,140,140,0.18); padding-bottom: 6px; }",
      ".hpgl-subtab { padding: 5px 12px; border-radius: 5px; cursor: pointer; font-size: 12.5px; opacity: 0.78; user-select: none; }",
      ".hpgl-subtab.active { opacity: 1; background: rgba(43,108,176,0.18); color: #3182ce; font-weight: 600; }",
      ".hpgl-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }",
      "@media (max-width: 900px) { .hpgl-grid2 { grid-template-columns: 1fr; } }",
      ".hpgl-card { border: 1px solid rgba(140,140,140,0.24); border-radius: 8px; padding: 12px 14px; background: rgba(128,128,128,0.04); display: flex; flex-direction: column; gap: 8px; }",
      ".hpgl-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 600; font-size: 13px; }",
      ".hpgl-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; }",
      ".hpgl-form-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }",
      ".hpgl-form-lbl { flex: 0 0 108px; font-weight: 600; font-size: 12.5px; white-space: nowrap; }",
      ".hpgl-form-ctl { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; }",
      ".hpgl-badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 10px; font-size: 12px; font-weight: 600; }",
      ".hpgl-badge.ok { background: rgba(46,160,67,0.16); color: #2da44e; }",
      ".hpgl-badge.err { background: rgba(207,34,46,0.16); color: #cf222e; }",
      ".hpgl-badge.warn { background: rgba(191,135,0,0.16); color: #bf8700; }",
      ".hpgl-badge.muted { background: rgba(128,128,128,0.16); }",
      ".hpgl-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 5px; border: 1px solid rgba(140,140,140,0.24); font-size: 12px; }",
      ".hpgl-btn { padding: 5px 11px; border-radius: 5px; border: 1px solid rgba(140,140,140,0.35); background: transparent; color: inherit; cursor: pointer; font-size: 12.5px; font-weight: 500; white-space: nowrap; }",
      ".hpgl-btn:hover:not(:disabled) { background: rgba(128,128,128,0.12); }",
      ".hpgl-btn:disabled { opacity: 0.5; cursor: not-allowed; }",
      ".hpgl-btn.primary { background: #2b6cb0; color: #fff; border-color: #2b6cb0; }",
      ".hpgl-btn.success { background: #27ae60; color: #fff; border-color: #27ae60; }",
      ".hpgl-btn.danger { color: #e53e3e; border-color: rgba(229,62,62,0.45); }",
      ".hpgl-btn.sm { padding: 2px 8px; font-size: 12px; }",
      ".hpgl-input, .hpgl-select, .hpgl-textarea { width: 100%; box-sizing: border-box; padding: 5px 9px; border-radius: 5px; border: 1px solid rgba(140,140,140,0.35); background: transparent; color: inherit; font-size: 12.5px; outline: none; }",
      ".hpgl-select option { background: var(--card-bg, #fff); color: var(--text-color, #222); }",
      ".hpgl-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; border: 1px solid rgba(140,140,140,0.22); border-radius: 6px; background: rgba(128,128,128,0.03); margin-bottom: 8px; }",
      ".hpgl-table-wrap { width: 100%; overflow-x: auto; }",
      ".hpgl-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }",
      ".hpgl-table th, .hpgl-table td { padding: 7px 8px; text-align: left; border-bottom: 1px solid rgba(140,140,140,0.16); }",
      ".hpgl-table th { font-weight: 600; opacity: 0.85; background: rgba(128,128,128,0.06); white-space: nowrap; }",
      ".hpgl-table tr.active-row { background: rgba(46,160,67,0.08); }",
      ".hpgl-pre { max-height: 360px; overflow: auto; margin: 0; padding: 10px; border-radius: 6px; background: rgba(0,0,0,0.82); color: #e2e8f0; font-family: Consolas, Monaco, monospace; font-size: 12px; white-space: pre-wrap; word-break: break-all; }",
      ".hpgl-modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.55); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; }",
      ".hpgl-modal { background: var(--card-bg, #fff); color: var(--text-color, #222); width: 560px; max-width: 100%; max-height: 88vh; border-radius: 10px; display: flex; flex-direction: column; box-shadow: 0 12px 32px rgba(0,0,0,0.3); overflow: hidden; border: 1px solid rgba(140,140,140,0.25); }",
      ".hpgl-modal-head { padding: 12px 16px; font-weight: 600; font-size: 15px; border-bottom: 1px solid rgba(140,140,140,0.2); display: flex; justify-content: space-between; align-items: center; }",
      ".hpgl-modal-body { padding: 14px 16px; overflow-y: auto; flex: 1; }",
      ".hpgl-modal-foot { padding: 10px 16px; border-top: 1px solid rgba(140,140,140,0.2); display: flex; justify-content: flex-end; gap: 8px; }",
      ".hpgl-toast { position: fixed; bottom: 22px; right: 22px; z-index: 10000; padding: 9px 16px; border-radius: 8px; background: #2b6cb0; color: #fff; font-weight: 500; box-shadow: 0 6px 18px rgba(0,0,0,0.25); }"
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
    /* Apply mask 0 + format bits */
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
    if (cfg.type === "socks") return "socks5://" + host + ":" + port + frag;
    if (cfg.type === "http") return (cfg.tls === "1" ? "https://" : "http://") + host + ":" + port + frag;
    return null;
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
    var len = utf.length, words = Array(16 * (((len + 8) - (len + 8) % 64) / 64 + 1) - 1);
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

  var HomeProxyApp = {
    name: "HomeProxyXrayGL",
    data: function () {
      return {
        loading: true,
        activeTab: "home",
        activeSubTab: "node",
        state: null,
        pollTimer: null,
        toastMsg: "",
        /* Dashboard controls */
        selMode: "proxy",
        selRegion: "china",
        busyAction: false,
        latBaidu: "-",
        latGoogle: "-",
        exitIp: "-",
        testingLat: false,
        updatingRes: {},
        /* Node toolbar */
        nodeSearch: "",
        tcpingMap: {},
        batchTesting: false,
        /* Basic form */
        basicForm: { ipv6_support: "0", proxy_nodes: [], balancer_strategy: "disabled", balancer_probe_url: "", balancer_probe_interval: "" },
        /* Subscription form */
        subForm: { auto_update: "0", auto_update_time: "2", update_via_proxy: "0", urlsText: "", filter_nodes: "disabled", keywordsText: "", user_agent: "" },
        /* DNS form */
        dnsForm: { dns_redirect: "1", direct_dns: "", proxy_dns: "https://1.1.1.1/dns-query", fallback_dns: "", fakedns_enabled: "0" },
        /* Lookup */
        lookupInput: "",
        lookupLines: [],
        /* Modals */
        qrModal: null,
        importModal: false,
        importText: "",
        ruleModal: null,
        lanModal: null,
        /* Logs */
        logSource: "xray-c",
        logText: ""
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
          var clean = u.replace(/#.*$/, "");
          var title = clean;
          try {
            var pu = new URL(u);
            title = pu.hash ? decodeURIComponent(pu.hash.slice(1)) : pu.hostname;
          } catch (e) {}
          return { hash: calcMd5(clean), title: title, url: u };
        });
      },
      nodeMap: function () {
        var m = {};
        var list = (this.state && this.state.nodes) || [];
        list.forEach(function (n) { m[n.id] = "[" + (n.type || "node") + "] " + (n.label || n.id); });
        return m;
      },
      visibleNodes: function () {
        var self = this;
        var list = (this.state && this.state.nodes) || [];
        var subHashes = {};
        this.subTabs.forEach(function (t) { subHashes[t.hash] = true; });
        var filtered = list.filter(function (n) {
          if (self.activeSubTab === "node") return !n.grouphash || !subHashes[n.grouphash];
          if (self.activeSubTab.indexOf("sub_") === 0) return n.grouphash === self.activeSubTab.slice(4);
          return false;
        });
        var q = (this.nodeSearch || "").trim().toLowerCase();
        if (!q) return filtered;
        return filtered.filter(function (n) {
          return (n.label + " " + n.address + " " + n.type).toLowerCase().indexOf(q) >= 0;
        });
      }
    },
    mounted: function () {
      var self = this;
      this.loadAll().then(function () {
        if (self.subTabs.length) self.activeSubTab = "sub_" + self.subTabs[0].hash;
      });
      this.pollTimer = setInterval(function () {
        if (self.activeTab === "home") self.pollStatus();
        else if (self.activeTab === "logs") self.loadLogs();
      }, 5000);
    },
    beforeDestroy: function () {
      if (this.pollTimer) clearInterval(this.pollTimer);
    },
    methods: {
      t: function (zh, en) { return this.isZh ? zh : en; },
      toast: function (msg) {
        var self = this;
        this.toastMsg = msg;
        setTimeout(function () { if (self.toastMsg === msg) self.toastMsg = ""; }, 2600);
      },
      callRpc: function (method, params, opts) {
        var fn = this.$rpcRequest || (typeof window !== "undefined" && window.$rpcRequest);
        if (fn) {
          return fn("call", ["sid", "homeproxy", method, params || {}], opts || { timeout: 30000 });
        }
        var m = document.cookie.match(/(?:^|;\s*)Admin-Token=([^;]+)/);
        var sid = m ? decodeURIComponent(m[1]) : "";
        return fetch("/rpc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "call", params: [sid, "homeproxy", method, params || {}] })
        }).then(function (r) { return r.json(); }).then(function (j) { return j.result || j; });
      },
      loadAll: function () {
        var self = this;
        this.loading = true;
        return this.callRpc("get_all").then(function (res) {
          self.state = res;
          self.selMode = (res.mode && res.mode.effective_mode) || "proxy";
          self.selRegion = (res.config && res.config.routing_preset) || "china";
          self.basicForm = {
            ipv6_support: (res.config && res.config.ipv6_support) || "0",
            proxy_nodes: (res.config && res.config.proxy_nodes) || [],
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
            user_agent: (res.subscription && res.subscription.user_agent) || ""
          };
          self.dnsForm = Object.assign({ dns_redirect: "1", direct_dns: "", proxy_dns: "https://1.1.1.1/dns-query", fallback_dns: "", fakedns_enabled: "0" }, res.dns || {});
          self.loading = false;
        }).catch(function (err) {
          self.loading = false;
          self.toast("RPC Error: " + String(err && err.message || err));
        });
      },
      pollStatus: function () {
        var self = this;
        this.callRpc("get_status").then(function (res) {
          if (self.state && res) {
            self.state.runtime = res.runtime || self.state.runtime;
            self.state.mode = res.mode || self.state.mode;
            self.state.geoip = res.geoip || self.state.geoip;
            self.state.geosite = res.geosite || self.state.geosite;
          }
        }).catch(function () {});
      },
      doService: function (action) {
        var self = this;
        this.busyAction = true;
        this.callRpc("service_action", { action: action }).then(function () {
          self.toast(self.t("已发送服务指令：" + action, "Service action sent: " + action));
          setTimeout(function () { self.busyAction = false; self.loadAll(); }, 1800);
        }).catch(function () { self.busyAction = false; });
      },
      doSwitchMode: function () {
        var self = this;
        this.callRpc("set_mode", { mode: this.selMode }).then(function (res) {
          if (res && res.result === false) self.toast(res.error || "Failed");
          else { self.toast(self.t("运行模式已切换", "Mode switched")); setTimeout(function () { self.loadAll(); }, 1000); }
        });
      },
      doApplyRegion: function () {
        var self = this;
        this.callRpc("preset_apply", { preset: this.selRegion, node: "-" }).then(function (res) {
          if (res && res.result === false) self.toast(res.error || "Failed");
          else { self.toast(self.t("地区预设已应用", "Region preset applied")); setTimeout(function () { self.loadAll(); }, 1200); }
        });
      },
      doSaveBasic: function () {
        var self = this;
        this.callRpc("save_basic", this.basicForm).then(function () {
          self.toast(self.t("基础选项已保存并重载", "Options saved and reloading"));
          setTimeout(function () { self.loadAll(); }, 1000);
        });
      },
      doUpdateRes: function (rtype) {
        var self = this;
        this.$set(this.updatingRes, rtype, true);
        this.callRpc("res_update", { type: rtype, lang: (navigator && navigator.language) || "" }).then(function (res) {
          self.$set(self.updatingRes, rtype, false);
          if (res && res.auto_region) {
            self.toast(self.t("GeoData 已就绪，已自动切换至地区：" + res.auto_region, "GeoData ready, switched to: " + res.auto_region));
          } else if (res && (res.status === 0 || res.status === 3)) {
            self.toast(rtype.toUpperCase() + " " + self.t("已是最新", "updated"));
          } else {
            self.toast(rtype.toUpperCase() + " " + self.t("更新失败", "update failed"));
          }
          self.loadAll();
        }).catch(function () { self.$set(self.updatingRes, rtype, false); });
      },
      doTestLatency: function () {
        var self = this;
        this.testingLat = true;
        this.latBaidu = "..."; this.latGoogle = "..."; this.exitIp = "...";
        Promise.all([
          this.callRpc("latency_check", { site: "baidu" }).then(function (r) { self.latBaidu = r && r.ok ? (r.ms + " ms") : self.t("超时", "timeout"); }),
          this.callRpc("latency_check", { site: "google" }).then(function (r) { self.latGoogle = r && r.ok ? (r.ms + " ms") : self.t("超时", "timeout"); }),
          this.callRpc("egress_ip").then(function (r) { self.exitIp = r && r.ok && r.ip ? (r.ip + (r.cc ? (" · " + r.cc) : "")) : self.t("失败", "N/A"); })
        ]).finally(function () { self.testingLat = false; });
      },
      doActivateNode: function (id) {
        var self = this;
        this.callRpc("set_main_node", { node: id }).then(function () {
          self.toast(self.t("已切换主代理节点", "Active node switched"));
          setTimeout(function () { self.loadAll(); }, 1000);
        });
      },
      doNodeTcping: function (id) {
        var self = this;
        this.$set(this.tcpingMap, id, "...");
        return this.callRpc("node_tcping", { node: id }).then(function (r) {
          self.$set(self.tcpingMap, id, r && r.ok ? (r.ms + " ms") : self.t("超时", "timeout"));
        }).catch(function () { self.$set(self.tcpingMap, id, self.t("错误", "err")); });
      },
      doBatchTcping: function () {
        var self = this;
        var list = this.visibleNodes.slice();
        if (!list.length) return;
        this.batchTesting = true;
        var idx = 0;
        function worker() {
          if (idx >= list.length) return Promise.resolve();
          var n = list[idx++];
          return self.doNodeTcping(n.id).then(worker);
        }
        var ws = [];
        for (var i = 0; i < 6; i++) ws.push(worker());
        Promise.all(ws).finally(function () { self.batchTesting = false; });
      },
      openQr: function (title, link) {
        this.qrModal = { title: title, link: link, svg: renderQrSvg(link, 230) };
      },
      copyText: function (txt) {
        var ta = document.createElement("textarea");
        ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); this.toast(this.t("已复制链接", "Link copied")); } catch (e) {}
        document.body.removeChild(ta);
      },
      doSaveSub: function () {
        var self = this;
        var urls = this.subForm.urlsText.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        var kws = this.subForm.keywordsText.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        this.callRpc("save_subscription", {
          auto_update: this.subForm.auto_update,
          auto_update_time: this.subForm.auto_update_time,
          update_via_proxy: this.subForm.update_via_proxy,
          subscription_url: urls,
          filter_nodes: this.subForm.filter_nodes,
          filter_keywords: kws,
          user_agent: this.subForm.user_agent
        }).then(function () { self.toast(self.t("订阅设置已保存", "Subscription settings saved")); self.loadAll(); });
      },
      doUpdateSubs: function () {
        var self = this;
        this.toast(self.t("正在拉取订阅...", "Updating subscriptions..."));
        this.callRpc("update_subscriptions").then(function () {
          self.toast(self.t("订阅更新完成", "Subscriptions updated"));
          self.loadAll();
        });
      },
      doLookup: function (action) {
        var self = this;
        var q = (this.lookupInput || "").trim();
        if (!q) return;
        this.lookupLines = [this.t("查询中...", "Querying...")];
        this.callRpc("geo_lookup", { query: q, action: action }).then(function (res) {
          if (!res || !res.ok) { self.lookupLines = [(res && res.error) || "Failed"]; return; }
          var out = [];
          if (action === "match") {
            out.push(self.t("查询目标：", "Target: ") + res.query + (res.lists && res.lists.length ? (" · Geo: " + res.lists.join(", ")) : ""));
            if (res.matches && res.matches.length)
              out.push(self.t("匹配规则：", "Matched rules: ") + res.matches.map(function (r) { return r.label + " [" + r.engine + " -> " + r.outbound + "]"; }).join(" ; "));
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
      doSaveDns: function () {
        var self = this;
        this.callRpc("save_dns", this.dnsForm).then(function () {
          self.toast(self.t("DNS 设置已保存并重载", "DNS saved and reloading"));
          self.loadAll();
        });
      },
      doSaveRule: function () {
        var self = this;
        var r = this.ruleModal;
        this.callRpc("save_rule", {
          id: r.id || "",
          label: r.label,
          enabled: r.enabled,
          engine: r.engine,
          outbound: r.outbound,
          domains: (r.domainsText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          geosite: (r.geositeText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          geoip: (r.geoipText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          ip_cidr: (r.cidrText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
          port: (r.portText || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean)
        }).then(function () {
          self.ruleModal = null;
          self.toast(self.t("分流规则已保存", "Routing rule saved"));
          self.loadAll();
        });
      },
      doSaveLan: function () {
        var self = this;
        var l = this.lanModal;
        this.callRpc("save_lan_host", l).then(function () {
          self.lanModal = null;
          self.toast(self.t("设备规则已保存", "Device rule saved"));
          self.loadAll();
        });
      },
      loadLogs: function () {
        var self = this;
        this.callRpc("get_logs", { type: this.logSource }).then(function (r) {
          self.logText = (r && r.content) ? r.content : self.t("日志为空", "Log is empty.");
        });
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

      var st = this.state || {};
      var rt = st.runtime || {};
      var md = st.mode || {};
      var cfg = st.config || {};
      var ft = st.features || {};
      var isForcedGlobal = !!md.forced_global;
      var effMode = md.effective_mode || "proxy";

      /* 2x2 Dashboard */
      var card1 = h("div", { class: "hpgl-card", style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } }, [
        h("div", { style: { display: "flex", flexDirection: "column", gap: "7px", flex: 1, minWidth: 0 } }, [
          h("div", { class: "hpgl-card-head" }, [h("span", this.t("代理状态", "Proxy Status"))]),
          h("div", [
            h("span", { class: "hpgl-badge " + (rt.running ? "ok" : "err") },
              (rt.running ? "● Xray " : "○ Xray ") + (ft.version ? ("v" + ft.version + " ") : "") + (rt.running ? this.t("运行中", "RUNNING") : this.t("未运行", "STOPPED")))
          ]),
          h("div", { class: "hpgl-row" }, [
            rt.pid > 0 ? h("span", { class: "hpgl-badge muted" }, "PID " + rt.pid + " · " + (rt.rss_mb || 0) + " MB") : null,
            rt.user ? h("span", { class: "hpgl-badge " + (rt.user === "homeproxy" ? "ok" : "warn") }, rt.user) : null,
            rt.dns_guard_active ? h("span", { class: "hpgl-badge ok" }, "DNS-Guard OK") : null
          ]),
          h("div", { class: "hpgl-row" }, [
            h("span", this.t("当前节点：", "Active Node: ")),
            h("strong", this.nodeMap[cfg.main_node] || this.t("无", "None"))
          ])
        ]),
        h("div", { style: { display: "flex", flexDirection: "column", gap: "5px", flexShrink: 0 } }, [
          h("button", { class: "hpgl-btn success sm", attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("start"); } } }, this.t("启动", "Start")),
          h("button", { class: "hpgl-btn danger sm", attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("stop"); } } }, this.t("停止", "Stop")),
          h("button", { class: "hpgl-btn primary sm", attrs: { disabled: this.busyAction }, on: { click: function () { self.doService("reload"); } } }, this.t("重载", "Reload")),
          ft.hp_has_conntrack ? h("button", { class: "hpgl-btn sm", on: { click: function () { self.callRpc("conntrack_flush").then(function () { self.toast(self.t("已清空连接跟踪表", "Conntrack flushed")); }); } } }, this.t("清空 CT", "Flush CT")) : null
        ])
      ]);

      var card2 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-card-head" }, [
          h("label", { style: { display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer" } }, [
            h("span", this.t("透明代理", "Transparent Proxy")),
            h("input", {
              attrs: { type: "checkbox" },
              domProps: { checked: cfg.enabled === "1" },
              on: { change: function (ev) { self.doService(ev.target.checked ? "start" : "stop"); } }
            })
          ]),
          h("span", { class: "hpgl-badge " + (isForcedGlobal ? "err" : (effMode === "global" ? "warn" : "ok")) },
            isForcedGlobal ? this.t("强制全局（无 GeoData）", "Forced Global (No GeoData)") : (effMode === "global" ? this.t("全局模式", "Global Mode") : this.t("代理模式", "Proxy Mode")))
        ]),
        h("div", { class: "hpgl-row" }, [
          h("strong", this.t("运行模式", "Running Mode")),
          h("select", { class: "hpgl-select", style: { flex: 1, minWidth: "120px" }, domProps: { value: this.selMode }, on: { change: function (e) { self.selMode = e.target.value; } } }, [
            h("option", { attrs: { value: "proxy", disabled: isForcedGlobal } }, this.t("代理模式", "Proxy Mode")),
            h("option", { attrs: { value: "global" } }, this.t("全局模式", "Global Mode"))
          ]),
          h("button", { class: "hpgl-btn primary sm", on: { click: this.doSwitchMode } }, this.t("切换", "Switch"))
        ]),
        isForcedGlobal
          ? h("div", { class: "hpgl-row" }, [h("span", { class: "hpgl-badge warn" }, this.t("缺少 GeoData，请先更新下方 GeoIP 与 GeoSite 以启用地区设置", "Update GeoIP & GeoSite below to enable Region Settings"))])
          : (effMode === "global"
            ? h("div", { style: { fontSize: "12px", opacity: 0.78 } }, this.t("所有非局域网流量均通过代理转发。", "All non-LAN traffic is forwarded through proxy."))
            : h("div", { class: "hpgl-row" }, [
              h("strong", this.t("地区设置", "Region Settings")),
              h("select", { class: "hpgl-select", style: { flex: 1, minWidth: "120px" }, domProps: { value: this.selRegion }, on: { change: function (e) { self.selRegion = e.target.value; } } },
                REGIONS.map(function (r) { return h("option", { attrs: { value: r[0] } }, r[1]); })),
              h("button", { class: "hpgl-btn sm", on: { click: this.doApplyRegion } }, this.t("应用", "Apply"))
            ]))
      ]);

      var card3 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-card-head" }, [
          h("span", this.t("节点与代理选项", "Proxy & Node Options")),
          h("button", { class: "hpgl-btn primary sm", on: { click: this.doSaveBasic } }, this.t("保存", "Save"))
        ]),
        h("div", { class: "hpgl-form-row", style: { marginBottom: "2px" } }, [
          h("span", { class: "hpgl-form-lbl" }, this.t("IPv6 支持", "IPv6 Support")),
          h("div", { class: "hpgl-form-ctl" }, [
            h("input", { attrs: { type: "checkbox" }, domProps: { checked: this.basicForm.ipv6_support === "1" }, on: { change: function (e) { self.basicForm.ipv6_support = e.target.checked ? "1" : "0"; } } })
          ])
        ]),
        h("div", { class: "hpgl-form-row", style: { marginBottom: "2px" } }, [
          h("span", { class: "hpgl-form-lbl" }, this.t("代理节点", "Proxy Node")),
          h("div", { class: "hpgl-form-ctl" }, [
            h("select", {
              class: "hpgl-select",
              domProps: { value: (this.basicForm.proxy_nodes && this.basicForm.proxy_nodes[0]) || "" },
              on: { change: function (e) { self.basicForm.proxy_nodes = e.target.value ? [e.target.value] : []; } }
            }, [h("option", { attrs: { value: "" } }, "-- " + this.t("请选择节点", "Select node") + " --")].concat(
              (st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })
            ))
          ])
        ]),
        h("div", { class: "hpgl-form-row", style: { marginBottom: "0" } }, [
          h("span", { class: "hpgl-form-lbl" }, this.t("负载均衡", "Load Balancing")),
          h("div", { class: "hpgl-form-ctl" }, [
            h("select", {
              class: "hpgl-select",
              domProps: { value: this.basicForm.balancer_strategy },
              on: { change: function (e) { self.basicForm.balancer_strategy = e.target.value; } }
            }, [
              h("option", { attrs: { value: "disabled" } }, this.t("禁用（仅主节点）", "Disabled")),
              h("option", { attrs: { value: "leastPing" } }, "Least Ping"),
              h("option", { attrs: { value: "roundRobin" } }, "Round Robin"),
              h("option", { attrs: { value: "random" } }, "Random")
            ])
          ])
        ])
      ]);

      var card4 = h("div", { class: "hpgl-card" }, [
        h("div", { class: "hpgl-row" }, [
          h("div", { class: "hpgl-chip" }, [
            h("strong", "GeoIP"),
            h("span", { class: "hpgl-badge " + (st.geoip && st.geoip.version ? "ok" : "err") }, (st.geoip && st.geoip.version) || this.t("未找到", "missing")),
            h("button", { class: "hpgl-btn primary sm", attrs: { disabled: !!this.updatingRes.geoip }, on: { click: function () { self.doUpdateRes("geoip"); } } }, this.updatingRes.geoip ? "..." : this.t("更新", "Update"))
          ]),
          h("div", { class: "hpgl-chip" }, [
            h("strong", "GeoSite"),
            h("span", { class: "hpgl-badge " + (st.geosite && st.geosite.version ? "ok" : "err") }, (st.geosite && st.geosite.version) || this.t("未找到", "missing")),
            h("button", { class: "hpgl-btn primary sm", attrs: { disabled: !!this.updatingRes.geosite }, on: { click: function () { self.doUpdateRes("geosite"); } } }, this.updatingRes.geosite ? "..." : this.t("更新", "Update"))
          ])
        ]),
        h("div", { style: { borderTop: "1px solid rgba(140,140,140,0.18)", paddingTop: "8px", display: "flex", flexDirection: "column", gap: "8px" } }, [
          h("div", { class: "hpgl-card-head" }, [
            h("span", this.t("延迟测试", "Latency Test")),
            h("button", { class: "hpgl-btn primary sm", attrs: { disabled: this.testingLat }, on: { click: this.doTestLatency } }, this.testingLat ? "..." : this.t("全部测试", "Test All"))
          ]),
          h("div", { class: "hpgl-row" }, [
            h("div", { class: "hpgl-chip" }, [h("span", this.t("百度", "BaiDu")), h("span", { class: "hpgl-badge muted" }, this.latBaidu)]),
            h("div", { class: "hpgl-chip" }, [h("span", "Google"), h("span", { class: "hpgl-badge muted" }, this.latGoogle)]),
            h("div", { class: "hpgl-chip" }, [h("span", this.t("代理出口", "Exit IP")), h("span", { class: "hpgl-badge muted" }, this.exitIp)])
          ])
        ])
      ]);

      /* Home Tab: 2x2 Grid + Nodes & Subscriptions */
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

      var subPanel = this.activeSubTab === "settings"
        ? h("div", [
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("自动更新", "Auto Update")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { attrs: { type: "checkbox" }, domProps: { checked: this.subForm.auto_update === "1" }, on: { change: function (e) { self.subForm.auto_update = e.target.checked ? "1" : "0"; } } }),
              h("span", { style: { fontSize: "12px", opacity: 0.75 } }, this.t("同时自动更新订阅与 GeoData", "Auto update subscriptions and GeoData"))
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("通过代理更新", "Update via Proxy")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { attrs: { type: "checkbox" }, domProps: { checked: this.subForm.update_via_proxy === "1" }, on: { change: function (e) { self.subForm.update_via_proxy = e.target.checked ? "1" : "0"; } } })
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("订阅链接", "Subscription URLs")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("textarea", { class: "hpgl-textarea", attrs: { rows: 3, placeholder: "https://..." }, domProps: { value: this.subForm.urlsText }, on: { input: function (e) { self.subForm.urlsText = e.target.value; } } })
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("节点过滤", "Filter Nodes")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("select", { class: "hpgl-select", style: { width: "160px" }, domProps: { value: this.subForm.filter_nodes }, on: { change: function (e) { self.subForm.filter_nodes = e.target.value; } } }, [
                h("option", { attrs: { value: "disabled" } }, this.t("禁用", "Disable")),
                h("option", { attrs: { value: "blacklist" } }, this.t("黑名单", "Blacklist")),
                h("option", { attrs: { value: "whitelist" } }, this.t("白名单", "Whitelist"))
              ]),
              h("input", { class: "hpgl-input", attrs: { placeholder: this.t("过滤关键词（每行一个，可用逗号分隔）", "Filter keywords") }, domProps: { value: this.subForm.keywordsText.replace(/\n/g, ",") }, on: { input: function (e) { self.subForm.keywordsText = e.target.value.replace(/,/g, "\n"); } } })
            ])
          ]),
          h("div", { class: "hpgl-row", style: { marginTop: "10px" } }, [
            h("button", { class: "hpgl-btn primary", on: { click: this.doSaveSub } }, this.t("保存当前设置", "Save Settings")),
            h("button", { class: "hpgl-btn success", on: { click: this.doUpdateSubs } }, this.t("更新订阅节点", "Update Subscriptions")),
            h("button", { class: "hpgl-btn danger", on: { click: function () { self.callRpc("remove_sub_nodes").then(function () { self.toast(self.t("已清空订阅节点", "Subscription nodes removed")); self.loadAll(); }); } } }, this.t("清空订阅节点", "Remove Sub Nodes"))
          ])
        ])
        : h("div", [
          h("div", { class: "hpgl-toolbar" }, [
            h("div", { class: "hpgl-row", style: { flex: 1 } }, [
              h("input", { class: "hpgl-input", style: { maxWidth: "260px" }, attrs: { type: "search", placeholder: this.t("按名称或地址筛选节点...", "Filter nodes...") }, domProps: { value: this.nodeSearch }, on: { input: function (e) { self.nodeSearch = e.target.value; } } }),
              h("span", { style: { fontSize: "12px", opacity: 0.75 } }, String(this.visibleNodes.length))
            ]),
            h("div", { class: "hpgl-row" }, [
              curSubMeta ? h("button", { class: "hpgl-btn sm", on: { click: function () { self.openQr(curSubMeta.title, curSubMeta.url); } } }, this.t("订阅二维码", "Sub QR")) : null,
              h("button", { class: "hpgl-btn primary sm", attrs: { disabled: this.batchTesting }, on: { click: this.doBatchTcping } }, this.batchTesting ? "..." : this.t("全部测速 (TCPing)", "Test All (TCPing)"))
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
              h("tbody", this.visibleNodes.map(function (n) {
                var isCur = cfg.main_node === n.id;
                return h("tr", { class: isCur ? "active-row" : "" }, [
                  h("td", n.label),
                  h("td", [
                    isCur
                      ? h("span", { class: "hpgl-badge ok" }, "● " + self.t("当前", "Current"))
                      : h("button", { class: "hpgl-btn sm primary", on: { click: function () { self.doActivateNode(n.id); } } }, self.t("启用", "Activate"))
                  ]),
                  h("td", n.type),
                  h("td", n.address),
                  h("td", n.port),
                  h("td", [
                    h("button", { class: "hpgl-btn sm", on: { click: function () { self.doNodeTcping(n.id); } } }, self.tcpingMap[n.id] || self.t("测试", "Test"))
                  ]),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    h("button", {
                      class: "hpgl-btn sm",
                      style: { marginRight: "4px" },
                      on: {
                        click: function () {
                          var link = buildShareLink(n);
                          if (!link) self.toast(self.t("该节点类型暂不支持二维码", "QR not supported"));
                          else self.openQr(n.label, link);
                        }
                      }
                    }, this.t("二维码", "QR")),
                    self.activeSubTab === "node"
                      ? h("button", { class: "hpgl-btn danger sm", on: { click: function () { self.callRpc("delete_node", { id: n.id }).then(function () { self.loadAll(); }); } } }, this.t("删除", "Del"))
                      : null
                  ])
                ]);
              }))
            ])
          ])
        ]);

      var homeView = h("div", [
        h("div", { class: "hpgl-grid2" }, [card1, card2, card3, card4]),
        subTabsBar,
        subPanel
      ]);

      /* Routing & DNS Tab */
      var routingView = h("div", [
        h("div", { class: "hpgl-card", style: { marginBottom: "14px" } }, [
          h("div", { class: "hpgl-card-head" }, [
            h("span", this.t("DNS 与透明代理设置", "DNS Settings")),
            h("button", { class: "hpgl-btn primary sm", on: { click: this.doSaveDns } }, this.t("保存并应用", "Save & Apply"))
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("DNS 劫持", "DNS Redirect")),
            h("div", { class: "hpgl-form-ctl" }, [
              h("input", { attrs: { type: "checkbox" }, domProps: { checked: this.dnsForm.dns_redirect === "1" }, on: { change: function (e) { self.dnsForm.dns_redirect = e.target.checked ? "1" : "0"; } } }),
              h("span", { style: { marginLeft: "16px", fontWeight: 600 } }, "FakeDNS"),
              h("input", { attrs: { type: "checkbox" }, domProps: { checked: this.dnsForm.fakedns_enabled === "1" }, on: { change: function (e) { self.dnsForm.fakedns_enabled = e.target.checked ? "1" : "0"; } } })
            ])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("直连 DNS (ECS)", "Direct DNS")),
            h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", attrs: { placeholder: "223.5.5.5 / empty = ISP WAN DNS" }, domProps: { value: this.dnsForm.direct_dns }, on: { input: function (e) { self.dnsForm.direct_dns = e.target.value; } } })])
          ]),
          h("div", { class: "hpgl-form-row" }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("代理 DNS (无ECS)", "Proxy DNS")),
            h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", domProps: { value: this.dnsForm.proxy_dns }, on: { input: function (e) { self.dnsForm.proxy_dns = e.target.value; } } })])
          ]),
          h("div", { class: "hpgl-form-row", style: { marginBottom: 0 } }, [
            h("span", { class: "hpgl-form-lbl" }, this.t("兜底 DNS (ECS)", "Fallback DNS")),
            h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", attrs: { placeholder: "https://8.8.8.8/dns-query" }, domProps: { value: this.dnsForm.fallback_dns }, on: { input: function (e) { self.dnsForm.fallback_dns = e.target.value; } } })])
          ])
        ]),
        h("div", { class: "hpgl-card", style: { marginBottom: "14px" } }, [
          h("div", { class: "hpgl-card-head" }, [
            h("span", this.t("分流规则", "Routing Rules")),
            h("button", {
              class: "hpgl-btn primary sm",
              on: { click: function () { self.ruleModal = { id: "", label: "", enabled: "1", engine: "xray", outbound: "proxy-out", domainsText: "", geositeText: "", geoipText: "", cidrText: "", portText: "" }; } }
            }, "+ " + this.t("新增自定义规则", "Add Rule"))
          ]),
          h("div", { class: "hpgl-table-wrap" }, [
            h("table", { class: "hpgl-table" }, [
              h("thead", [h("tr", [
                h("th", this.t("名称", "Label")),
                h("th", this.t("启用", "On")),
                h("th", this.t("引擎", "Engine")),
                h("th", this.t("匹配条件", "Match")),
                h("th", this.t("策略 / 出站", "Outbound")),
                h("th", this.t("操作", "Actions"))
              ])]),
              h("tbody", (st.rules || []).map(function (r) {
                var isPreset = /^rule_(nft|xray)_/.test(r.id);
                var sum = [].concat(r.geosite.map(function (x) { return "geosite:" + x; }), r.domains, r.geoip.map(function (x) { return "geoip:" + x; }), r.ip_cidr, r.port.map(function (x) { return "port:" + x; })).slice(0, 4).join(", ");
                return h("tr", [
                  h("td", r.label),
                  h("td", [h("input", { attrs: { type: "checkbox" }, domProps: { checked: r.enabled === "1" }, on: { change: function (e) { self.callRpc("toggle_rule", { id: r.id, enabled: e.target.checked ? "1" : "0" }).then(function () { self.loadAll(); }); } } })]),
                  h("td", r.engine === "nft" ? "NFT" : "Xray"),
                  h("td", { style: { maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, sum || "-"),
                  h("td", self.nodeMap[r.outbound] || r.outbound),
                  h("td", { style: { whiteSpace: "nowrap" } }, [
                    h("button", {
                      class: "hpgl-btn sm",
                      style: { marginRight: "4px" },
                      on: {
                        click: function () {
                          self.ruleModal = {
                            id: r.id, label: r.label, enabled: r.enabled, engine: r.engine,
                            outbound: r.action === "reject" ? "block-out" : r.outbound,
                            domainsText: r.domains.join("\n"), geositeText: r.geosite.join(","),
                            geoipText: r.geoip.join(","), cidrText: r.ip_cidr.join("\n"), portText: r.port.join(",")
                          };
                        }
                      }
                    }, self.t("编辑", "Edit")),
                    !isPreset ? h("button", { class: "hpgl-btn danger sm", on: { click: function () { self.callRpc("delete_rule", { id: r.id }).then(function () { self.loadAll(); }); } } }, self.t("删除", "Del")) : null
                  ])
                ]);
              }))
            ])
          ])
        ]),
        h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-row" }, [
            h("strong", this.t("分流与 IP 查询：", "Routing & IP Lookup:")),
            h("input", {
              class: "hpgl-input", style: { flex: 1, minWidth: "180px", maxWidth: "320px" },
              attrs: { placeholder: "https://www.google.com/ or 114.114.114.114" },
              domProps: { value: this.lookupInput },
              on: { input: function (e) { self.lookupInput = e.target.value; }, keydown: function (e) { if (e.key === "Enter") self.doLookup("match"); } }
            }),
            h("button", { class: "hpgl-btn primary sm", on: { click: function () { self.doLookup("match"); } } }, this.t("匹配规则", "Match Rules")),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.doLookup("direct_dns"); } } }, this.t("直连 DNS 查询 IP", "Direct DNS")),
            h("button", { class: "hpgl-btn sm", on: { click: function () { self.doLookup("proxy_dns"); } } }, this.t("代理 DNS 查询 IP", "Proxy DNS"))
          ]),
          this.lookupLines.length ? h("div", { style: { fontSize: "12.5px", lineHeight: 1.65 } }, this.lookupLines.map(function (l) { return h("div", l); })) : null
        ])
      ]);

      /* Access Control Tab */
      var accessView = h("div", [
        h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-card-head" }, [
            h("span", this.t("局域网设备控制", "LAN Device Control")),
            h("button", {
              class: "hpgl-btn primary sm",
              on: { click: function () { self.lanModal = { id: "", label: "", enabled: "1", target: "", mode: "bypass", outbound: "", outbound_global: "0" }; } }
            }, "+ " + this.t("添加设备规则", "Add Device"))
          ]),
          h("div", { class: "hpgl-table-wrap" }, [
            h("table", { class: "hpgl-table" }, [
              h("thead", [h("tr", [
                h("th", this.t("设备名称", "Device")),
                h("th", "MAC / IP"),
                h("th", this.t("策略", "Policy")),
                h("th", this.t("操作", "Actions"))
              ])]),
              h("tbody", (st.lan_hosts || []).map(function (lh) {
                return h("tr", [
                  h("td", lh.label || "-"),
                  h("td", lh.target),
                  h("td", lh.mode + (lh.outbound ? (" -> " + (self.nodeMap[lh.outbound] || lh.outbound)) : "")),
                  h("td", [
                    h("button", { class: "hpgl-btn danger sm", on: { click: function () { self.callRpc("delete_lan_host", { id: lh.id }).then(function () { self.loadAll(); }); } } }, self.t("删除", "Delete"))
                  ])
                ]);
              }))
            ])
          ])
        ])
      ]);

      /* Logs Tab */
      var logsView = h("div", [
        h("div", { class: "hpgl-card" }, [
          h("div", { class: "hpgl-card-head" }, [
            h("div", { class: "hpgl-row" }, [
              h("select", { class: "hpgl-select", style: { width: "160px" }, domProps: { value: this.logSource }, on: { change: function (e) { self.logSource = e.target.value; self.loadLogs(); } } }, [
                h("option", { attrs: { value: "xray-c" } }, this.t("Xray 客户端日志", "Xray Client Log")),
                h("option", { attrs: { value: "homeproxy" } }, this.t("HomeProxy 日志", "HomeProxy Log"))
              ]),
              h("button", { class: "hpgl-btn sm", on: { click: this.loadLogs } }, this.t("刷新", "Refresh")),
              h("button", { class: "hpgl-btn danger sm", on: { click: function () { self.callRpc("clean_log", { type: self.logSource }).then(function () { self.loadLogs(); }); } } }, this.t("清空日志", "Clean Log"))
            ])
          ]),
          h("pre", { class: "hpgl-pre" }, this.logText || this.t("点击刷新加载日志...", "Click Refresh..."))
        ])
      ]);

      /* Modals */
      var qrModalEl = this.qrModal ? h("div", { class: "hpgl-modal-mask", on: { click: function (e) { if (e.target === e.currentTarget) self.qrModal = null; } } }, [
        h("div", { class: "hpgl-modal" }, [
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

      var ruleModalEl = this.ruleModal ? h("div", { class: "hpgl-modal-mask" }, [
        h("div", { class: "hpgl-modal" }, [
          h("div", { class: "hpgl-modal-head" }, [h("span", this.ruleModal.id ? this.t("编辑分流规则", "Edit Rule") : this.t("新增分流规则", "Add Rule"))]),
          h("div", { class: "hpgl-modal-body" }, [
            h("div", { class: "hpgl-form-row" }, [h("span", { class: "hpgl-form-lbl" }, this.t("名称", "Label")), h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", domProps: { value: this.ruleModal.label }, on: { input: function (e) { self.ruleModal.label = e.target.value; } } })])]),
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("策略 / 出站", "Outbound")),
              h("div", { class: "hpgl-form-ctl" }, [
                h("select", { class: "hpgl-select", domProps: { value: this.ruleModal.outbound }, on: { change: function (e) { self.ruleModal.outbound = e.target.value; } } }, [
                  h("option", { attrs: { value: "proxy-out" } }, this.t("主代理", "Main Proxy")),
                  h("option", { attrs: { value: "direct-out" } }, this.t("直连", "Direct")),
                  h("option", { attrs: { value: "block-out" } }, this.t("拦截", "Reject")),
                  h("option", { attrs: { value: "auto" } }, this.t("自动（跟随兜底 DNS）", "Auto"))
                ].concat((st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); })))
              ])
            ]),
            h("div", { class: "hpgl-form-row" }, [h("span", { class: "hpgl-form-lbl" }, this.t("自定义域名", "Domains")), h("div", { class: "hpgl-form-ctl" }, [h("textarea", { class: "hpgl-textarea", attrs: { rows: 3, placeholder: "openai.com\nnetflix.com" }, domProps: { value: this.ruleModal.domainsText }, on: { input: function (e) { self.ruleModal.domainsText = e.target.value; } } })])]),
            h("div", { class: "hpgl-form-row" }, [h("span", { class: "hpgl-form-lbl" }, "GeoSite"), h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", attrs: { placeholder: "google,gfw" }, domProps: { value: this.ruleModal.geositeText }, on: { input: function (e) { self.ruleModal.geositeText = e.target.value; } } })])]),
            h("div", { class: "hpgl-form-row" }, [h("span", { class: "hpgl-form-lbl" }, "GeoIP"), h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", attrs: { placeholder: "cn,private" }, domProps: { value: this.ruleModal.geoipText }, on: { input: function (e) { self.ruleModal.geoipText = e.target.value; } } })])])
          ]),
          h("div", { class: "hpgl-modal-foot" }, [
            h("button", { class: "hpgl-btn", on: { click: function () { self.ruleModal = null; } } }, this.t("取消", "Cancel")),
            h("button", { class: "hpgl-btn primary", on: { click: this.doSaveRule } }, this.t("保存", "Save"))
          ])
        ])
      ]) : null;

      var lanModalEl = this.lanModal ? h("div", { class: "hpgl-modal-mask" }, [
        h("div", { class: "hpgl-modal" }, [
          h("div", { class: "hpgl-modal-head" }, [h("span", this.t("添加局域网设备规则", "Add LAN Device Rule"))]),
          h("div", { class: "hpgl-modal-body" }, [
            h("div", { class: "hpgl-form-row" }, [h("span", { class: "hpgl-form-lbl" }, this.t("设备名称", "Device")), h("div", { class: "hpgl-form-ctl" }, [h("input", { class: "hpgl-input", domProps: { value: this.lanModal.label }, on: { input: function (e) { self.lanModal.label = e.target.value; } } })])]),
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, "MAC / IP"),
              h("div", { class: "hpgl-form-ctl" }, [
                h("select", { class: "hpgl-select", domProps: { value: this.lanModal.target }, on: { change: function (e) { self.lanModal.target = e.target.value; } } },
                  [h("option", { attrs: { value: "" } }, "-- " + this.t("选择在线设备", "Select online device") + " --")].concat(
                    (st.dhcp_leases || []).map(function (d) { return h("option", { attrs: { value: d.mac } }, d.mac + " (" + (d.name || d.ip) + ")"); })
                  ))
              ])
            ]),
            h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("策略", "Policy")),
              h("div", { class: "hpgl-form-ctl" }, [
                h("select", { class: "hpgl-select", domProps: { value: this.lanModal.mode }, on: { change: function (e) { self.lanModal.mode = e.target.value; } } }, [
                  h("option", { attrs: { value: "bypass" } }, this.t("直连（绕过代理）", "Direct (Bypass)")),
                  h("option", { attrs: { value: "global" } }, this.t("全局代理", "Global Proxy")),
                  h("option", { attrs: { value: "proxy" } }, this.t("默认分流", "Default Routing")),
                  h("option", { attrs: { value: "reject" } }, this.t("阻断联网", "Reject")),
                  h("option", { attrs: { value: "outbound" } }, this.t("专属出口节点", "Dedicated Node"))
                ])
              ])
            ]),
            this.lanModal.mode === "outbound" ? h("div", { class: "hpgl-form-row" }, [
              h("span", { class: "hpgl-form-lbl" }, this.t("专属节点", "Node")),
              h("div", { class: "hpgl-form-ctl" }, [
                h("select", { class: "hpgl-select", domProps: { value: this.lanModal.outbound }, on: { change: function (e) { self.lanModal.outbound = e.target.value; } } },
                  (st.nodes || []).map(function (n) { return h("option", { attrs: { value: n.id } }, self.nodeMap[n.id]); }))
              ])
            ]) : null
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
            h("div", { class: "hpgl-tab" + (this.activeTab === "home" ? " active" : ""), on: { click: function () { self.activeTab = "home"; } } }, this.t("首页", "Home")),
            h("div", { class: "hpgl-tab" + (this.activeTab === "routing" ? " active" : ""), on: { click: function () { self.activeTab = "routing"; } } }, this.t("分流与 DNS", "Routing & DNS")),
            h("div", { class: "hpgl-tab" + (this.activeTab === "access" ? " active" : ""), on: { click: function () { self.activeTab = "access"; } } }, this.t("访问控制", "Access Control")),
            h("div", { class: "hpgl-tab" + (this.activeTab === "logs" ? " active" : ""), on: { click: function () { self.activeTab = "logs"; self.loadLogs(); } } }, this.t("运行日志", "Logs"))
          ]),
          body
        ]),
        qrModalEl,
        ruleModalEl,
        lanModalEl,
        this.toastMsg ? h("div", { class: "hpgl-toast" }, this.toastMsg) : null
      ]);
    }
  };

  if (typeof module !== "undefined") module.exports = HomeProxyApp;
  return HomeProxyApp;
})();
