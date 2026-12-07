/*
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * Copyright (C) 2022-2026 ImmortalWrt.org / HomeProxy-For-Xray
 */

'use strict';
'require dom';
'require form';
'require fs';
'require poll';
'require uci';
'require ui';
'require view';

'require homeproxy as hp';
'require homeproxy_ui as hp_ui';
'require hp_qrcode as hp_qr';
'require tools.widgets as widgets';

const hp_run_dir = '/var/run/homeproxy';

const dashboardCss = `
.hp-dash-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 12px;
	margin-bottom: 14px;
}
@media (max-width: 900px) {
	.hp-dash-grid {
		grid-template-columns: 1fr;
	}
}
.hp-card {
	border: 1px solid rgba(128, 128, 128, 0.25);
	border-radius: 6px;
	padding: 12px 14px;
	background: rgba(128, 128, 128, 0.04);
	display: flex;
	flex-direction: column;
	gap: 8px;
}
.hp-card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	font-weight: 600;
	font-size: 13px;
	opacity: 0.85;
}
.hp-card-main {
	font-size: 14px;
	font-weight: 600;
	word-break: break-word;
}
.hp-card-sub {
	font-size: 12px;
	opacity: 0.8;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
}
.hp-badge {
	display: inline-block;
	padding: 2px 8px;
	border-radius: 10px;
	font-size: 12px;
	font-weight: 600;
}
.hp-badge-ok { background: rgba(46, 160, 67, 0.16); color: #2da44e; }
.hp-badge-err { background: rgba(207, 34, 46, 0.16); color: #cf222e; }
.hp-badge-warn { background: rgba(191, 135, 0, 0.16); color: #bf8700; }
.hp-badge-muted { background: rgba(128, 128, 128, 0.14); }
.hp-res-bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	border: 1px solid rgba(128, 128, 128, 0.25);
	border-radius: 6px;
	padding: 10px 14px;
	background: rgba(128, 128, 128, 0.04);
	margin-bottom: 14px;
}
.hp-res-items {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px;
	flex: 1 1 auto;
}
.hp-res-item {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 4px 8px;
	border: 1px solid rgba(128, 128, 128, 0.2);
	border-radius: 4px;
	font-size: 12px;
}
.hp-lat-chips {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}
.hp-lat-chip {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	padding: 3px 8px;
	border-radius: 4px;
	border: 1px solid rgba(128, 128, 128, 0.22);
	font-size: 12px;
}
.hp-log-box {
	border: 1px solid rgba(128, 128, 128, 0.25);
	border-radius: 6px;
	padding: 12px 14px;
	background: rgba(128, 128, 128, 0.04);
	margin-top: 14px;
}
.hp-log-head {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	margin-bottom: 8px;
}
.hp-log-pre {
	max-height: 260px;
	overflow: auto;
	margin: 0;
	padding: 8px 10px;
	border: 1px solid rgba(128, 128, 128, 0.2);
	border-radius: 4px;
	background: rgba(128, 128, 128, 0.06);
	font-size: 12px;
	line-height: 1.45;
	white-space: pre-wrap;
	word-break: break-all;
}
.hp-basic-section {
	border: 0 !important;
	background: transparent !important;
	margin: 0 !important;
	padding: 0 !important;
}
.hp-basic-section > .cbi-section-node {
	display: flex !important;
	flex-direction: column;
	gap: 8px;
	padding: 0 !important;
	border: 0 !important;
	background: transparent !important;
}
.hp-basic-section .cbi-value:not(.hidden) {
	display: flex !important;
	flex-direction: row;
	align-items: center;
	justify-content: flex-start;
	gap: 10px;
	flex: 0 0 auto !important;
	min-width: 0;
	width: 100% !important;
	margin: 0 !important;
	padding: 0 !important;
	border: 0 !important;
}
.hp-basic-section .cbi-value.hidden {
	display: none !important;
}
.hp-basic-section .cbi-value label.cbi-value-title {
	flex: 0 0 96px !important;
	width: 96px !important;
	height: auto !important;
	text-align: left !important;
	padding: 0 !important;
	margin: 0 !important;
	float: none !important;
	font-weight: 600;
	font-size: 12.5px;
	line-height: 1.35;
	white-space: nowrap;
}
.hp-basic-section .cbi-value .cbi-value-field {
	flex: 1 1 auto !important;
	margin-left: 0 !important;
	min-width: 0;
	width: auto !important;
	min-height: 28px;
	display: flex;
	align-items: center;
}
.hp-basic-section .cbi-value .cbi-value-field > .cbi-dropdown,
.hp-basic-section .cbi-value .cbi-value-field > select,
.hp-basic-section .cbi-value .cbi-value-field > input[type="text"] {
	width: 100% !important;
	max-width: 100% !important;
	min-width: 0 !important;
}
`;

function parseShareLink(uri, features) {
	let config, url, params;

	try {
	uri = String(uri || '').trim();
	const sepIdx = uri.indexOf('://');
	if (sepIdx <= 0)
		return null;
	uri = [uri.slice(0, sepIdx), uri.slice(sepIdx + 3)];
	if (uri[0] && uri[1]) {
		switch (uri[0]) {
		case 'anytls':
		case 'tuic':
		case 'hysteria':
			return null;
		case 'http':
		case 'https':
			url = new URL(uri[0] + '://' + uri[1]);

			config = {
				label: url.hash ? decodeURIComponent(url.hash.slice(1)) : null,
				type: 'http',
				address: url.hostname,
				port: url.port || ((uri[0] === 'https') ? '443' : '80'),
				username: url.username ? decodeURIComponent(url.username) : null,
				password: url.password ? decodeURIComponent(url.password) : null,
				tls: (uri[0] === 'https') ? '1' : '0'
			};

			break;
		case 'hysteria2':
		case 'hy2':
			/* https://v2.hysteria.network/docs/developers/URI-Scheme/ */
			url = new URL('http://' + uri[1]);
			params = url.searchParams;

			config = {
				label: url.hash ? decodeURIComponent(url.hash.slice(1)) : null,
				type: 'hysteria2',
				address: url.hostname,
				port: url.port || '443',
				password: url.username ? (
					decodeURIComponent(url.username + (url.password ? (':' + url.password) : ''))
				) : null,
				hysteria_hopping_port: params.get('mport') ? decodeURIComponent(params.get('mport')).split(',').map((p) => p.replace(/-/g, ':')) : null,
				hysteria_obfs_type: params.get('obfs'),
				hysteria_obfs_password: params.get('obfs-password'),
				tls: '1',
				tls_sni: params.get('sni')
			};

			break;
		case 'socks':
		case 'socks4':
		case 'socks4a':
		case 'socks5':
		case 'socks5h':
			url = new URL('http://' + uri[1]);

			config = {
				label: url.hash ? decodeURIComponent(url.hash.slice(1)) : null,
				type: 'socks',
				address: url.hostname,
				port: url.port || '80',
				username: url.username ? decodeURIComponent(url.username) : null,
				password: url.password ? decodeURIComponent(url.password) : null
			};

			break;
		case 'ss':
			try {
				/* "Lovely" Shadowrocket format */
				try {
					let suri = uri[1].split('#'), slabel = '';
					if (suri.length <= 2) {
						if (suri.length === 2)
							slabel = '#' + suri[1];
						uri[1] = hp.decodeBase64Str(suri[0]) + slabel;
					}
				} catch(e) { }

				/* SIP002 format https://shadowsocks.org/guide/sip002.html */
				url = new URL('http://' + uri[1]);

				let userinfo;
				if (url.username && url.password) {
					userinfo = [url.username, decodeURIComponent(url.password)];
				} else if (url.username) {
					userinfo = hp.decodeBase64Str(decodeURIComponent(url.username)).split(':');
					if (userinfo.length > 1)
						userinfo = [userinfo[0], userinfo.slice(1).join(':')];
				}

				if (!hp.shadowsocks_encrypt_methods.includes(userinfo[0]))
					return null;

				let plugin;
				if (url.search && url.searchParams.get('plugin')) {
					let plugin_info = url.searchParams.get('plugin').split(';');
					plugin = plugin_info[0];
				}

				if (plugin)
					return null;

				config = {
					label: url.hash ? decodeURIComponent(url.hash.slice(1)) : null,
					type: 'shadowsocks',
					address: url.hostname,
					port: url.port || '80',
					shadowsocks_encrypt_method: userinfo[0],
					password: userinfo[1]
				};
			} catch(e) {
				uri = uri[1].split('@');
				if (uri.length < 2)
					return null;
				else if (uri.length > 2)
					uri = [ uri.slice(0, -1).join('@'), uri.slice(-1).toString() ];

				config = {
					type: 'shadowsocks',
					address: uri[1].split(':')[0],
					port: uri[1].split(':')[1],
					shadowsocks_encrypt_method: uri[0].split(':')[0],
					password: uri[0].split(':').slice(1).join(':')
				};
			}

			break;
		case 'trojan':
			url = new URL('http://' + uri[1]);
			params = url.searchParams;

			if (!url.username)
				return null;

			if (['kcp', 'quic', 'http', 'h2'].includes(params.get('type')))
				return null;

			let trojanNet = (params.get('type') && !['tcp', 'raw'].includes(params.get('type')))
				? (params.get('type') === 'splithttp' ? 'xhttp' : params.get('type')) : null;
			config = {
				label: url.hash ? decodeURIComponent(url.hash.slice(1)) : null,
				type: 'trojan',
				address: url.hostname,
				port: url.port || '80',
				password: decodeURIComponent(url.username),
				transport: trojanNet,
				tls: '1',
				tls_sni: params.get('sni')
			};
			switch (trojanNet) {
			case 'grpc':
				config.grpc_servicename = params.get('serviceName');
				break;
			case 'httpupgrade':
				config.httpupgrade_host = params.get('host') ? decodeURIComponent(params.get('host')) : null;
				config.http_path = params.get('path') ? decodeURIComponent(params.get('path')) : null;
				break;
			case 'xhttp':
				config.xhttp_mode = params.get('mode') || 'auto';
				config.xhttp_host = params.get('host') ? decodeURIComponent(params.get('host')) : null;
				config.xhttp_path = params.get('path') ? decodeURIComponent(params.get('path')) : null;
				config.xhttp_extra = params.get('extra') ? decodeURIComponent(params.get('extra')) : null;
				break;
			case 'ws':
				config.ws_host = params.get('host') ? decodeURIComponent(params.get('host')) : null;
				config.ws_path = params.get('path') ? decodeURIComponent(params.get('path')) : null;
				if (config.ws_path && config.ws_path.includes('?ed=')) {
					config.websocket_early_data_header = 'Sec-WebSocket-Protocol';
					config.websocket_early_data = config.ws_path.split('?ed=')[1];
					config.ws_path = config.ws_path.split('?ed=')[0];
				}
				break;
			}

			break;
		case 'vless':
			url = new URL('http://' + uri[1]);
			params = url.searchParams;

			if (['kcp', 'quic', 'http', 'h2'].includes(params.get('type')))
				return null;
			if (!url.username)
				return null;

			let vlessNet = (params.get('type') && !['tcp', 'raw'].includes(params.get('type')))
				? (params.get('type') === 'splithttp' ? 'xhttp' : params.get('type')) : null;
			config = {
				label: url.hash ? decodeURIComponent(url.hash.slice(1)) : null,
				type: 'vless',
				address: url.hostname,
				port: url.port || '80',
				uuid: url.username,
				transport: vlessNet,
				tls: ['tls', 'xtls', 'reality'].includes(params.get('security')) ? '1' : '0',
				tls_sni: params.get('sni'),
				tls_alpn: params.get('alpn') ? decodeURIComponent(params.get('alpn')).split(',') : null,
				tls_reality: (params.get('security') === 'reality') ? '1' : '0',
				tls_reality_public_key: params.get('pbk') ? decodeURIComponent(params.get('pbk')) : null,
				tls_reality_short_id: params.get('sid'),
				tls_utls: params.get('fp') || ((params.get('security') === 'reality') ? 'chrome' : null),
				vless_flow: ['tls', 'reality'].includes(params.get('security')) ? params.get('flow') : null
			};
			switch (vlessNet) {
			case 'grpc':
				config.grpc_servicename = params.get('serviceName');
				break;
			case 'httpupgrade':
				config.httpupgrade_host = params.get('host') ? decodeURIComponent(params.get('host')) : null;
				config.http_path = params.get('path') ? decodeURIComponent(params.get('path')) : null;
				break;
			case 'xhttp':
				config.xhttp_mode = params.get('mode') || 'auto';
				config.xhttp_host = params.get('host') ? decodeURIComponent(params.get('host')) : null;
				config.xhttp_path = params.get('path') ? decodeURIComponent(params.get('path')) : null;
				config.xhttp_extra = params.get('extra') ? decodeURIComponent(params.get('extra')) : null;
				break;
			case 'ws':
				config.ws_host = params.get('host') ? decodeURIComponent(params.get('host')) : null;
				config.ws_path = params.get('path') ? decodeURIComponent(params.get('path')) : null;
				if (config.ws_path && config.ws_path.includes('?ed=')) {
					config.websocket_early_data_header = 'Sec-WebSocket-Protocol';
					config.websocket_early_data = config.ws_path.split('?ed=')[1];
					config.ws_path = config.ws_path.split('?ed=')[0];
				}
				break;
			}

			break;
		case 'vmess':
			if (uri[1].includes('&'))
				return null;

			uri = JSON.parse(hp.decodeBase64Str(uri[1]));

			if (uri.v != '2')
				return null;
			else if (['kcp', 'quic', 'http', 'h2'].includes(uri.net))
				return null;

			let vmessNet = (uri.net && !['tcp', 'raw'].includes(uri.net))
				? (uri.net === 'splithttp' ? 'xhttp' : uri.net) : null;
			config = {
				label: uri.ps,
				type: 'vmess',
				address: uri.add,
				port: uri.port,
				uuid: uri.id,
				vmess_encrypt: uri.scy || 'auto',
				transport: vmessNet,
				tls: uri.tls === 'tls' ? '1' : '0',
				tls_sni: uri.sni || uri.host,
				tls_alpn: uri.alpn ? uri.alpn.split(',') : null,
				tls_utls: uri.fp || null
			};
			switch (vmessNet) {
			case 'grpc':
				config.grpc_servicename = uri.path;
				break;
			case 'httpupgrade':
				config.httpupgrade_host = uri.host;
				config.http_path = uri.path;
				break;
			case 'xhttp':
				config.xhttp_mode = uri.type || 'auto';
				config.xhttp_host = uri.host;
				config.xhttp_path = uri.path;
				break;
			case 'ws':
				config.ws_host = uri.host;
				config.ws_path = uri.path;
				if (config.ws_path && config.ws_path.includes('?ed=')) {
					config.websocket_early_data_header = 'Sec-WebSocket-Protocol';
					config.websocket_early_data = config.ws_path.split('?ed=')[1];
					config.ws_path = config.ws_path.split('?ed=')[0];
				}
				break;
			}

			break;
		}
	}

	if (config) {
		if (!config.address || !config.port)
			return null;
		else if (!config.label)
			config.label = config.address + ':' + config.port;

		config.address = config.address.replace(/\[|\]/g, '');
	}

	return config;
	} catch (e) {
		return null;
	}
}

function encodeBase64Utf8(str) {
	let bytes = (typeof TextEncoder !== 'undefined')
		? new TextEncoder().encode(String(str || ''))
		: unescape(encodeURIComponent(String(str || ''))).split('').map((c) => c.charCodeAt(0));
	let bin = '';
	for (let i = 0; i < bytes.length; i++)
		bin += String.fromCharCode(bytes[i]);
	return btoa(bin);
}

function buildShareLink(cfg) {
	if (!cfg || !cfg.type || !cfg.address || !cfg.port)
		return null;
	let host = String(cfg.address).includes(':') && !String(cfg.address).startsWith('[')
		? ('[' + cfg.address + ']') : String(cfg.address);
	let port = String(cfg.port);
	let label = cfg.label || (cfg.address + ':' + port);
	let frag = '#' + encodeURIComponent(label);
	let q = new URLSearchParams();
	let setIf = (k, v) => { if (v != null && String(v) !== '') q.set(k, String(v)); };

	switch (cfg.type) {
	case 'vless': {
		setIf('encryption', 'none');
		let sec = (cfg.tls === '1') ? (cfg.tls_reality === '1' ? 'reality' : 'tls') : 'none';
		setIf('security', sec);
		if (sec !== 'none') {
			setIf('sni', cfg.tls_sni);
			setIf('fp', cfg.tls_utls);
			if (Array.isArray(cfg.tls_alpn) && cfg.tls_alpn.length)
				setIf('alpn', cfg.tls_alpn.join(','));
			if (sec === 'reality') {
				setIf('pbk', cfg.tls_reality_public_key);
				setIf('sid', cfg.tls_reality_short_id);
			}
			setIf('flow', cfg.vless_flow);
		}
		let net = cfg.transport || 'tcp';
		setIf('type', net);
		if (net === 'ws') {
			setIf('host', cfg.ws_host);
			setIf('path', cfg.ws_path);
		} else if (net === 'grpc') {
			setIf('serviceName', cfg.grpc_servicename);
		} else if (net === 'httpupgrade') {
			setIf('host', cfg.httpupgrade_host);
			setIf('path', cfg.http_path);
		} else if (net === 'xhttp') {
			setIf('mode', cfg.xhttp_mode || 'auto');
			setIf('host', cfg.xhttp_host);
			setIf('path', cfg.xhttp_path);
			setIf('extra', cfg.xhttp_extra);
		}
		return `vless://${encodeURIComponent(cfg.uuid || '')}@${host}:${port}?${q.toString()}${frag}`;
	}
	case 'vmess': {
		let net = cfg.transport || 'tcp';
		let obj = {
			v: '2',
			ps: label,
			add: String(cfg.address),
			port: port,
			id: cfg.uuid || '',
			aid: '0',
			scy: cfg.vmess_encrypt || 'auto',
			net: net,
			type: (net === 'xhttp') ? (cfg.xhttp_mode || 'auto') : 'none',
			host: (net === 'ws') ? (cfg.ws_host || '') : ((net === 'httpupgrade') ? (cfg.httpupgrade_host || '') : ((net === 'xhttp') ? (cfg.xhttp_host || '') : '')),
			path: (net === 'ws') ? (cfg.ws_path || '') : ((net === 'grpc') ? (cfg.grpc_servicename || '') : ((net === 'httpupgrade') ? (cfg.http_path || '') : ((net === 'xhttp') ? (cfg.xhttp_path || '') : ''))),
			tls: (cfg.tls === '1') ? 'tls' : '',
			sni: cfg.tls_sni || '',
			alpn: Array.isArray(cfg.tls_alpn) ? cfg.tls_alpn.join(',') : '',
			fp: cfg.tls_utls || ''
		};
		return 'vmess://' + encodeBase64Utf8(JSON.stringify(obj));
	}
	case 'trojan': {
		let sec = (cfg.tls === '1') ? 'tls' : 'none';
		setIf('security', sec);
		if (sec === 'tls') {
			setIf('sni', cfg.tls_sni);
			setIf('fp', cfg.tls_utls);
			if (Array.isArray(cfg.tls_alpn) && cfg.tls_alpn.length)
				setIf('alpn', cfg.tls_alpn.join(','));
		}
		let net = cfg.transport || 'tcp';
		setIf('type', net);
		if (net === 'ws') {
			setIf('host', cfg.ws_host);
			setIf('path', cfg.ws_path);
		} else if (net === 'grpc') {
			setIf('serviceName', cfg.grpc_servicename);
		} else if (net === 'httpupgrade') {
			setIf('host', cfg.httpupgrade_host);
			setIf('path', cfg.http_path);
		} else if (net === 'xhttp') {
			setIf('mode', cfg.xhttp_mode || 'auto');
			setIf('host', cfg.xhttp_host);
			setIf('path', cfg.xhttp_path);
			setIf('extra', cfg.xhttp_extra);
		}
		return `trojan://${encodeURIComponent(cfg.password || '')}@${host}:${port}?${q.toString()}${frag}`;
	}
	case 'shadowsocks': {
		let auth = encodeBase64Utf8((cfg.shadowsocks_encrypt_method || 'aes-256-gcm') + ':' + (cfg.password || ''));
		return `ss://${auth}@${host}:${port}${frag}`;
	}
	case 'hysteria2': {
		setIf('sni', cfg.tls_sni);
		if (cfg.hysteria_obfs_type) {
			setIf('obfs', cfg.hysteria_obfs_type);
			setIf('obfs-password', cfg.hysteria_obfs_password);
		}
		if (Array.isArray(cfg.hysteria_hopping_port) && cfg.hysteria_hopping_port.length)
			setIf('mport', cfg.hysteria_hopping_port.map((p) => String(p).replace(/:/g, '-')).join(','));
		let qs = q.toString();
		return `hysteria2://${encodeURIComponent(cfg.password || '')}@${host}:${port}${qs ? ('?' + qs) : ''}${frag}`;
	}
	case 'socks': {
		let auth = cfg.username ? (encodeURIComponent(cfg.username) + (cfg.password ? (':' + encodeURIComponent(cfg.password)) : '') + '@') : '';
		return `socks5://${auth}${host}:${port}${frag}`;
	}
	case 'http': {
		let scheme = (cfg.tls === '1') ? 'https' : 'http';
		let auth = cfg.username ? (encodeURIComponent(cfg.username) + (cfg.password ? (':' + encodeURIComponent(cfg.password)) : '') + '@') : '';
		return `${scheme}://${auth}${host}:${port}${frag}`;
	}
	default:
		return null;
	}
}

function copyTextWithFallback(text, btn) {
	let done = () => {
		if (!btn) return;
		let orig = btn.textContent;
		btn.textContent = _('Copied!');
		setTimeout(() => { btn.textContent = orig; }, 1400);
	};
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(text).then(done).catch(() => {
			let ta = document.createElement('textarea');
			ta.value = text;
			ta.style.position = 'fixed';
			ta.style.opacity = '0';
			document.body.appendChild(ta);
			ta.select();
			try { document.execCommand('copy'); done(); } catch (e) {}
			document.body.removeChild(ta);
		});
	} else {
		let ta = document.createElement('textarea');
		ta.value = text;
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild(ta);
		ta.select();
		try { document.execCommand('copy'); done(); } catch (e) {}
		document.body.removeChild(ta);
	}
}

function showQrModal(title, link) {
	let svgStr = hp_qr.renderSvg(link, 240);
	let qrBox = E('div', {
		'style': 'display:flex; justify-content:center; margin:10px 0 12px 0;'
	});
	if (svgStr) {
		let wrap = E('div', {
			'style': 'padding:8px; background:#ffffff; border-radius:8px; border:1px solid rgba(128,128,128,0.25); line-height:0;'
		});
		wrap.innerHTML = svgStr;
		qrBox.appendChild(wrap);
	} else {
		qrBox.appendChild(E('span', { 'class': 'hp-badge hp-badge-warn' }, _('Link is too long for QR code; please copy below.')));
	}

	let ta = E('textarea', {
		'readonly': '',
		'rows': 3,
		'class': 'cbi-input-textarea',
		'style': 'width:100%; font-family:monospace; font-size:12px; word-break:break-all;',
		'click': function() { this.select(); }
	}, link);

	let copyBtn = E('button', {
		'type': 'button',
		'class': 'btn cbi-button cbi-button-action',
		'click': () => copyTextWithFallback(link, copyBtn)
	}, _('Copy Link'));

	ui.showModal(_('QR Code') + ' · ' + title, [
		qrBox,
		ta,
		E('div', { 'class': 'right', 'style': 'margin-top:12px; display:flex; gap:8px; justify-content:flex-end;' }, [
			copyBtn,
			E('button', { 'type': 'button', 'class': 'btn', 'click': ui.hideModal }, _('Close'))
		])
	]);
}

function renderNodeSettings(section, data, features, activeNodeId) {
	let s = section, o;
	s.rowcolors = true;
	s.sortable = true;
	s.nodescriptions = true;
	s.modaltitle = L.bind(hp.loadModalTitle, this, _('Node'), _('Add a node'), data[0]);
	s.sectiontitle = L.bind(hp.loadDefaultLabel, this, data[0]);
	s.renderRowActions = function(section_id) {
		let tdEl = form.GridSection.prototype.renderRowActions.apply(this, arguments);
		if (tdEl && tdEl.firstElementChild) {
			let qrBtn = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-neutral',
				'title': _('QR Code / Share Link'),
				'click': (ev) => {
					ev.preventDefault();
					ev.stopPropagation();
					let cfg = uci.get(data[0], section_id);
					let link = buildShareLink(cfg);
					if (!link) {
						ui.addNotification(null, E('p', _('Share link / QR code is not supported for this node type.')), 'warning');
						return;
					}
					showQrModal((cfg && cfg.label) || section_id, link);
				}
			}, _('QR'));
			tdEl.firstElementChild.insertBefore(qrBtn, tdEl.firstElementChild.firstChild);
		}
		return tdEl;
	};

	o = s.option(form.Button, '_activate_node', _('Active Node'));
	o.editable = true;
	o.modalonly = false;
	o.inputstyle = 'apply';
	o.inputtitle = function(section_id) {
		if (activeNodeId && activeNodeId === section_id) {
			this.readonly = true;
			return '● ' + _('Current');
		}
		this.readonly = false;
		return _('Activate');
	};
	o.onclick = function(_ev, section_id) {
		return hp_ui.callSetMainNode(section_id, '1').then((res) => {
			if (res && res.result)
				window.location.reload();
			else
				ui.addNotification(null, E('p', (res && res.error) || _('Failed to switch active node.')));
		}).catch((err) => {
			ui.addNotification(null, E('p', String(err)));
		});
	};

	o = s.option(form.Value, 'label', _('Label'));
	o.load = L.bind(hp.loadDefaultLabel, this, data[0]);
	o.validate = L.bind(hp.validateUniqueValue, this, data[0], 'node', 'label');
	o.modalonly = true;

	o = s.option(form.ListValue, 'type', _('Type'));
	o.value('vless', _('VLESS'));
	o.value('vmess', _('VMess'));
	o.value('trojan', _('Trojan'));
	o.value('shadowsocks', _('Shadowsocks'));
	o.value('hysteria2', _('Hysteria2'));
	o.value('wireguard', _('WireGuard'));
	o.value('socks', _('Socks'));
	o.value('http', _('HTTP'));
	o.rmempty = false;

	o = s.option(form.Value, 'address', _('Address'));
	o.datatype = 'host';
	o.rmempty = false;

	o = s.option(form.Value, 'port', _('Port'));
	o.datatype = 'port';
	o.rmempty = false;

	o = s.option(form.DummyValue, '_tcping', _('TCPing'));
	o.modalonly = false;
	o.rawhtml = true;
	o.cfgvalue = function(section_id) {
		let btn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button',
			'style': 'padding: 1px 8px; font-size: 12px; min-width: 58px;',
			'data-hp-tcping': section_id,
			'click': (ev) => {
				ev.preventDefault();
				ev.stopPropagation();
				btn.disabled = true;
				btn.textContent = '...';
				btn.style.color = '';
				return hp_ui.callNodeTcping(section_id).then((res) => {
					btn.disabled = false;
					if (res && res.ok) {
						btn.textContent = res.ms + ' ms';
						btn.style.color = (res.ms < 150) ? '#2da44e' : ((res.ms < 300) ? '#bf8700' : '#cf222e');
					} else {
						btn.textContent = _('Timeout');
						btn.style.color = '#cf222e';
					}
				}).catch(() => {
					btn.disabled = false;
					btn.textContent = _('Error');
					btn.style.color = '#cf222e';
				});
			}
		}, _('Test'));
		return btn;
	};

	o = s.option(form.Value, 'username', _('Username'));
	o.depends('type', 'http');
	o.depends('type', 'socks');
	o.modalonly = true;

	o = s.option(form.Value, 'password', _('Password'));
	o.password = true;
	o.depends('type', 'http');
	o.depends('type', 'hysteria2');
	o.depends('type', 'shadowsocks');
	o.depends('type', 'trojan');
	o.depends('type', 'socks');
	o.validate = function(section_id, value) {
		if (section_id) {
			let type = this.section.formvalue(section_id, 'type');
			let required_type = [ 'shadowsocks', 'trojan' ];

			if (required_type.includes(type)) {
				if (type === 'shadowsocks') {
					let encmode = this.section.formvalue(section_id, 'shadowsocks_encrypt_method');
					if (encmode === 'none')
						return true;
				}
				if (!value)
					return _('Expecting: %s').format(_('non-empty value'));
			}
		}

		return true;
	};
	o.modalonly = true;

	/* Hysteria2 config start */
	o = s.option(form.DynamicList, 'hysteria_hopping_port', _('Hopping port'));
	o.depends('type', 'hysteria2');
	o.validate = hp.validatePortRange;
	o.modalonly = true;

	o = s.option(form.Value, 'hysteria_hop_interval', _('Hop interval'),
		_('Port hopping interval in seconds.'));
	o.datatype = 'uinteger';
	o.placeholder = '30';
	o.depends({'type': 'hysteria2', 'hysteria_hopping_port': /[\s\S]/});
	o.modalonly = true;

	o = s.option(form.ListValue, 'hysteria_obfs_type', _('Obfuscate type'));
	o.value('', _('Disable'));
	o.value('salamander', _('Salamander'));
	o.depends('type', 'hysteria2');
	o.modalonly = true;

	o = s.option(form.Value, 'hysteria_obfs_password', _('Obfuscate password'));
	o.password = true;
	o.depends({'type': 'hysteria2', 'hysteria_obfs_type': /[\s\S]/});
	o.modalonly = true;

	o = s.option(form.Value, 'hysteria_down_mbps', _('Max download speed'),
		_('Max download speed in Mbps.'));
	o.datatype = 'uinteger';
	o.depends('type', 'hysteria2');
	o.modalonly = true;

	o = s.option(form.Value, 'hysteria_up_mbps', _('Max upload speed'),
		_('Max upload speed in Mbps.'));
	o.datatype = 'uinteger';
	o.depends('type', 'hysteria2');
	o.modalonly = true;
	/* Hysteria2 config end */

	/* Shadowsocks config start */
	o = s.option(form.ListValue, 'shadowsocks_encrypt_method', _('Encrypt method'));
	for (let i of hp.shadowsocks_encrypt_methods)
		o.value(i);
	o.default = 'aes-128-gcm';
	o.depends('type', 'shadowsocks');
	o.rmempty = false;
	o.modalonly = true;
	/* Shadowsocks config end */

	/* VMess / VLESS config start */
	o = s.option(form.Value, 'uuid', _('UUID'));
	o.password = true;
	o.depends('type', 'vless');
	o.depends('type', 'vmess');
	o.rmempty = false;
	o.modalonly = true;

	o = s.option(form.ListValue, 'vless_flow', _('Flow'));
	o.value('', _('none'));
	o.value('xtls-rprx-vision');
	o.value('xtls-rprx-vision-udp443');
	o.depends('type', 'vless');
	o.modalonly = true;

	o = s.option(form.ListValue, 'vmess_encrypt', _('Encrypt method'));
	o.value('auto');
	o.value('none');
	o.value('zero');
	o.value('aes-128-gcm');
	o.value('chacha20-poly1305');
	o.default = 'auto';
	o.depends('type', 'vmess');
	o.rmempty = false;
	o.modalonly = true;
	/* VMess / VLESS config end */

	/* Transport config start */
	o = s.option(form.ListValue, 'transport', _('Transport'));
	o.value('', _('RAW (TCP)'));
	o.value('xhttp', _('XHTTP'));
	o.value('ws', _('WebSocket'));
	o.value('grpc', _('gRPC'));
	o.value('httpupgrade', _('HTTPUpgrade'));
	o.depends('type', 'trojan');
	o.depends('type', 'vless');
	o.depends('type', 'vmess');
	o.modalonly = true;

	/* XHTTP config start */
	o = s.option(form.ListValue, 'xhttp_mode', _('XHTTP mode'));
	o.value('auto', _('auto'));
	o.value('packet-up', _('packet-up'));
	o.value('stream-up', _('stream-up'));
	o.value('stream-one', _('stream-one'));
	o.default = 'auto';
	o.depends('transport', 'xhttp');
	o.modalonly = true;

	o = s.option(form.Value, 'xhttp_host', _('Host'));
	o.depends('transport', 'xhttp');
	o.modalonly = true;

	o = s.option(form.Value, 'xhttp_path', _('Path'));
	o.placeholder = '/';
	o.depends('transport', 'xhttp');
	o.modalonly = true;

	o = s.option(form.TextValue, 'xhttp_extra', _('XHTTP extra JSON'),
		_('Optional XHTTP <code>extra</code> object in JSON format.'));
	o.rows = 3;
	o.monospace = true;
	o.depends('transport', 'xhttp');
	o.validate = function(section_id, value) {
		if (section_id && value) {
			try {
				JSON.parse(value);
			} catch (e) {
				return _('Expecting: %s').format(_('valid JSON'));
			}
		}
		return true;
	};
	o.modalonly = true;
	/* XHTTP config end */

	/* gRPC config start */
	o = s.option(form.Value, 'grpc_servicename', _('gRPC service name'));
	o.depends('transport', 'grpc');
	o.modalonly = true;

	o = s.option(form.Flag, 'grpc_permit_without_stream', _('gRPC permit without stream'),
		_('If enabled, the client transport sends keepalive pings even with no active connections.'));
	o.depends('transport', 'grpc');
	o.modalonly = true;
	/* gRPC config end */

	/* HTTPUpgrade config start */
	o = s.option(form.Value, 'httpupgrade_host', _('Host'));
	o.datatype = 'hostname';
	o.depends('transport', 'httpupgrade');
	o.modalonly = true;

	o = s.option(form.Value, 'http_path', _('Path'));
	o.depends('transport', 'httpupgrade');
	o.modalonly = true;

	o = s.option(form.Value, 'http_idle_timeout', _('Idle timeout'), _('In seconds.'));
	o.datatype = 'uinteger';
	o.depends('transport', 'grpc');
	o.modalonly = true;

	o = s.option(form.Value, 'http_ping_timeout', _('Ping timeout'), _('In seconds.'));
	o.datatype = 'uinteger';
	o.depends('transport', 'grpc');
	o.modalonly = true;
	/* HTTPUpgrade / gRPC timeouts end */

	/* WebSocket config start */
	o = s.option(form.Value, 'ws_host', _('Host'));
	o.depends('transport', 'ws');
	o.modalonly = true;

	o = s.option(form.Value, 'ws_path', _('Path'));
	o.depends('transport', 'ws');
	o.modalonly = true;

	o = s.option(form.Value, 'websocket_early_data', _('Early data'),
		_('Allowed payload size appended as <code>?ed=</code> in Xray.'));
	o.datatype = 'uinteger';
	o.value('2048');
	o.depends('transport', 'ws');
	o.modalonly = true;
	/* WebSocket config end */

	o = s.option(form.ListValue, 'packet_encoding', _('Packet encoding'));
	o.value('', _('none'));
	o.value('xudp', _('Xudp (Xray-core)'));
	o.depends('type', 'vless');
	o.depends('type', 'vmess');
	o.modalonly = true;
	/* Transport config end */

	/* Wireguard config start */
	o = s.option(form.DynamicList, 'wireguard_local_address', _('Local address'),
		_('List of IP (v4 or v6) addresses prefixes to be assigned to the interface.'));
	o.datatype = 'cidr';
	o.depends('type', 'wireguard');
	o.rmempty = false;
	o.modalonly = true;

	o = s.option(form.Value, 'wireguard_private_key', _('Private key'),
		_('WireGuard requires base64-encoded private keys.'));
	o.password = true;
	o.depends('type', 'wireguard');
	o.validate = L.bind(hp.validateBase64Key, this, 44);
	o.rmempty = false;
	o.modalonly = true;

	o = s.option(form.Value, 'wireguard_peer_public_key', _('Peer public key'),
		_('WireGuard peer public key.'));
	o.depends('type', 'wireguard');
	o.validate = L.bind(hp.validateBase64Key, this, 44);
	o.rmempty = false;
	o.modalonly = true;

	o = s.option(form.Value, 'wireguard_pre_shared_key', _('Pre-shared key'),
		_('WireGuard pre-shared key.'));
	o.password = true;
	o.depends('type', 'wireguard');
	o.validate = L.bind(hp.validateBase64Key, this, 44);
	o.modalonly = true;

	o = s.option(form.DynamicList, 'wireguard_reserved', _('Reserved field bytes'));
	o.datatype = 'integer';
	o.depends('type', 'wireguard');
	o.modalonly = true;

	o = s.option(form.Value, 'wireguard_mtu', _('MTU'));
	o.datatype = 'range(0,9000)';
	o.placeholder = '1420';
	o.depends('type', 'wireguard');
	o.modalonly = true;

	o = s.option(form.Value, 'wireguard_persistent_keepalive_interval', _('Persistent keepalive interval'),
		_('In seconds. Disabled by default.'));
	o.datatype = 'uinteger';
	o.depends('type', 'wireguard');
	o.modalonly = true;
	/* Wireguard config end */

	/* Mux config start */
	o = s.option(form.Flag, 'multiplex', _('Multiplex'));
	o.depends('type', 'shadowsocks');
	o.depends('type', 'trojan');
	o.depends('type', 'vless');
	o.depends('type', 'vmess');
	o.modalonly = true;

	o = s.option(form.Value, 'multiplex_max_streams', _('Mux concurrency'),
		_('Xray mux concurrency (default: 8).'));
	o.datatype = 'uinteger';
	o.placeholder = '8';
	o.depends('multiplex', '1');
	o.modalonly = true;
	/* Mux config end */

	/* TLS config start */
	o = s.option(form.Flag, 'tls', _('TLS'));
	o.depends('type', 'http');
	o.depends('type', 'hysteria2');
	o.depends('type', 'trojan');
	o.depends('type', 'vless');
	o.depends('type', 'vmess');
	o.validate = function(section_id, _value) {
		if (section_id) {
			let type = this.map.lookupOption('type', section_id)[0].formvalue(section_id);
			let tls = this.map.findElement('id', 'cbid.homeproxy.%s.tls'.format(section_id)).firstElementChild;

			if (['hysteria2'].includes(type)) {
				tls.checked = true;
				tls.disabled = true;
			} else {
				tls.disabled = null;
			}
		}

		return true;
	};
	o.modalonly = true;

	o = s.option(form.Value, 'tls_sni', _('TLS SNI'),
		_('Used to verify the hostname on the returned certificates.'));
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(form.DynamicList, 'tls_alpn', _('TLS ALPN'),
		_('List of supported application level protocols, in order of preference.'));
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(form.Value, 'tls_cert_sha256', _('Pinned Peer Cert SHA256'),
		_('Replaces removed allowInsecure in Xray 26.x for self-signed server certificates.'));
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(form.Value, 'tls_verify_name', _('Verify Peer Cert By Name'),
		_('Alternative domain name to verify the server certificate against.'));
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(form.ListValue, 'tls_min_version', _('Minimum TLS version'),
		_('The minimum TLS version that is acceptable.'));
	o.value('', _('default'));
	for (let i of hp.tls_versions)
		o.value(i);
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(form.ListValue, 'tls_max_version', _('Maximum TLS version'),
		_('The maximum TLS version that is acceptable.'));
	o.value('', _('default'));
	for (let i of hp.tls_versions)
		o.value(i);
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(hp.CBIStaticList, 'tls_cipher_suites', _('Cipher suites'),
		_('The elliptic curves that will be used in an ECDHE handshake, in preference order. If empty, the default will be used.'));
	for (let i of hp.tls_cipher_suites)
		o.value(i);
	o.depends('tls', '1');
	o.optional = true;
	o.modalonly = true;

	o = s.option(form.Flag, 'tls_ech', _('Enable ECH'),
		_('ECH (Encrypted Client Hello) is a TLS extension that allows a client to encrypt the first part of its ClientHello message.'));
	o.depends('tls', '1');
	o.modalonly = true;

	o = s.option(form.Value, 'tls_ech_config', _('ECH config list'),
		_('Xray ECH configuration string (<code>echConfigList</code>).'));
	o.depends('tls_ech', '1');
	o.modalonly = true;

	o = s.option(form.ListValue, 'tls_utls', _('uTLS fingerprint'),
		_('uTLS provides ClientHello fingerprinting resistance (required for REALITY).'));
	o.value('', _('Disable'));
	o.value('chrome');
	o.value('firefox');
	o.value('safari');
	o.value('ios');
	o.value('android');
	o.value('edge');
	o.value('360');
	o.value('qq');
	o.value('random');
	o.value('randomized');
	o.depends({'tls': '1', 'type': /^((?!hysteria2$).)+$/});
	o.validate = function(section_id, value) {
		if (section_id) {
			let tls_reality = this.map.findElement('id', 'cbid.homeproxy.%s.tls_reality'.format(section_id)).firstElementChild;
			if (tls_reality && tls_reality.checked && !value)
				return _('Expecting: %s').format(_('non-empty value'));

			let vless_flow = this.map.lookupOption('vless_flow', section_id)[0].formvalue(section_id);
			if (((tls_reality && tls_reality.checked) || vless_flow) && ['360', 'android'].includes(value))
				return _('Unsupported fingerprint!');
		}

		return true;
	};
	o.modalonly = true;

	o = s.option(form.Flag, 'tls_reality', _('REALITY'));
	o.depends({'tls': '1', 'type': 'vless'});
	o.modalonly = true;

	o = s.option(form.Value, 'tls_reality_public_key', _('REALITY public key'));
	o.password = true;
	o.depends('tls_reality', '1');
	o.rmempty = false;
	o.modalonly = true;

	o = s.option(form.Value, 'tls_reality_short_id', _('REALITY short ID'));
	o.password = true;
	o.depends('tls_reality', '1');
	o.modalonly = true;
	/* TLS config end */

	/* Extra settings start */
	o = s.option(form.Flag, 'tcp_fast_open', _('TCP fast open'));
	o.modalonly = true;

	o = s.option(form.Flag, 'tcp_multi_path', _('MultiPath TCP'));
	o.modalonly = true;

	o = s.option(form.Flag, 'udp_over_tcp', _('UDP over TCP'),
		_('Enable the SUoT protocol for Shadowsocks. Conflict with multiplex.'));
	o.depends({'type': 'shadowsocks', 'multiplex': '0'});
	o.modalonly = true;

	o = s.option(form.ListValue, 'udp_over_tcp_version', _('SUoT version'));
	o.value('1', _('v1'));
	o.value('2', _('v2'));
	o.default = '2';
	o.depends('udp_over_tcp', '1');
	o.modalonly = true;

	o = s.option(form.ListValue, 'dialer_proxy', _('Chain Proxy (Dialer Proxy)'),
		_('Optional upstream transit node for multi-hop chaining. Cycles are automatically rejected.'));
	o.value('', _('None (Direct to WAN)'));
	uci.sections(data[0], 'node', (n) => {
		let lbl = n.label || ((n.address || '') + ':' + (n.port || ''));
		o.value(n['.name'], String.format('[%s] %s', n.type || 'node', lbl));
	});
	o.modalonly = true;

	o = s.option(form.Flag, 'tls_fragment', _('TLS Fragment (Anti-DPI)'),
		_('Split TLS ClientHello packets via a companion freedom outbound to bypass DPI. Applies only to direct entry nodes.'));
	o.depends('dialer_proxy', '');
	o.modalonly = true;

	o = s.option(form.Value, 'tls_fragment_packets', _('Fragment packets'));
	o.value('tlshello', 'tlshello');
	o.value('1-3', '1-3');
	o.placeholder = 'tlshello';
	o.depends('tls_fragment', '1');
	o.modalonly = true;

	o = s.option(form.Value, 'tls_fragment_length', _('Fragment length'));
	o.placeholder = '100-200';
	o.depends('tls_fragment', '1');
	o.modalonly = true;

	o = s.option(form.Value, 'tls_fragment_interval', _('Fragment interval (ms)'));
	o.placeholder = '10-20';
	o.depends('tls_fragment', '1');
	o.modalonly = true;
	/* Extra settings end */

	return s;
}

function buildDashboard(ucidata, features, proxyNodes, modeStatus) {
	let rawPool = uci.get(ucidata, 'config', 'proxy_nodes');
	let nodePool = Array.isArray(rawPool) ? rawPool.filter((n) => proxyNodes[n]) : (rawPool && proxyNodes[rawPool] ? [rawPool] : []);
	let pmNodeId = nodePool[0] || uci.get(ucidata, 'config', 'main_node') || uci.get(ucidata, 'preset_main', 'node') || '';
	if (!pmNodeId) {
		uci.sections(ucidata, 'routing_node', (rn) => {
			if (!pmNodeId && rn.enabled === '1' && rn.node)
				pmNodeId = rn.node;
		});
	}
	let balStrategy = uci.get(ucidata, 'config', 'balancer_strategy') || 'disabled';
	let activeNodeLabel = proxyNodes[pmNodeId]
		|| (pmNodeId === 'urltest' ? _('URLTest') : '')
		|| _('None');
	if (nodePool.length > 1 && balStrategy !== 'disabled')
		activeNodeLabel += String.format(' (+%d · %s)', nodePool.length - 1, balStrategy);

	/* Card 1: Proxy Status */
	let statusBadgeEl = E('span', { 'class': 'hp-badge hp-badge-muted' }, _('Collecting data...'));
	let runtimeMetaEl = E('div', { 'class': 'hp-card-sub' }, []);
	let actionBtns = [];
	let makeActionBtn = (label, action, extraClass) => {
		let btn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button ' + extraClass,
			'style': 'min-width: 72px; text-align: center;',
			'click': () => {
				actionBtns.forEach((b) => { b.disabled = true; });
				return hp_ui.callServiceAction(action).then(() => {
					setTimeout(() => { actionBtns.forEach((b) => { b.disabled = false; }); }, 2500);
				}).catch(() => {
					actionBtns.forEach((b) => { b.disabled = false; });
				});
			}
		}, label);
		actionBtns.push(btn);
		return btn;
	};

	let startBtn = makeActionBtn(_('Start'), 'start', 'cbi-button-positive');
	let stopBtn = makeActionBtn(_('Stop'), 'stop', 'cbi-button-negative');
	let restartBtn = makeActionBtn(_('Reload'), 'reload', 'cbi-button-action');

	let flushBtn = null;
	if (features.hp_has_conntrack) {
		flushBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral',
			'style': 'min-width: 72px; text-align: center;',
			'title': _('Flush kernel conntrack table so existing connections immediately follow updated rules'),
			'click': () => {
				flushBtn.disabled = true;
				return hp_ui.callConntrackFlush().then((res) => {
					ui.addNotification(null, E('p', (res && res.result)
						? _('Conntrack table flushed.')
						: _('Failed to flush conntrack: %s').format((res && res.error) || 'unknown')), (res && res.result) ? 'info' : 'warning');
					setTimeout(() => { flushBtn.disabled = false; }, 1500);
				}).catch(() => {
					flushBtn.disabled = false;
				});
			}
		}, _('Flush CT'));
	}

	let lowMemHint = (features.mem_total_mb && features.mem_total_mb <= 128)
		? E('div', { 'class': 'hp-card-sub', 'style': 'color:#bf8700;' },
			_('Low RAM (%d MB): GOMEMLIMIT is automatically configured (48MiB) to prevent OOM.').format(features.mem_total_mb))
		: null;

	let card1 = E('div', { 'class': 'hp-card', 'style': 'display:flex; flex-direction:row; justify-content:space-between; align-items:center; gap:12px;' }, [
		E('div', { 'style': 'flex:1; min-width:0; display:flex; flex-direction:column; gap:8px;' }, [
			E('div', { 'class': 'hp-card-head' }, [
				E('span', {}, _('Proxy Status'))
			]),
			E('div', {}, [ statusBadgeEl ]),
			runtimeMetaEl,
			E('div', { 'class': 'hp-card-sub' }, [
				E('span', {}, _('Active Node') + ':'),
				E('strong', {}, activeNodeLabel)
			]),
			lowMemHint
		].filter(Boolean)),
		E('div', { 'style': 'display:flex; flex-direction:column; gap:6px; flex-shrink:0;' }, [
			startBtn,
			stopBtn,
			restartBtn,
			flushBtn
		].filter(Boolean))
	]);

	poll.add(() => {
		return Promise.all([
			L.resolveDefault(hp_ui.callServiceList('homeproxy'), {}),
			L.resolveDefault(hp_ui.callRuntimeStatus(), {})
		]).then(([res, rt]) => {
			let running = false;
			try {
				running = !!res['homeproxy']['instances']['xray-c']['running'];
			} catch (e) {}
			if (!running && rt && rt.running)
				running = true;
			let ver = features.version ? ('v' + features.version) : '';
			statusBadgeEl.className = 'hp-badge ' + (running ? 'hp-badge-ok' : 'hp-badge-err');
			statusBadgeEl.textContent = running
				? String.format('● Xray %s %s', ver, _('RUNNING'))
				: String.format('○ Xray %s %s', ver, _('NOT RUNNING'));

			let chips = [];
			if (rt && rt.pid > 0) {
				chips.push(E('span', { 'class': 'hp-badge hp-badge-muted' }, String.format('PID %d · %d MB', rt.pid, rt.rss_mb || 0)));
				if (rt.user)
					chips.push(E('span', { 'class': 'hp-badge ' + ((rt.user === 'homeproxy') ? 'hp-badge-ok' : 'hp-badge-warn') }, rt.user));
			}
			if (rt && rt.dns_guard_active)
				chips.push(E('span', { 'class': 'hp-badge hp-badge-ok' }, _('DNS-Guard OK')));
			if (rt && rt.balancer_strategy && rt.balancer_strategy !== 'disabled' && rt.balancer_pool_size > 1)
				chips.push(E('span', { 'class': 'hp-badge hp-badge-muted' }, String.format('%s (%d)', rt.balancer_strategy, rt.balancer_pool_size)));
			dom.content(runtimeMetaEl, chips);
		});
	});

	/* Card 2 (Top-Right): Transparent Proxy + Running Mode + Region Settings */
	let st = modeStatus || {};
	let effMode = st.effective_mode || ((uci.get(ucidata, 'config', 'routing_mode') === 'global') ? 'global' : 'proxy');
	let isForcedGlobal = !!st.forced_global;

	let tpRaw = uci.get(ucidata, 'config', 'enabled');
	let tpEnabled = (tpRaw != null && tpRaw !== '')
		? (tpRaw === '1')
		: ((uci.get(ucidata, 'routing', 'default_outbound') || 'nil') !== 'nil');
	let tpCheck = E('input', Object.assign({
		'type': 'checkbox',
		'style': 'width:16px; height:16px; cursor:pointer; margin:0;'
	}, tpEnabled ? { 'checked': '' } : {}));
	tpCheck.addEventListener('change', () => {
		tpCheck.disabled = true;
		let act = tpCheck.checked ? 'start' : 'stop';
		hp_ui.callServiceAction(act).then(() => {
			setTimeout(() => { tpCheck.disabled = false; }, 1800);
		}).catch(() => {
			tpCheck.checked = !tpCheck.checked;
			tpCheck.disabled = false;
		});
	});

	let modeBadgeClass = isForcedGlobal ? 'hp-badge-err' : (effMode === 'global' ? 'hp-badge-warn' : 'hp-badge-ok');
	let modeBadgeText = isForcedGlobal
		? _('Forced Global (No GeoData)')
		: (effMode === 'global' ? _('Global Mode') : _('Proxy Mode'));

	let modeSelect = E('select', { 'class': 'cbi-input-select', 'style': 'flex: 1; min-width: 140px;' }, [
		E('option', Object.assign({ 'value': 'proxy' },
			effMode === 'proxy' ? { 'selected': '' } : {},
			isForcedGlobal ? { 'disabled': '' } : {}),
			isForcedGlobal ? _('Proxy Mode (GeoData required)') : _('Proxy Mode')),
		E('option', Object.assign({ 'value': 'global' },
			effMode === 'global' ? { 'selected': '' } : {}),
			_('Global Mode'))
	]);

	let modeErrEl = E('div', { 'style': 'font-size:12px; color:#c00; display:none;' });
	let switchBtn = E('button', {
		'type': 'button',
		'class': 'btn cbi-button cbi-button-action',
		'style': 'min-width: 60px; text-align: center;',
		'click': () => {
			modeErrEl.style.display = 'none';
			if (modeSelect.value === 'proxy' && isForcedGlobal) {
				modeErrEl.textContent = _('Missing GeoIP/GeoSite files; update resources below first.');
				modeErrEl.style.display = 'block';
				return;
			}
			switchBtn.disabled = true;
			return hp_ui.callSetMode(modeSelect.value).then((res) => {
				if (!res || !res.result) {
					switchBtn.disabled = false;
					modeErrEl.textContent = (res && res.error) ? res.error : _('Failed to switch mode.');
					modeErrEl.style.display = 'block';
					return;
				}
				window.location.reload();
			}).catch((err) => {
				switchBtn.disabled = false;
				modeErrEl.textContent = String(err);
				modeErrEl.style.display = 'block';
			});
		}
	}, _('Switch'));

	let presetLabels = hp_ui.getPresetLabels();
	let regionKeys = Object.keys(presetLabels).filter((k) => k !== 'global');
	let curPreset = hp_ui.normalizePresetKey(uci.get(ucidata, 'config', 'routing_preset') || '');
	let regionOpts = [];
	if (!regionKeys.includes(curPreset)) {
		regionOpts.push(E('option', { 'value': '', 'selected': '', 'disabled': '' }, _('-- Custom / Select Region --')));
	}
	regionKeys.forEach((key) => {
		regionOpts.push(E('option', Object.assign({ 'value': key },
			(curPreset === key) ? { 'selected': '' } : {}),
			presetLabels[key]));
	});
	let regionSelect = E('select', Object.assign({
		'class': 'cbi-input-select',
		'style': 'flex: 1; min-width: 120px;'
	}, isForcedGlobal ? { 'disabled': '' } : {}), regionOpts);

	let regionApplyBtn = E('button', Object.assign({
		'type': 'button',
		'class': 'btn cbi-button cbi-button-neutral',
		'style': 'min-width: 60px; text-align: center;',
		'click': () => {
			modeErrEl.style.display = 'none';
			if (isForcedGlobal) {
				modeErrEl.textContent = _('Missing GeoIP/GeoSite files; update resources below first.');
				modeErrEl.style.display = 'block';
				return;
			}
			if (!regionSelect.value) {
				modeErrEl.textContent = _('Please select a region first.');
				modeErrEl.style.display = 'block';
				return;
			}
			hp_ui.openPresetModal(regionSelect.value, proxyNodes);
		}
	}, isForcedGlobal ? { 'disabled': '' } : {}), _('Apply'));

	let card2Children = [
		E('div', { 'class': 'hp-card-head' }, [
			E('label', { 'style': 'display:inline-flex; align-items:center; gap:8px; cursor:pointer; margin:0;' }, [
				E('span', {}, _('Transparent Proxy')),
				tpCheck
			]),
			E('span', { 'class': 'hp-badge ' + modeBadgeClass }, modeBadgeText)
		]),
		E('div', { 'class': 'hp-card-sub' }, [
			E('span', { 'style': 'font-weight:600; white-space:nowrap;' }, _('Running Mode')),
			modeSelect,
			switchBtn
		])
	];
	if (isForcedGlobal) {
		card2Children.push(E('div', { 'class': 'hp-card-sub' }, [
			E('span', { 'class': 'hp-badge hp-badge-warn' }, _('GeoData missing — update GeoIP & GeoSite below to enable Region Settings'))
		]));
	} else if (effMode === 'global') {
		card2Children.push(E('div', { 'class': 'hp-card-sub', 'style': 'opacity:0.8;' },
			_('All non-LAN traffic is forwarded to the proxy server (config locked).')));
	} else {
		card2Children.push(E('div', { 'class': 'hp-card-sub' }, [
			E('span', { 'style': 'font-weight:600; white-space:nowrap;' }, _('Region Settings')),
			regionSelect,
			regionApplyBtn
		]));
	}
	card2Children.push(modeErrEl);

	let card2 = E('div', { 'class': 'hp-card' }, card2Children);

	/* Card 3 (Bottom-Left): Proxy Nodes, Load Balancing & IPv6 Support (hosts sBasic) */
	let card3Slot = E('div', { 'class': 'hp-card' }, [
		E('div', { 'class': 'hp-card-head' }, [
			E('span', {}, _('Proxy & Node Options'))
		]),
		E('div', { 'id': 'hp-basic-slot' })
	]);

	/* Card 4 (Bottom-Right): GeoData (top) + Latency Test (bottom) */
	let resTypes = [
		{ id: 'geoip', label: 'GeoIP' },
		{ id: 'geosite', label: 'GeoSite' }
	];
	let resItems = resTypes.map((rt) => {
		let verEl = E('span', { 'class': 'hp-badge hp-badge-muted' }, '...');
		let refreshVer = () => L.resolveDefault(hp_ui.callResVersion(rt.id), {}).then((res) => {
			if (res && res.version) {
				verEl.className = 'hp-badge hp-badge-ok';
				verEl.textContent = res.version;
			} else {
				verEl.className = 'hp-badge hp-badge-err';
				verEl.textContent = _('not found');
			}
		});
		refreshVer();

		let updBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action',
			'style': 'padding: 2px 8px; font-size: 12px;',
			'click': () => {
				updBtn.disabled = true;
				verEl.className = 'hp-badge hp-badge-muted';
				verEl.textContent = _('updating...');
				return L.resolveDefault(hp_ui.callResUpdate(rt.id, navigator.language || ''), {}).then((res) => {
					updBtn.disabled = false;
					let afterUpdate = () => {
						if (res && res.auto_region) {
							ui.addNotification(null, E('p', _('GeoData ready — automatically switched to region: %s').format(presetLabels[res.auto_region] || res.auto_region)), 'info');
							setTimeout(() => window.location.reload(), 1200);
						} else if (res && res.geo_ready) {
							setTimeout(() => window.location.reload(), 800);
						}
					};
					switch (res.status) {
					case 0:
						return refreshVer().then(afterUpdate);
					case 3:
						return refreshVer().then(() => {
							verEl.textContent += ' (' + _('latest') + ')';
							afterUpdate();
						});
					case 2:
						verEl.className = 'hp-badge hp-badge-warn';
						verEl.textContent = _('busy');
						break;
					default:
						verEl.className = 'hp-badge hp-badge-err';
						verEl.textContent = _('failed');
						break;
					}
				}).catch(() => {
					updBtn.disabled = false;
					verEl.className = 'hp-badge hp-badge-err';
					verEl.textContent = _('failed');
				});
			}
		}, _('Update'));

		return E('div', { 'class': 'hp-res-item' }, [
			E('strong', {}, rt.label),
			verEl,
			updBtn
		]);
	});

	let latSites = [
		{ id: 'baidu', label: _('BaiDu') },
		{ id: 'google', label: _('Google') }
	];
	let latBadges = {};
	let latChips = latSites.map((item) => {
		let valEl = E('span', { 'class': 'hp-badge hp-badge-muted' }, '-');
		latBadges[item.id] = valEl;
		return E('div', { 'class': 'hp-lat-chip' }, [
			E('span', {}, item.label),
			valEl
		]);
	});
	let egressVal = E('span', { 'class': 'hp-badge hp-badge-muted', 'style': 'cursor:pointer;', 'title': _('Click to refresh proxy exit IP') }, '-');
	let refreshEgressIp = () => {
		egressVal.className = 'hp-badge hp-badge-muted';
		egressVal.textContent = '...';
		return L.resolveDefault(hp_ui.callEgressIp(), { ok: false }).then((res) => {
			if (res && res.ok && res.ip) {
				let loc = [res.cc, res.country].filter(Boolean).join(' ');
				egressVal.className = 'hp-badge hp-badge-ok';
				egressVal.textContent = loc ? `${res.ip} · ${loc}` : res.ip;
				if (res.isp)
					egressVal.title = res.isp;
			} else {
				egressVal.className = 'hp-badge hp-badge-err';
				egressVal.textContent = _('unavailable');
			}
		});
	};
	egressVal.addEventListener('click', refreshEgressIp);

	let testBtn = E('button', {
		'type': 'button',
		'class': 'btn cbi-button cbi-button-action',
		'style': 'padding: 2px 10px; font-size: 12px;',
		'click': () => {
			testBtn.disabled = true;
			latSites.forEach((item) => {
				latBadges[item.id].className = 'hp-badge hp-badge-muted';
				latBadges[item.id].textContent = '...';
			});
			return Promise.all([
				...latSites.map((item) =>
					L.resolveDefault(hp_ui.callLatencyCheck(item.id), { ok: false, ms: 0 }).then((ret) => {
						let el = latBadges[item.id];
						if (ret && ret.ok) {
							el.textContent = (ret.ms || 0) + ' ms';
							el.className = 'hp-badge ' + ((ret.ms || 0) < 250 ? 'hp-badge-ok' : ((ret.ms || 0) < 600 ? 'hp-badge-warn' : 'hp-badge-err'));
						} else {
							el.textContent = _('timeout');
							el.className = 'hp-badge hp-badge-err';
						}
					})
				),
				refreshEgressIp()
			]).finally(() => { testBtn.disabled = false; });
		}
	}, _('Test All'));

	let egressChip = E('div', { 'class': 'hp-lat-chip' }, [
		E('span', {}, _('Exit IP')),
		egressVal
	]);

	let card4 = E('div', { 'class': 'hp-card' }, [
		E('div', { 'class': 'hp-res-items', 'style': 'gap: 8px;' }, resItems),
		E('div', { 'style': 'border-top: 1px solid rgba(128,128,128,0.18); padding-top: 8px; display:flex; flex-direction:column; gap:8px;' }, [
			E('div', { 'class': 'hp-card-head' }, [
				E('span', {}, _('Latency Test')),
				testBtn
			]),
			E('div', { 'class': 'hp-lat-chips' }, [ ...latChips, egressChip ])
		])
	]);

	return E('div', {}, [
		E('style', [ dashboardCss ]),
		E('div', { 'class': 'hp-dash-grid' }, [ card1, card2, card3Slot, card4 ])
	]);
}

function buildLogsPanel(ucidata) {
	let activeLog = 'xray-c';
	let preEl = E('pre', { 'class': 'hp-log-pre' }, _('Collecting data...'));

	let sourceSel = E('select', {
		'class': 'cbi-input-select',
		'change': () => {
			activeLog = sourceSel.value;
			refreshLog();
		}
	}, [
		E('option', { 'value': 'xray-c', 'selected': '' }, _('Xray client log')),
		E('option', { 'value': 'homeproxy' }, _('HomeProxy log'))
	]);

	let curLvl = uci.get(ucidata, 'config', 'log_level') || 'warn';
	let lvlSel = E('select', {
		'class': 'cbi-input-select',
		'change': () => {
			uci.set('homeproxy', 'config', 'log_level', lvlSel.value);
			return uci.save().then(() => ui.changes.apply(true));
		}
	});
	[
		['debug', _('Debug')],
		['info', _('Info')],
		['warn', _('Warn')],
		['error', _('Error')]
	].forEach(([val, label]) => {
		let opt = E('option', { 'value': val }, label);
		if (val === curLvl)
			opt.selected = true;
		lvlSel.appendChild(opt);
	});

	let cleanBtn = E('button', {
		'class': 'btn cbi-button cbi-button-action',
		'click': () => hp_ui.callLogClean(activeLog).then(refreshLog)
	}, _('Clean log'));

	function refreshLog() {
		return fs.read_direct(String.format('%s/%s.log', hp_run_dir, activeLog), 'text')
			.then((res) => {
				preEl.textContent = (res || '').trim() || _('Log is empty.');
			}).catch((err) => {
				preEl.textContent = err.toString().includes('NotFoundError')
					? _('Log file does not exist.')
					: _('Unknown error: %s').format(err);
			});
	}

	poll.add(refreshLog);

	return E('div', { 'class': 'hp-log-box' }, [
		E('div', { 'class': 'hp-log-head' }, [
			E('div', { 'style': 'display: flex; align-items: center; flex-wrap: wrap; gap: 8px;' }, [
				E('strong', { 'style': 'font-size: 14px;' }, _('Runtime Logs')),
				sourceSel,
				lvlSel,
				cleanBtn
			]),
			E('small', { 'style': 'opacity: 0.7;' }, _('Refresh every %s seconds.').format(L.env.pollinterval))
		]),
		preEl
	]);
}

return view.extend({
	load() {
		return Promise.all([
			uci.load('homeproxy'),
			hp.getBuiltinFeatures(),
			L.resolveDefault(hp_ui.callModeStatus(), {
				mode: 'proxy',
				effective_mode: 'proxy',
				forced_global: false,
				has_geoip: true,
				has_geosite: true
			})
		]);
	},

	render(data) {
		let m, s, o, ss;
		let features = data[1];
		let modeStatus = data[2] || {};
		let proxyNodes = hp_ui.getProxyNodesMap(data[0]);

		let rawMainPool = uci.get(data[0], 'config', 'proxy_nodes');
		let activeNodeId = (Array.isArray(rawMainPool) ? rawMainPool[0] : rawMainPool)
			|| uci.get(data[0], 'config', 'main_node')
			|| uci.get(data[0], 'preset_main', 'node')
			|| '';
		if (!activeNodeId) {
			uci.sections(data[0], 'routing_node', (rn) => {
				if (!activeNodeId && rn.enabled === '1' && rn.node)
					activeNodeId = rn.node;
			});
		}

		/* Cache subscription information */
		let subinfo = [];
		let rawSubUrls = uci.get(data[0], 'subscription', 'subscription_url');
		let subUrlList = Array.isArray(rawSubUrls) ? rawSubUrls : (rawSubUrls ? [rawSubUrls] : []);
		for (let suburl of subUrlList) {
			try {
				const url = new URL(suburl);
				const urlhash = hp.calcStringMD5(suburl.replace(/#.*$/, ''));
				let title = url.hostname;
				try {
					if (url.hash)
						title = decodeURIComponent(url.hash.slice(1));
				} catch (e) {}
				subinfo.push({ 'hash': urlhash, 'title': title, 'url': suburl });
			} catch (e) {}
		}

		m = new form.Map('homeproxy');

		/* Basic Settings inside Card 3 (Proxy & Node Options) */
		let sBasic = m.section(form.NamedSection, 'config', 'homeproxy');
		let origBasicRender = sBasic.render;
		sBasic.render = function() {
			return Promise.resolve(origBasicRender.apply(this, arguments)).then((el) => {
				if (el)
					el.classList.add('hp-basic-section');
				return el;
			});
		};

		o = sBasic.option(form.Flag, 'ipv6_support', _('IPv6 support'));
		o.default = o.disabled;
		o.rmempty = false;

		o = sBasic.option(form.MultiValue, 'proxy_nodes', _('Proxy nodes'));
		for (let id in proxyNodes)
			o.value(id, proxyNodes[id]);
		o.cfgvalue = function(section_id) {
			let v = uci.get(data[0], section_id, 'proxy_nodes');
			let arr = Array.isArray(v) ? v.filter(Boolean) : (v ? String(v).trim().split(/\s+/).filter(Boolean) : []);
			if (!arr.length) {
				let fb = uci.get(data[0], section_id, 'main_node') || uci.get(data[0], 'preset_main', 'node');
				if (fb && proxyNodes[fb])
					return [fb];
			}
			return arr;
		};
		o.write = function(section_id, formvalue) {
			let arr = Array.isArray(formvalue) ? formvalue.filter(Boolean) : (formvalue ? String(formvalue).trim().split(/\s+/).filter(Boolean) : []);
			if (arr.length) {
				uci.set(data[0], section_id, 'proxy_nodes', arr);
				uci.set(data[0], section_id, 'main_node', arr[0]);
				if (uci.get(data[0], 'preset_main'))
					uci.set(data[0], 'preset_main', 'node', arr[0]);
			} else {
				uci.unset(data[0], section_id, 'proxy_nodes');
				uci.unset(data[0], section_id, 'main_node');
			}
		};
		o.remove = function(section_id) {
			uci.unset(data[0], section_id, 'proxy_nodes');
			uci.unset(data[0], section_id, 'main_node');
		};

		o = sBasic.option(form.ListValue, 'balancer_strategy', _('Load balancing'));
		o.value('disabled', _('Disabled (Primary node only)'));
		o.value('leastPing', _('Least Ping (Auto fastest)'));
		o.value('random', _('Random'));
		o.value('roundRobin', _('Round Robin'));
		o.default = 'disabled';
		o.rmempty = false;

		o = sBasic.option(form.Value, 'balancer_probe_url', _('Probe URL'));
		o.placeholder = 'https://www.google.com/generate_204';
		o.depends('balancer_strategy', 'leastPing');

		o = sBasic.option(form.Value, 'balancer_probe_interval', _('Probe interval (s)'));
		o.datatype = 'uinteger';
		o.placeholder = '180';
		o.depends('balancer_strategy', 'leastPing');

		s = m.section(form.NamedSection, 'subscription', 'homeproxy', _('Nodes & Subscriptions'));

		const attachNodeToolbar = (gridSec, subMeta) => {
			let origRenderContents = gridSec.renderContents;
			gridSec.renderContents = function() {
				return Promise.resolve(origRenderContents.apply(this, arguments)).then((node) => {
					if (!node || node.querySelector('.hp-node-toolbar'))
						return node;
					let getRows = () => Array.from(node.querySelectorAll('tr.cbi-section-table-row'));
					let countEl = E('span', { 'style': 'font-size:12px; opacity:0.75; white-space:nowrap;' }, '');
					let searchEl = E('input', {
						'type': 'search',
						'class': 'cbi-input-text',
						'style': 'flex:1; min-width:160px; max-width:280px; height:28px; padding:2px 8px; font-size:12.5px;',
						'placeholder': _('Filter nodes by name / address...')
					});
					let updateFilter = () => {
						let q = searchEl.value.trim().toLowerCase();
						let rows = getRows();
						let shown = 0;
						rows.forEach((tr) => {
							let match = !q || (tr.textContent || '').toLowerCase().includes(q);
							tr.style.display = match ? '' : 'none';
							if (match) shown++;
						});
						countEl.textContent = rows.length ? `${shown} / ${rows.length}` : '';
					};
					searchEl.addEventListener('input', updateFilter);

					let batchBtn = E('button', {
						'type': 'button',
						'class': 'btn cbi-button cbi-button-action',
						'style': 'font-size:12px; padding:3px 12px; white-space:nowrap;',
						'click': (ev) => {
							ev.preventDefault();
							let btns = Array.from(node.querySelectorAll('button[data-hp-tcping]'))
								.filter((b) => b.offsetParent !== null && !b.disabled);
							if (!btns.length)
								return;
							batchBtn.disabled = true;
							let origText = batchBtn.textContent;
							let done = 0, idx = 0;
							let worker = () => {
								if (idx >= btns.length)
									return Promise.resolve();
								let b = btns[idx++];
								let sid = b.getAttribute('data-hp-tcping');
								b.disabled = true;
								b.textContent = '...';
								return hp_ui.callNodeTcping(sid).then((res) => {
									if (res && res.ok) {
										b.textContent = `${res.ms} ms`;
										b.style.color = (res.ms < 150) ? '#2da44e' : (res.ms < 300 ? '#bf8700' : '#cf222e');
									} else {
										b.textContent = _('Timeout');
										b.style.color = '#cf222e';
									}
								}).catch(() => {
									b.textContent = _('Err');
									b.style.color = '#cf222e';
								}).finally(() => {
									b.disabled = false;
									done++;
									batchBtn.textContent = `${done}/${btns.length}`;
								}).then(() => worker());
							};
							let workers = [];
							for (let w = 0; w < 3; w++)
								workers.push(worker());
							Promise.all(workers).finally(() => {
								setTimeout(() => {
									batchBtn.disabled = false;
									batchBtn.textContent = origText;
								}, 400);
							});
						}
					}, _('Test All (TCPing)'));

					let rightBtns = [];
					if (subMeta && subMeta.url) {
						rightBtns.push(E('button', {
							'type': 'button',
							'class': 'btn cbi-button cbi-button-neutral',
							'style': 'font-size:12px; padding:3px 10px; white-space:nowrap;',
							'click': (ev) => {
								ev.preventDefault();
								showQrModal(subMeta.title || _('Subscription'), subMeta.url);
							}
						}, _('Subscription QR')));
					}
					rightBtns.push(batchBtn);

					let bar = E('div', {
						'class': 'hp-node-toolbar',
						'style': 'display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; padding:7px 10px; border:1px solid rgba(128,128,128,0.22); border-radius:6px; background:rgba(128,128,128,0.03);'
					}, [
						E('div', { 'style': 'display:flex; align-items:center; gap:8px; flex:1; min-width:180px;' }, [
							searchEl,
							countEl
						]),
						E('div', { 'style': 'display:flex; align-items:center; gap:6px; flex-wrap:wrap;' }, rightBtns)
					]);
					node.insertBefore(bar, node.firstChild);
					updateFilter();
					return node;
				});
			};
			return gridSec;
		};

		/* 1. Subscription nodes tabs first (including any newly added subscriptions) */
		for (const info of subinfo) {
			s.tab('sub_' + info.hash, _('Sub (%s)').format(info.title));
			o = s.taboption('sub_' + info.hash, form.SectionValue, '_sub_' + info.hash, form.GridSection, 'node');
			ss = attachNodeToolbar(renderNodeSettings(o.subsection, data, features, activeNodeId), info);
			ss.filter = function(section_id) {
				return (uci.get(data[0], section_id, 'grouphash') === info.hash);
			};
		}

		/* 2. Default (manual) nodes tab (left of Subscription Settings) */
		s.tab('node', _('Default Nodes'));
		o = s.taboption('node', form.SectionValue, '_node', form.GridSection, 'node');
		ss = attachNodeToolbar(renderNodeSettings(o.subsection, data, features, activeNodeId));
		ss.addremove = true;
		ss.filter = function(section_id) {
			for (let info of subinfo)
				if (info.hash === uci.get(data[0], section_id, 'grouphash'))
					return false;

			return true;
		};

		ss.handleLinkImport = function() {
			let textarea = new ui.Textarea();
			ui.showModal(_('Import share links'), [
				E('p', _('Support Hysteria2, Shadowsocks, Trojan, v2rayN (VMess), and XTLS (VLESS / XHTTP) share links.')),
				textarea.render(),
				E('div', { class: 'right' }, [
					E('button', {
						class: 'btn',
						click: ui.hideModal
					}, [ _('Cancel') ]),
					'',
					E('button', {
						class: 'btn cbi-button-action',
						click: ui.createHandlerFn(this, () => {
							let input_links = textarea.getValue().trim().split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
							if (input_links.length) {
								input_links = input_links.reduce((pre, cur) =>
									(!pre.includes(cur) && pre.push(cur), pre), []);

								let packet_encoding = uci.get(data[0], 'subscription', 'packet_encoding');
								let imported_node = 0;
								input_links.forEach((l) => {
									let config = parseShareLink(l, features);
									if (config) {
										if (['vless', 'vmess'].includes(config.type))
											config.packet_encoding = packet_encoding;

										let linkHash = hp.calcStringMD5(l);
										let sid = uci.add(data[0], 'node', linkHash);
										Object.keys(config).forEach((k) => {
											uci.set(data[0], sid, k, config[k]);
										});
										imported_node++;
									}
								});

								if (imported_node === 0)
									ui.addNotification(null, E('p', _('No valid share link found.')));
								else
									ui.addNotification(null, E('p', _('Successfully imported %s nodes of total %s.').format(
										imported_node, input_links.length)));

								return uci.save()
									.then(L.bind(this.map.load, this.map))
									.then(L.bind(this.map.reset, this.map))
									.then(L.ui.hideModal)
									.catch(() => {});
							} else {
								return ui.hideModal();
							}
						})
					}, [ _('Import') ])
				])
			]);
		};
		ss.renderSectionAdd = function(/* ... */) {
			let el = form.GridSection.prototype.renderSectionAdd.apply(this, arguments),
				nameEl = el.querySelector('.cbi-section-create-name');

			ui.addValidator(nameEl, 'uciname', true, (v) => {
				let button = el.querySelector('.cbi-section-create > .cbi-button-add');
				let uciconfig = this.uciconfig || this.map.config;

				if (!v) {
					button.disabled = true;
					return true;
				} else if (uci.get(uciconfig, v)) {
					button.disabled = true;
					return _('Expecting: %s').format(_('unique UCI identifier'));
				} else {
					button.disabled = null;
					return true;
				}
			}, 'blur', 'keyup');

			el.appendChild(E('button', {
				'class': 'cbi-button cbi-button-add',
				'title': _('Import share links'),
				'click': ui.createHandlerFn(this, 'handleLinkImport')
			}, [ _('Import share links') ]));

			return el;
		};

		/* 3. Subscription Settings tab (rightmost) */
		s.tab('subscription', _('Subscription Settings'));

		o = s.taboption('subscription', form.Flag, 'auto_update', _('Auto update'),
			_('Auto update subscriptions and geodata.'));
		o.rmempty = false;

		o = s.taboption('subscription', form.ListValue, 'auto_update_time', _('Update time'));
		for (let i = 0; i < 24; i++)
			o.value(i, i + ':00');
		o.default = '2';
		o.depends('auto_update', '1');

		o = s.taboption('subscription', form.Flag, 'update_via_proxy', _('Update via proxy'),
			_('Update subscriptions via proxy.'));
		o.rmempty = false;

		o = s.taboption('subscription', form.DynamicList, 'subscription_url', _('Subscription URL-s'),
			_('Support Hysteria2, Shadowsocks, Trojan, v2rayN (VMess), and XTLS (VLESS / XHTTP) subscription links.'));
		o.validate = function(section_id, value) {
			if (section_id && value) {
				try {
					let url = new URL(value);
					if (!url.hostname)
						return _('Expecting: %s').format(_('valid URL'));
				} catch(e) {
					return _('Expecting: %s').format(_('valid URL'));
				}
			}
			return true;
		};

		o = s.taboption('subscription', form.ListValue, 'filter_nodes', _('Filter nodes'),
			_('Drop/keep specific nodes from subscriptions.'));
		o.value('disabled', _('Disable'));
		o.value('blacklist', _('Blacklist mode'));
		o.value('whitelist', _('Whitelist mode'));
		o.default = 'disabled';
		o.rmempty = false;

		o = s.taboption('subscription', form.DynamicList, 'filter_keywords', _('Filter keywords'),
			_('Drop/keep nodes that contain the specific keywords. <a target="_blank" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions">Regex</a> is supported.'));
		o.depends({'filter_nodes': 'disabled', '!reverse': true});
		o.rmempty = false;

		o = s.taboption('subscription', form.Value, 'user_agent', _('User-Agent'));
		o.placeholder = 'Wget/1.21 (HomeProxy, like v2rayN)';

		o = s.taboption('subscription', form.ListValue, 'packet_encoding', _('Default packet encoding'));
		o.value('', _('none'));
		o.value('xudp', _('Xudp (Xray-core)'));

		o = s.taboption('subscription', form.Button, '_save_subscriptions', _('Save subscriptions settings'),
			_('NOTE: Save current settings before updating subscriptions.'));
		o.inputstyle = 'apply';
		o.inputtitle = _('Save current settings');
		o.onclick = function() {
			return this.map.save(null, true).then(() => {
				ui.changes.apply(true);
			});
		};

		o = s.taboption('subscription', form.Button, '_update_subscriptions', _('Update nodes from subscriptions'));
		o.inputstyle = 'apply';
		o.inputtitle = function(section_id) {
			let sublist = uci.get(data[0], section_id, 'subscription_url') || [];
			if (sublist.length > 0) {
				return _('Update %s subscriptions').format(sublist.length);
			} else {
				this.readonly = true;
				return _('No subscription available');
			}
		};
		o.onclick = function() {
			return fs.exec_direct('/etc/homeproxy/scripts/update_subscriptions.uc').then(() => {
				return location.reload();
			}).catch((err) => {
				ui.addNotification(null, E('p', _('An error occurred during updating subscriptions: %s').format(err)));
				return this.map.reset();
			});
		};

		o = s.taboption('subscription', form.Button, '_sub_qr_codes', _('Subscription QR Codes'));
		o.inputstyle = 'neutral';
		o.inputtitle = function(section_id) {
			let sublist = uci.get(data[0], section_id, 'subscription_url') || [];
			if (sublist.length > 0) {
				this.readonly = false;
				return _('Show QR (%s)').format(sublist.length);
			} else {
				this.readonly = true;
				return _('No subscription available');
			}
		};
		o.onclick = function(_ev, section_id) {
			let sublist = uci.get(data[0], section_id, 'subscription_url') || [];
			if (!sublist.length)
				return;
			if (sublist.length === 1) {
				let u = sublist[0], lbl = _('Subscription');
				try {
					let pu = new URL(u);
					lbl = pu.hash ? decodeURIComponent(pu.hash.slice(1)) : pu.hostname;
				} catch (e) {}
				showQrModal(lbl, u);
				return;
			}
			let cards = sublist.map((u, idx) => {
				let lbl = _('Subscription') + ' #' + (idx + 1);
				try {
					let pu = new URL(u);
					lbl = pu.hash ? decodeURIComponent(pu.hash.slice(1)) : pu.hostname;
				} catch (e) {}
				let svgStr = hp_qr.renderSvg(u, 190);
				let qrWrap = E('div', { 'style': 'padding:6px; background:#fff; border-radius:6px; border:1px solid rgba(128,128,128,0.25); line-height:0; display:inline-block;' });
				if (svgStr)
					qrWrap.innerHTML = svgStr;
				else
					qrWrap.textContent = _('Too long for QR');
				let cpBtn = E('button', {
					'type': 'button',
					'class': 'btn cbi-button cbi-button-action',
					'style': 'font-size:12px; margin-top:6px;',
					'click': () => copyTextWithFallback(u, cpBtn)
				}, _('Copy Link'));
				return E('div', {
					'style': 'display:flex; flex-direction:column; align-items:center; padding:10px; border:1px solid rgba(128,128,128,0.22); border-radius:8px; background:rgba(128,128,128,0.03);'
				}, [
					E('strong', { 'style': 'font-size:13px; margin-bottom:6px; word-break:break-all; text-align:center;' }, lbl),
					qrWrap,
					cpBtn
				]);
			});
			ui.showModal(_('Subscription QR Codes'), [
				E('div', { 'style': 'display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; max-height:65vh; overflow:auto; padding:4px 0;' }, cards),
				E('div', { 'class': 'right', 'style': 'margin-top:12px;' }, [
					E('button', { 'type': 'button', 'class': 'btn', 'click': ui.hideModal }, _('Close'))
				])
			]);
		};

		o = s.taboption('subscription', form.Button, '_remove_subscriptions', _('Remove all nodes from subscriptions'));
		o.inputstyle = 'reset';
		o.inputtitle = function() {
			let subnodes = [];
			uci.sections(data[0], 'node', (res) => {
				if (res.grouphash)
					subnodes.push(res['.name']);
			});

			if (subnodes.length > 0) {
				return _('Remove %s nodes').format(subnodes.length);
			} else {
				this.readonly = true;
				return _('No subscription node');
			}
		};
		o.onclick = function() {
			let subnodes = [];
			uci.sections(data[0], 'node', (res) => {
				if (res.grouphash)
					subnodes.push(res['.name']);
			});

			for (let id of subnodes)
				uci.remove(data[0], id);

			let rawProxyNodes = uci.get(data[0], 'config', 'proxy_nodes');
			let keptProxyNodes = (Array.isArray(rawProxyNodes) ? rawProxyNodes : (rawProxyNodes ? [rawProxyNodes] : []))
				.filter((n) => n && !subnodes.includes(n));
			if (keptProxyNodes.length) {
				uci.set(data[0], 'config', 'proxy_nodes', keptProxyNodes);
				uci.set(data[0], 'config', 'main_node', keptProxyNodes[0]);
			} else {
				uci.unset(data[0], 'config', 'proxy_nodes');
				let curMain = uci.get(data[0], 'config', 'main_node');
				if (curMain && subnodes.includes(curMain))
					uci.unset(data[0], 'config', 'main_node');
			}

			let hasEnabledRoutingNode = keptProxyNodes.length > 0 || (uci.get(data[0], 'config', 'main_node') && !subnodes.includes(uci.get(data[0], 'config', 'main_node')));
			uci.sections(data[0], 'routing_node', (rn) => {
				if (rn.node === 'urltest' && Array.isArray(rn.urltest_nodes)) {
					let kept = rn.urltest_nodes.filter((n) => !subnodes.includes(n));
					if (kept.length) {
						uci.set(data[0], rn['.name'], 'urltest_nodes', kept);
						if (rn.enabled === '1')
							hasEnabledRoutingNode = true;
					} else {
						uci.unset(data[0], rn['.name'], 'urltest_nodes');
						uci.set(data[0], rn['.name'], 'enabled', '0');
					}
				} else if (subnodes.includes(rn.node)) {
					uci.unset(data[0], rn['.name'], 'node');
					uci.set(data[0], rn['.name'], 'enabled', '0');
				} else if (rn.enabled === '1' && rn.node) {
					hasEnabledRoutingNode = true;
				}
			});
			if (!hasEnabledRoutingNode)
				uci.set(data[0], 'config', 'enabled', '0');

			this.inputtitle = _('%s nodes removed').format(subnodes.length);
			this.readonly = true;

			return uci.save().then(() => uci.apply()).then(() => { location.reload(); });
		};
		/* Subscriptions settings end */

		let dashEl = buildDashboard(data[0], features, proxyNodes, modeStatus);
		let logsEl = buildLogsPanel(data[0]);

		return m.render().then((mapEl) => {
			let basicEl = mapEl.querySelector('.hp-basic-section');
			let slotEl = dashEl.querySelector('#hp-basic-slot');
			if (basicEl && slotEl)
				slotEl.appendChild(basicEl);
			return E([], [
				E('h2', {}, _('HomeProxy')),
				dashEl,
				mapEl,
				logsEl
			]);
		});
	}
});
