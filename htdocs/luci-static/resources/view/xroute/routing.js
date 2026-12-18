/*
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * Copyright (C) 2022-2026 ImmortalWrt.org / XRoute
 */

'use strict';
'require dom';
'require uci';
'require ui';
'require view';

'require xroute as xr';
'require xroute_ui as xr_ui';

function toList(v) {
	if (Array.isArray(v))
		return v.filter((x) => x != null && String(x).trim() !== '').map((x) => String(x).trim());
	if (v != null && String(v).trim() !== '')
		return String(v).trim().split(/\s+/).filter(Boolean);
	return [];
}

function splitTokens(str) {
	return String(str || '').split(/[\r\n,]+/).map((s) => s.trim()).filter(Boolean);
}

function splitLines(str) {
	return String(str || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function formatDnsSection(sec) {
	if (!sec || !sec.server || sec.server === 'local' || sec.server === 'wan')
		return '';
	let host = String(sec.server).replace(/^\[|\]$/g, '');
	let h = host.includes(':') ? '[' + host + ']' : host;
	if (sec.type === 'https') {
		let pp = (sec.server_port && sec.server_port !== '443') ? (':' + sec.server_port) : '';
		let p = sec.path ? (sec.path.startsWith('/') ? sec.path : '/' + sec.path) : '/dns-query';
		return 'https://' + h + pp + p;
	}
	if (sec.type === 'tcp')
		return 'tcp://' + h + ':' + (sec.server_port || '53');
	return (sec.server_port && sec.server_port !== '53') ? (h + ':' + sec.server_port) : host;
}

function parseDnsInput(raw, defType, defServer, defPort, defPath) {
	let str = String(raw || '').trim();
	if (!str || str === 'local' || str === 'wan')
		return { type: defType, server: defServer, server_port: defPort, path: defPath };

	try {
		let urlStr = str;
		if (!str.includes('://')) {
			const isBareV6 = (str.match(/:/g) || []).length > 1 && !str.startsWith('[');
			urlStr = 'udp://' + (isBareV6 ? `[${str}]` : str);
		}
		let u = new URL(urlStr);
		let proto = u.protocol.replace(/:$/, '');
		if (!['udp', 'tcp', 'https'].includes(proto))
			return null;
		let host = u.hostname.replace(/^\[|\]$/g, '');
		if (!host)
			return null;

		if (proto === 'https') {
			return {
				type: 'https',
				server: host,
				server_port: (u.port && u.port !== '443') ? u.port : null,
				path: (u.pathname && u.pathname !== '/') ? u.pathname : '/dns-query'
			};
		}
		if (proto === 'tcp')
			return { type: 'tcp', server: host, server_port: u.port || '53', path: null };

		return { type: 'udp', server: host, server_port: u.port || '53', path: null };
	} catch (e) {
		return null;
	}
}

function upsertDnsSection(secId, parsed, label, outbound) {
	if (!parsed)
		return;
	if (!uci.get('xroute', secId))
		uci.add('xroute', 'dns_server', secId);
	uci.set('xroute', secId, 'label', label);
	uci.set('xroute', secId, 'enabled', '1');
	uci.set('xroute', secId, 'type', parsed.type);
	uci.set('xroute', secId, 'server', parsed.server);
	if (parsed.server_port)
		uci.set('xroute', secId, 'server_port', parsed.server_port);
	else
		uci.unset('xroute', secId, 'server_port');
	if (parsed.path)
		uci.set('xroute', secId, 'path', parsed.path);
	else
		uci.unset('xroute', secId, 'path');
	if (outbound)
		uci.set('xroute', secId, 'outbound', outbound);
}

function ensureSection(secId, secType) {
	if (!uci.get('xroute', secId))
		uci.add('xroute', secType || 'xroute', secId);
}

function normRuleDns(val) {
	let v = String(val || 'auto').trim();
	if (!v || v === 'auto') return 'auto';
	if (v === 'direct') return 'preset_dns_direct';
	if (v === 'proxy') return 'preset_dns_proxy';
	if (v === 'fallback') return 'preset_dns_fallback';
	return v;
}

const GEODATA_IDS = {
	rule_xray_ads: true,
	rule_xray_proxy_dom: true,
	rule_xray_direct_dom: true,
	rule_nft_proxy_ip: true,
	rule_nft_direct_ip: true
};

function classifyRule(id) {
	if (!/^rule_(nft|xray)_/.test(String(id || '')))
		return 'custom';
	if (GEODATA_IDS[id])
		return 'geodata';
	return 'system';
}

function readAllRules() {
	let list = [];
	uci.sections('xroute', 'routing_rule', (s) => {
		let domains = [];
		let seenDom = new Set();
		let addDom = (x) => { if (x && !seenDom.has(x)) { seenDom.add(x); domains.push(x); } };
		let geosite = [];
		let seenGs = new Set();
		let addGs = (x) => { if (x && !seenGs.has(x)) { seenGs.add(x); geosite.push(x); } };

		toList(s.geosite).forEach(addGs);
		toList(s.domains).forEach((d) => {
			if (d.startsWith('geosite:'))
				addGs(d.slice(8));
			else
				addDom(d);
		});
		toList(s.domain).forEach((x) => addDom('full:' + x));
		toList(s.domain_suffix).forEach(addDom);
		toList(s.domain_keyword).forEach((x) => addDom('keyword:' + x));
		toList(s.domain_regex).forEach((x) => addDom('regexp:' + x));

		let geoip = toList(s.geoip);
		if (s.ip_is_private === '1' && !geoip.includes('private'))
			geoip.push('private');

		let ports = [];
		let seenPort = new Set();
		[...toList(s.port), ...toList(s.port_range)].forEach((p) => {
			let n = String(p).replace(/:/g, '-');
			if (n && !seenPort.has(n)) {
				seenPort.add(n);
				ports.push(n);
			}
		});

		list.push({
			id: s['.name'],
			label: s.label || s['.name'],
			enabled: s.enabled || '0',
			engine: s.engine || 'xray',
			action: s.action || 'route',
			outbound: (s.outbound === 'preset_main' || s.outbound === 'preset_out_proxy') ? 'proxy-out' : (s.outbound || 'proxy-out'),
			dns_server: normRuleDns(s.dns_server),
			dns_fallback: s.dns_fallback || '0',
			dns_expected_geoip: toList(s.dns_expected_geoip),
			domains,
			geosite,
			geoip,
			ip_cidr: toList(s.ip_cidr),
			port: ports,
			network: s.network || '',
			protocol: toList(s.protocol),
			rule_list_url: toList(s.rule_list_url),
			rule_list_path: s.rule_list_path || '',
			rule_dat_tags: toList(s.rule_dat_tags)
		});
	});
	return list;
}

return view.extend({
	load() {
		return Promise.all([
			uci.load('xroute'),
			xr.getBuiltinFeatures(),
			L.resolveDefault(xr_ui.callModeStatus(), {
				mode: 'proxy',
				effective_mode: 'proxy',
				forced_global: false,
				has_geoip: true,
				has_geosite: true
			})
		]);
	},

	render(data) {
		xr_ui.injectCommonStyles();
		let modeStatus = data[2] || {};
		let isGlobalMode = (modeStatus.effective_mode === 'global');
		let proxyNodes = xr_ui.getProxyNodesMap(data[0]);
		let nodeIds = Object.keys(proxyNodes);
		let geositeGroups = xr_ui.getGeoSiteGroups();
		let geositeQuick = xr_ui.getGeoSiteQuick();
		let geoipGroups = xr_ui.getGeoIPGroups();
		let geoipQuick = xr_ui.getGeoIPQuick();

		let rootChildren = [
			E('h2', {}, _('Routing Settings'))
		];

		/* Global Mode Warning Banner */
		if (isGlobalMode) {
			let noticeMsg = modeStatus.forced_global
				? _('GeoIP or GeoSite files are missing, so immutable Global Mode is enforced and routing & DNS settings cannot be saved. Update GeoIP & GeoSite on the Home page to unlock Proxy Mode.')
				: _('Global Mode is active: all non-LAN traffic and DNS queries use an immutable built-in configuration. Switch to Proxy Mode or select a region on the Home page to inspect and edit routing rules.');
			rootChildren.push(E('div', { 'class': 'alert-message warning', 'style': 'margin-bottom: 14px;' }, noticeMsg));
		}

		/* === 1. Routing & IP Lookup Card (Top Row, hidden in Global Mode) === */
		if (!isGlobalMode) {
			let geoInput = E('input', {
				'type': 'text',
				'class': 'cbi-input-text',
				'style': 'flex:1; min-width:200px; max-width:360px;',
				'placeholder': _('e.g. https://www.google.com/ or 114.114.114.114')
			});
			let geoResult = E('div', { 'style': 'font-size:12.5px; opacity:0.92; display:none; width:100%; line-height:1.65;' }, []);
			let showResultLines = (lines) => {
				geoResult.style.display = lines.length ? 'block' : 'none';
				dom.content(geoResult, lines);
			};
			let doGeoAction = (action) => {
				let q = geoInput.value.trim();
				if (!q) return;
				showResultLines([E('div', {}, _('Querying...'))]);
				xr_ui.callGeoLookup(q, action).then((res) => {
					if (!res || !res.ok) {
						showResultLines([E('div', { 'style': 'color:#dc2626;' }, (res && res.error) ? res.error : _('Lookup failed'))]);
						return;
					}
					let lines = [];
					if (action === 'match') {
						let metaParts = [];
						if (res.query) metaParts.push(_('Target') + ': ' + res.query);
						if (res.lists && res.lists.length) metaParts.push(_('Geo') + ': ' + res.lists.join(', '));
						if (metaParts.length) lines.push(E('div', {}, metaParts.join(' · ')));

						if (res.matches && res.matches.length)
							lines.push(E('div', {}, [
								E('strong', {}, _('Matched rules') + ': '),
								res.matches.map((r) => `${xr_ui.translateRuleLabel(r.label)} [${r.engine} → ${r.outbound}]`).join(' ; ')
							]));
						else
							lines.push(E('div', {}, _('No explicit rule matched (falls through to final rule)')));
					} else if (res.is_ip) {
						lines.push(E('div', {}, _('Target') + ': ' + res.query + ' (' + _('Input is already an IP address') + ')'));
					} else if (action === 'direct_dns' && res.dns) {
						let dIps = (res.dns.direct_ips && res.dns.direct_ips.length) ? res.dns.direct_ips.join(', ') : _('no record / timeout');
						lines.push(E('div', {}, [
							E('strong', {}, _('Direct DNS Resolution') + ` (${res.dns.direct_server}): `),
							dIps
						]));
					} else if (action === 'proxy_dns' && res.dns) {
						let pIps = (res.dns.proxy_ips && res.dns.proxy_ips.length) ? res.dns.proxy_ips.join(', ') : _('no record / timeout');
						lines.push(E('div', {}, [
							E('strong', {}, _('Proxy DNS Resolution') + ` (${res.dns.proxy_server}): `),
							pIps
						]));
					}
					showResultLines(lines);
				}).catch((err) => {
					showResultLines([E('div', { 'style': 'color:#dc2626;' }, String(err))]);
				});
			};
			geoInput.addEventListener('keydown', (ev) => {
				if (ev.key === 'Enter') {
					ev.preventDefault();
					doGeoAction('match');
				}
			});

			rootChildren.push(E('div', { 'class': 'xr-card', 'style': 'margin-bottom:14px; padding:12px 16px;' }, [
				E('div', { 'class': 'xr-row' }, [
					E('strong', { 'style': 'font-size:13px; white-space:nowrap;' }, _('Routing & IP Lookup') + ':'),
					geoInput,
					E('button', {
						'type': 'button',
						'class': 'btn cbi-button cbi-button-action xr-btn-compact',
						'click': () => doGeoAction('match')
					}, _('Match Rules')),
					E('button', {
						'type': 'button',
						'class': 'btn cbi-button cbi-button-neutral xr-btn-compact',
						'click': () => doGeoAction('direct_dns')
					}, _('Direct DNS Lookup')),
					E('button', {
						'type': 'button',
						'class': 'btn cbi-button cbi-button-neutral xr-btn-compact',
						'click': () => doGeoAction('proxy_dns')
					}, _('Proxy DNS Lookup'))
				]),
				geoResult
			]));
		}

		/* === 2. DNS & Network Settings Card (4 Semantic Groups) === */
		let dDirectSec = uci.get('xroute', 'preset_dns_direct') || uci.get('xroute', 'preset_dns_china');
		let dProxySec = uci.get('xroute', 'preset_dns_proxy') || uci.get('xroute', 'preset_dns_overseas');
		let dFallbackSec = uci.get('xroute', 'preset_dns_fallback');
		let initFallbackDns = '';
		if (dFallbackSec && dFallbackSec.server) {
			initFallbackDns = formatDnsSection(dFallbackSec);
		} else {
			let defKey = uci.get('xroute', 'dns', 'default_server') || 'preset_dns_proxy';
			let legSec = uci.get('xroute', defKey);
			initFallbackDns = (legSec && legSec.server) ? formatDnsSection(legSec) : 'https://8.8.8.8/dns-query';
		}

		let ecsMode = uci.get('xroute', 'dns', 'client_subnet_mode') || 'auto';
		let ecsVal = uci.get('xroute', 'dns', 'client_subnet') || (ecsMode === 'off' ? 'off' : '');

		let fkAll = toList(uci.get('xroute', 'dns', 'fakedns_domains'));
		let fkGeo = fkAll.filter((x) => x.startsWith('geosite:')).map((x) => x.slice(8));
		let fkDom = fkAll.filter((x) => !x.startsWith('geosite:'));

		let dnsState = {
			dns_redirect: (uci.get('xroute', 'infra', 'dns_redirect') === '0') ? '0' : '1',
			proxy_dns_ipv4_only: uci.get('xroute', 'dns', 'proxy_dns_ipv4_only') || '0',
			direct_dns: formatDnsSection(dDirectSec),
			proxy_dns: formatDnsSection(dProxySec) || 'https://1.1.1.1/dns-query',
			fallback_dns: initFallbackDns,
			client_subnet: ecsVal,
			static_hosts_enabled: uci.get('xroute', 'dns', 'static_hosts_enabled') || '0',
			staticHostsText: toList(uci.get('xroute', 'dns', 'static_hosts')).join('\n'),
			fakedns_enabled: uci.get('xroute', 'dns', 'fakedns_enabled') || '0',
			fakedns_pool_v4: uci.get('xroute', 'dns', 'fakedns_pool_v4') || '198.18.0.0/15',
			fakedns_pool_v6: uci.get('xroute', 'dns', 'fakedns_pool_v6') || 'fc00::/18',
			fakedns_pool_size: uci.get('xroute', 'dns', 'fakedns_pool_size') || '65535',
			fakednsGeoText: fkGeo.join(','),
			fakednsDomainsText: fkDom.join('\n'),
			proxy_protocol: (uci.get('xroute', 'config', 'proxy_protocol') === 'tcp') ? 'tcp' : 'tcp_udp',
			ipv6_support: uci.get('xroute', 'config', 'ipv6_support') || '0',
			proxy_router_output: (uci.get('xroute', 'config', 'proxy_router_output') === '0') ? '0' : '1',
			auto_flush_ct: uci.get('xroute', 'config', 'auto_flush_conntrack') || '0'
		};

		let mkToggleCell = (checked, label, tip, onChange) => {
			let sw = xr_ui.createSwitch(checked, onChange, isGlobalMode);
			return E('label', {
				'style': 'display:inline-flex; align-items:center; gap:7px; cursor:' + (isGlobalMode ? 'default' : 'pointer') + '; font-size:12.5px; user-select:none; white-space:nowrap; margin:0;',
				'title': tip || ''
			}, [ sw, E('span', {}, label) ]);
		};

		let mkDnsTile = (title, stateKey, placeholder, presets) => {
			let inp = E('input', Object.assign({
				'type': 'text',
				'class': 'cbi-input-text',
				'style': 'width:100%; font-size:12.5px;',
				'placeholder': placeholder,
				'value': dnsState[stateKey]
			}, isGlobalMode ? { 'disabled': '' } : {}));
			inp.addEventListener('input', () => { dnsState[stateKey] = inp.value; });

			let presetSel = E('select', Object.assign({
				'style': 'font-size:11.5px; color:inherit; opacity:0.78; background:transparent; border:none; outline:none; cursor:pointer; padding:0 2px; text-align:right; max-width:110px;'
			}, isGlobalMode ? { 'disabled': '' } : {}), [
				E('option', { 'value': '__' }, _('Preset')),
				...presets.map(([v, lbl]) => E('option', { 'value': v }, lbl))
			]);
			presetSel.addEventListener('change', () => {
				if (presetSel.value !== '__') {
					dnsState[stateKey] = presetSel.value;
					inp.value = presetSel.value;
				}
				presetSel.value = '__';
			});

			return E('div', { 'class': 'xr-dns-tile' }, [
				E('div', { 'class': 'xr-row', 'style': 'justify-content:space-between; gap:6px; flex-wrap:nowrap;' }, [
					E('span', { 'style': 'font-size:12px; font-weight:600; white-space:nowrap;' }, title),
					presetSel
				]),
				inp
			]);
		};

		let ecsInput = E('input', Object.assign({
			'type': 'text',
			'class': 'cbi-input-text',
			'style': 'width:260px; max-width:100%; font-size:12.5px;',
			'placeholder': _('Empty = Auto WAN IPv4; "off" = Disable'),
			'value': dnsState.client_subnet
		}, isGlobalMode ? { 'disabled': '' } : {}));
		ecsInput.addEventListener('input', () => { dnsState.client_subnet = ecsInput.value; });

		let grpDns = E('div', { 'class': 'xr-grp-box' }, [
			E('div', { 'class': 'xr-row', 'style': 'justify-content:space-between; gap:12px;' }, [
				E('span', { 'class': 'xr-grp-title' }, _('DNS Resolution')),
				E('div', { 'class': 'xr-row', 'style': 'gap:16px;' }, [
					mkToggleCell(dnsState.dns_redirect === '1', _('DNS Redirect'), _('Redirect LAN TCP & UDP port 53 DNS queries to the router DNS server via firewall.'), (v) => { dnsState.dns_redirect = v ? '1' : '0'; }),
					mkToggleCell(dnsState.proxy_dns_ipv4_only === '1', _('Proxy DNS IPv4 Only'), _('Force IPv4 on proxy DNS while keeping dual-stack on direct DNS (for IPv4-only proxy nodes).'), (v) => { dnsState.proxy_dns_ipv4_only = v ? '1' : '0'; })
				])
			]),
			E('div', { 'class': 'xr-grid-3c' }, [
				mkDnsTile(_('Direct DNS (ECS)'), 'direct_dns', _('Empty = Auto WAN DNS'), [
					['', _('Auto WAN DNS')],
					['223.5.5.5', 'Aliyun 223.5.5.5'],
					['https://223.5.5.5/dns-query', 'Aliyun DoH'],
					['119.29.29.29', 'DNSPod 119.29.29.29'],
					['https://1.12.12.12/dns-query', 'DNSPod DoH']
				]),
				mkDnsTile(_('Proxy DNS (No ECS)'), 'proxy_dns', 'https://1.1.1.1/dns-query', [
					['https://1.1.1.1/dns-query', 'Cloudflare DoH'],
					['https://8.8.8.8/dns-query', 'Google DoH'],
					['https://9.9.9.9/dns-query', 'Quad9 DoH'],
					['https://94.140.14.14/dns-query', 'AdGuard DoH']
				]),
				mkDnsTile(_('Fallback DNS (ECS)'), 'fallback_dns', 'https://8.8.8.8/dns-query', [
					['https://8.8.8.8/dns-query', _('Google DoH (Whitelist)')],
					['https://9.9.9.11/dns-query', _('Quad9 ECS (Whitelist)')],
					['223.5.5.5', _('Aliyun (Blacklist)')],
					['', _('WAN DNS (Blacklist)')]
				])
			]),
			E('div', { 'class': 'xr-row', 'style': 'gap:10px; align-items:center;' }, [
				E('span', { 'style': 'font-size:12px; opacity:0.75; white-space:nowrap;' }, _('Client Subnet (ECS)')),
				ecsInput,
				E('span', { 'style': 'flex:1; text-align:center; font-size:11.5px; opacity:0.72;' },
					_('Send client IP subnet to Direct/Fallback DNS for optimal CDN routing'))
			])
		]);

		/* Group 2: Static Hosts */
		let staticHostsArea = E('textarea', Object.assign({
			'class': 'cbi-input-textarea',
			'rows': 3,
			'style': 'width:100%; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12.5px;' + (dnsState.static_hosts_enabled === '1' ? '' : ' display:none;'),
			'placeholder': 'nas.home 192.168.8.10'
		}, isGlobalMode ? { 'disabled': '' } : {}), dnsState.staticHostsText);
		staticHostsArea.addEventListener('input', () => { dnsState.staticHostsText = staticHostsArea.value; });

		let grpStaticHosts = E('div', { 'class': 'xr-grp-box' }, [
			E('div', { 'class': 'xr-row', 'style': 'justify-content:space-between; gap:10px;' }, [
				E('div', { 'class': 'xr-row', 'style': 'gap:10px;' }, [
					E('span', { 'class': 'xr-grp-title' }, _('Static Hosts')),
					xr_ui.createSwitch(dnsState.static_hosts_enabled === '1', (v) => {
						dnsState.static_hosts_enabled = v ? '1' : '0';
						staticHostsArea.style.display = v ? '' : 'none';
					}, isGlobalMode)
				]),
				E('span', { 'style': 'flex:1; text-align:center; font-size:11.5px; opacity:0.72;' },
					_('One per line: domain ip (e.g. nas.home 192.168.8.10)'))
			]),
			staticHostsArea
		]);

		/* Group 3: FakeDNS */
		let fkV4Input = E('input', Object.assign({
			'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
			'placeholder': '198.18.0.0/15', 'value': dnsState.fakedns_pool_v4
		}, isGlobalMode ? { 'disabled': '' } : {}));
		fkV4Input.addEventListener('input', () => { dnsState.fakedns_pool_v4 = fkV4Input.value; });

		let fkV6Input = E('input', Object.assign({
			'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
			'placeholder': 'fc00::/18', 'value': dnsState.fakedns_pool_v6
		}, isGlobalMode ? { 'disabled': '' } : {}));
		fkV6Input.addEventListener('input', () => { dnsState.fakedns_pool_v6 = fkV6Input.value; });

		let fkSizeInput = E('input', Object.assign({
			'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
			'placeholder': '65535', 'value': dnsState.fakedns_pool_size
		}, isGlobalMode ? { 'disabled': '' } : {}));
		fkSizeInput.addEventListener('input', () => { dnsState.fakedns_pool_size = fkSizeInput.value; });

		let fkDomArea = E('textarea', Object.assign({
			'class': 'cbi-input-textarea', 'rows': 3,
			'style': 'width:100%; flex:1; min-height:76px; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12.5px;',
			'placeholder': 'example.com\nfull:a.example.com'
		}, isGlobalMode ? { 'disabled': '' } : {}), dnsState.fakednsDomainsText);
		fkDomArea.addEventListener('input', () => { dnsState.fakednsDomainsText = fkDomArea.value; });

		let fkGeoPicker = xr_ui.createGeoPicker({
			getValue: () => dnsState.fakednsGeoText,
			setValue: (v) => { dnsState.fakednsGeoText = v; },
			placeholder: _('e.g. geolocation-!cn, gfw'),
			groups: geositeGroups,
			quickList: ['geolocation-!cn', 'gfw', 'google', 'youtube', 'openai', 'github', 'telegram', 'netflix']
		});

		let fkBody = E('div', { 'style': 'display:' + (dnsState.fakedns_enabled === '1' ? 'flex' : 'none') + '; flex-direction:column; gap:10px;' }, [
			E('div', { 'class': 'xr-grid-3c' }, [
				E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('IPv4 Pool')), fkV4Input ]),
				E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('IPv6 Pool')), fkV6Input ]),
				E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Pool Size')), fkSizeInput ])
			]),
			E('div', { 'class': 'xr-grid-geo' }, [
				E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('FakeDNS GeoSite')), fkGeoPicker ]),
				E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('FakeDNS Custom Domains (Optional)')), fkDomArea ])
			])
		]);

		let fkTitleEl = E('span', { 'class': 'xr-grp-title' }, _('FakeDNS'));
		let grpFakeDns = E('div', { 'class': 'xr-grp-box' }, [
			E('div', { 'class': 'xr-row', 'style': 'justify-content:space-between; gap:10px;' }, [
				E('div', { 'class': 'xr-row', 'style': 'gap:10px;' }, [
					fkTitleEl,
					xr_ui.createSwitch(dnsState.fakedns_enabled === '1', (v) => {
						dnsState.fakedns_enabled = v ? '1' : '0';
						fkBody.style.display = v ? 'flex' : 'none';
					}, isGlobalMode)
				]),
				E('span', { 'style': 'flex:1; text-align:center; font-size:11.5px; opacity:0.72;' },
					_('Instantly return virtual IPs for matched proxy domains to reduce DNS latency'))
			]),
			fkBody
		]);

		/* Group 4: Transparent Proxy & Network */
		let protoSel = E('select', Object.assign({
			'class': 'cbi-input-select',
			'style': 'width:180px; height:30px; font-size:12.5px;'
		}, isGlobalMode ? { 'disabled': '' } : {}), [
			E('option', Object.assign({ 'value': 'tcp_udp' }, dnsState.proxy_protocol === 'tcp_udp' ? { 'selected': '' } : {}), _('TCP + UDP (Default)')),
			E('option', Object.assign({ 'value': 'tcp' }, dnsState.proxy_protocol === 'tcp' ? { 'selected': '' } : {}), _('TCP Only (UDP Direct in Kernel)'))
		]);
		protoSel.addEventListener('change', () => { dnsState.proxy_protocol = protoSel.value; });

		let grpNet = E('div', { 'class': 'xr-grp-box' }, [
			E('span', { 'class': 'xr-grp-title' }, _('Transparent Proxy & Network')),
			E('div', { 'class': 'xr-row', 'style': 'gap:18px; align-items:center;' }, [
				E('div', { 'class': 'xr-row', 'style': 'gap:8px; flex-wrap:nowrap;' }, [
					E('span', { 'style': 'font-size:12.5px; opacity:0.75; white-space:nowrap;' }, _('Protocol')),
					protoSel
				]),
				mkToggleCell(dnsState.ipv6_support === '1', _('IPv6 support'), _('Enable IPv6 transparent proxy and dual-stack DNS'), (v) => { dnsState.ipv6_support = v ? '1' : '0'; }),
				mkToggleCell(dnsState.proxy_router_output === '1', _('Proxy Router Local Traffic (OUTPUT)'), _('Disable on bypass-router setups if you only want to proxy LAN clients.'), (v) => { dnsState.proxy_router_output = v ? '1' : '0'; }),
				mkToggleCell(dnsState.auto_flush_ct === '1', _('Auto Flush Conntrack on Reload'), _('Run conntrack -F on reload so existing connections immediately follow updated rules.'), (v) => { dnsState.auto_flush_ct = v ? '1' : '0'; })
			])
		]);

		let saveDnsBtn = E('button', Object.assign({
			'type': 'button',
			'class': 'btn cbi-button cbi-button-save xr-btn-compact',
			'click': () => {
				/* Validate inputs */
				let dirParsed = parseDnsInput(dnsState.direct_dns, 'udp', 'local', null, null);
				if (!dirParsed) {
					xr_ui.showToast(_('Invalid Direct DNS address'), 'err');
					return;
				}
				let prxParsed = parseDnsInput(dnsState.proxy_dns, 'https', '1.1.1.1', null, '/dns-query');
				if (!prxParsed) {
					xr_ui.showToast(_('Invalid Proxy DNS address'), 'err');
					return;
				}
				let fbRaw = String(dnsState.fallback_dns || '').trim();
				let fbParsed = (!fbRaw || fbRaw === 'local' || fbRaw === 'wan')
					? { type: 'udp', server: 'local', server_port: null, path: null }
					: parseDnsInput(fbRaw, 'https', '8.8.8.8', null, '/dns-query');
				if (!fbParsed) {
					xr_ui.showToast(_('Invalid Fallback DNS address'), 'err');
					return;
				}
				let ecs = String(dnsState.client_subnet || '').trim();
				if (ecs && ecs.toLowerCase() !== 'off' && ecs.toLowerCase() !== 'auto' && !xr_ui.stubValidator.apply('ipaddr', ecs, [])) {
					xr_ui.showToast(_('Expecting: empty (auto), "off", or valid IPv4/IPv6 address'), 'err');
					return;
				}
				if (dnsState.fakedns_enabled === '1') {
					let p4 = String(dnsState.fakedns_pool_v4 || '').trim();
					let p6 = String(dnsState.fakedns_pool_v6 || '').trim();
					let psz = String(dnsState.fakedns_pool_size || '').trim();
					if (p4 && !xr_ui.stubValidator.apply('cidr4', p4, [])) {
						xr_ui.showToast(_('Invalid FakeDNS IPv4 Pool CIDR'), 'err');
						return;
					}
					if (p6 && !xr_ui.stubValidator.apply('cidr6', p6, [])) {
						xr_ui.showToast(_('Invalid FakeDNS IPv6 Pool CIDR'), 'err');
						return;
					}
					if (psz && (!/^\d+$/.test(psz) || parseInt(psz, 10) < 1 || parseInt(psz, 10) > 65535)) {
						xr_ui.showToast(_('FakeDNS Pool Size must be 1-65535'), 'err');
						return;
					}
				}

				saveDnsBtn.disabled = true;
				ensureSection('infra', 'xroute');
				ensureSection('dns', 'xroute');
				ensureSection('config', 'xroute');

				uci.set('xroute', 'infra', 'dns_redirect', dnsState.dns_redirect);
				uci.set('xroute', 'config', 'ipv6_support', dnsState.ipv6_support);
				uci.set('xroute', 'config', 'proxy_protocol', dnsState.proxy_protocol);
				uci.set('xroute', 'config', 'proxy_router_output', dnsState.proxy_router_output);
				uci.set('xroute', 'config', 'auto_flush_conntrack', dnsState.auto_flush_ct);

				let dirLbl = (dirParsed.server === 'local') ? 'Direct DNS (WAN ISP)' : ((dirParsed.server === '223.5.5.5' && dirParsed.type === 'udp') ? 'Direct DNS (Aliyun)' : ('Direct DNS (' + dirParsed.server + ')'));
				upsertDnsSection('preset_dns_direct', dirParsed, dirLbl, 'direct-out');

				let prxLbl = (prxParsed.server === '1.1.1.1' && prxParsed.type === 'https') ? 'Proxy DoH (Cloudflare)' : ('Proxy DNS (' + prxParsed.server + ')');
				upsertDnsSection('preset_dns_proxy', prxParsed, prxLbl, 'proxy-out');

				let fbLbl = (fbParsed.server === 'local') ? 'Fallback DNS (WAN ISP · ECS)' : ('Fallback DNS (' + fbParsed.server + ' · ECS)');
				upsertDnsSection('preset_dns_fallback', fbParsed, fbLbl, 'auto');
				uci.set('xroute', 'dns', 'default_server', 'preset_dns_fallback');

				if (!ecs || ecs.toLowerCase() === 'auto') {
					uci.set('xroute', 'dns', 'client_subnet_mode', 'auto');
					uci.unset('xroute', 'dns', 'client_subnet');
				} else if (ecs.toLowerCase() === 'off') {
					uci.set('xroute', 'dns', 'client_subnet_mode', 'off');
					uci.unset('xroute', 'dns', 'client_subnet');
				} else {
					uci.set('xroute', 'dns', 'client_subnet_mode', 'manual');
					uci.set('xroute', 'dns', 'client_subnet', ecs);
				}

				uci.set('xroute', 'dns', 'proxy_dns_ipv4_only', dnsState.proxy_dns_ipv4_only);
				uci.set('xroute', 'dns', 'static_hosts_enabled', dnsState.static_hosts_enabled);
				let shLines = splitLines(dnsState.staticHostsText);
				if (shLines.length) uci.set('xroute', 'dns', 'static_hosts', shLines);
				else uci.unset('xroute', 'dns', 'static_hosts');

				uci.set('xroute', 'dns', 'fakedns_enabled', dnsState.fakedns_enabled);
				if (String(dnsState.fakedns_pool_v4 || '').trim()) uci.set('xroute', 'dns', 'fakedns_pool_v4', dnsState.fakedns_pool_v4.trim());
				else uci.unset('xroute', 'dns', 'fakedns_pool_v4');
				if (String(dnsState.fakedns_pool_v6 || '').trim()) uci.set('xroute', 'dns', 'fakedns_pool_v6', dnsState.fakedns_pool_v6.trim());
				else uci.unset('xroute', 'dns', 'fakedns_pool_v6');
				if (String(dnsState.fakedns_pool_size || '').trim()) uci.set('xroute', 'dns', 'fakedns_pool_size', dnsState.fakedns_pool_size.trim());
				else uci.unset('xroute', 'dns', 'fakedns_pool_size');

				let fkGeoList = splitTokens(dnsState.fakednsGeoText).map((s) => s.startsWith('geosite:') ? s : ('geosite:' + s));
				let fkDomList = splitTokens(dnsState.fakednsDomainsText);
				let fkMerged = Array.from(new Set([...fkGeoList, ...fkDomList]));
				if (fkMerged.length) uci.set('xroute', 'dns', 'fakedns_domains', fkMerged);
				else uci.unset('xroute', 'dns', 'fakedns_domains');

				xr_ui.commitAndSmartReload().then((res) => {
					saveDnsBtn.disabled = false;
					xr_ui.showToast(_('DNS & Network settings saved') + xr_ui.applyModeHint(res && res.apply_mode), 'ok');
				}).catch((err) => {
					saveDnsBtn.disabled = false;
					xr_ui.showToast(String(err), 'err');
				});
			}
		}, isGlobalMode ? { 'disabled': '' } : {}), _('Save & Apply'));

		rootChildren.push(E('div', { 'class': 'xr-card', 'style': 'margin-bottom:14px; gap:12px; padding:14px 16px;' }, [
			E('div', { 'class': 'xr-card-head', 'style': 'padding-bottom:10px;' }, [
				E('span', {}, _('DNS & Network Settings')),
				saveDnsBtn
			]),
			grpDns,
			grpStaticHosts,
			grpFakeDns,
			grpNet
		]));

		/* === 3. Unified Categorized Routing Rules Card === */
		let ruleSearchVal = '';
		let showSysRules = false;
		let rulesBodyWrap = E('div', { 'style': 'display:flex; flex-direction:column; gap:12px;' });

		let reloadRulesFromUci = () => {
			uci.unload('xroute');
			return uci.load('xroute').then(() => {
				proxyNodes = xr_ui.getProxyNodesMap('xroute');
				nodeIds = Object.keys(proxyNodes);
				renderRulesSections();
			});
		};

		let openRuleModal = (rule, mode) => {
			let isNew = !rule;
			let rm = rule ? {
				mode: mode || classifyRule(rule.id),
				id: rule.id,
				label: rule.label,
				enabled: rule.enabled,
				engine: rule.engine,
				outbound: (rule.action === 'reject' || rule.outbound === 'block-out') ? 'block-out' : rule.outbound,
				dns_server: rule.dns_server || 'auto',
				dns_fallback: rule.dns_fallback || '0',
				expGeoText: (rule.dns_expected_geoip || []).join(','),
				domainsText: (rule.domains || []).join('\n'),
				geositeText: (rule.geosite || []).join(','),
				geoipText: (rule.geoip || []).join(','),
				cidrText: (rule.ip_cidr || []).join('\n'),
				portText: (rule.port || []).join(','),
				network: rule.network || '',
				protoText: (rule.protocol || []).join(','),
				subUrlsText: (rule.rule_list_url || []).join('\n'),
				localPath: rule.rule_list_path || '',
				datTagsText: (rule.rule_dat_tags || []).join(',')
			} : {
				mode: 'custom',
				id: '',
				label: '',
				enabled: '1',
				engine: 'xray',
				outbound: 'proxy-out',
				dns_server: 'auto',
				dns_fallback: '0',
				expGeoText: '',
				domainsText: '',
				geositeText: '',
				geoipText: '',
				cidrText: '',
				portText: '',
				network: '',
				protoText: '',
				subUrlsText: '',
				localPath: '',
				datTagsText: ''
			};

			let isCustomMode = (rm.mode === 'custom');
			let isGeoMode = (rm.mode === 'geodata');
			let origEngine = rule ? rule.engine : null;
			let showMore = (!isCustomMode && !isGeoMode);

			let modalTitle = isCustomMode
				? (rm.id ? _('Edit Custom Rule') : _('Add Custom Rule'))
				: (isGeoMode ? _('Edit GeoData Rule') : _('Edit System Rule'));

			let dynamicWrap = E('div', {});

			let renderModalBody = () => {
				let outboundOpts = [
					['proxy-out', _('Main Proxy')],
					['direct-out', _('Direct')],
					['block-out', _('Reject (Block)')],
					...(rm.engine !== 'nft' ? [['auto', _('Auto (Follow Fallback DNS)')]] : []),
					...nodeIds.map((id) => [id, proxyNodes[id]])
				];
				if (rm.engine === 'nft' && rm.outbound === 'auto')
					rm.outbound = 'proxy-out';

				let labelInput = E('input', {
					'type': 'text',
					'class': 'cbi-input-text',
					'style': 'width:100%;',
					'placeholder': _('e.g. My Direct Sites'),
					'value': rm.label
				});
				labelInput.addEventListener('input', () => { rm.label = labelInput.value; });

				let outSel = E('select', { 'class': 'cbi-input-select', 'style': 'width:100%;' },
					outboundOpts.map(([v, lbl]) => E('option', Object.assign({ 'value': v }, rm.outbound === v ? { 'selected': '' } : {}), lbl)));
				outSel.addEventListener('change', () => { rm.outbound = outSel.value; });

				let engField = null;
				if (isCustomMode) {
					let engSel = E('select', { 'class': 'cbi-input-select', 'style': 'width:100%;' }, [
						E('option', Object.assign({ 'value': 'xray' }, rm.engine === 'xray' ? { 'selected': '' } : {}), 'XRAY (' + _('Domain / Proto') + ')'),
						E('option', Object.assign({ 'value': 'nft' }, rm.engine === 'nft' ? { 'selected': '' } : {}), 'NFT (' + _('GeoIP / IP / Port') + ')')
					]);
					engSel.addEventListener('change', () => {
						rm.engine = engSel.value;
						if (rm.engine === 'nft' && rm.outbound === 'auto')
							rm.outbound = 'proxy-out';
						renderModalBody();
					});
					engField = E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Engine')), engSel ]);
				}

				/* Section 1: Basic Settings */
				let secBasic = E('div', { 'class': 'xr-modal-sec' }, [
					E('div', { 'class': 'xr-modal-sec-title' }, [
						E('span', {}, _('Basic Settings')),
						E('div', { 'class': 'xr-row', 'style': 'gap:6px; font-weight:500; color:inherit;' }, [
							E('span', { 'style': 'font-size:12px;' }, _('Enable')),
							xr_ui.createSwitch(rm.enabled === '1', (v) => { rm.enabled = v ? '1' : '0'; })
						])
					]),
					E('div', { 'class': isCustomMode ? 'xr-grid-3c' : 'xr-grid-2c' }, [
						E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Rule Name')), labelInput ]),
						engField,
						E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Policy / Outbound')), outSel ])
					].filter(Boolean))
				]);

				/* Section 2: Match Conditions (strictly separated by Engine + Mode) */
				let secMatch;
				if (rm.engine === 'nft') {
					let cidrTa = E('textarea', {
						'class': 'cbi-input-textarea', 'rows': 4,
						'style': 'width:100%; flex:1; min-height:92px; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12.5px;',
						'placeholder': '1.1.1.1\n192.168.0.0/16'
					}, rm.cidrText);
					cidrTa.addEventListener('input', () => { rm.cidrText = cidrTa.value; });

					secMatch = E('div', { 'class': 'xr-modal-sec' }, [
						E('div', { 'class': 'xr-modal-sec-title' }, [
							E('span', {}, _('NFT Match (GeoIP / Custom IP)')),
							E('span', { 'style': 'font-size:11px; opacity:0.65; font-weight:400; color:inherit;' }, _('Kernel IP routing via GeoIP tags & custom IP/CIDR'))
						]),
						E('div', { 'class': 'xr-grid-geo' }, [
							E('div', { 'class': 'xr-field' }, [
								E('span', { 'class': 'xr-field-lbl' }, _('GeoIP')),
								xr_ui.createGeoPicker({
									getValue: () => rm.geoipText,
									setValue: (v) => { rm.geoipText = v; },
									placeholder: _('Comma-separated tags, e.g. cn,telegram,private'),
									groups: geoipGroups,
									quickList: geoipQuick
								})
							]),
							E('div', { 'class': 'xr-field' }, [
								E('span', { 'class': 'xr-field-lbl' }, _('Target IP / CIDR')),
								cidrTa
							])
						])
					]);
				} else if (isGeoMode) {
					secMatch = E('div', { 'class': 'xr-modal-sec' }, [
						E('div', { 'class': 'xr-modal-sec-title' }, [
							E('span', {}, _('XRAY GeoSite Tags')),
							E('span', { 'style': 'font-size:11px; opacity:0.65; font-weight:400; color:inherit;' }, _('GeoSite tags only; put custom domains in Custom Rules'))
						]),
						xr_ui.createGeoPicker({
							getValue: () => rm.geositeText,
							setValue: (v) => { rm.geositeText = v; },
							placeholder: _('Comma-separated tags, e.g. google,gfw,cn'),
							groups: geositeGroups,
							quickList: geositeQuick
						})
					]);
				} else {
					let domTa = E('textarea', {
						'class': 'cbi-input-textarea', 'rows': isCustomMode ? 5 : 4,
						'style': 'width:100%; min-height:' + (isCustomMode ? '115px' : '90px') + '; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12.5px;',
						'placeholder': isCustomMode ? 'example.com\nfull:sub.example.com' : 'dns.alidns.com'
					}, rm.domainsText);
					domTa.addEventListener('input', () => { rm.domainsText = domTa.value; });

					let cidrTa = E('textarea', {
						'class': 'cbi-input-textarea', 'rows': isCustomMode ? 5 : 4,
						'style': 'width:100%; min-height:' + (isCustomMode ? '115px' : '90px') + '; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12.5px;',
						'placeholder': '1.1.1.1\n192.168.0.0/16'
					}, rm.cidrText);
					cidrTa.addEventListener('input', () => { rm.cidrText = cidrTa.value; });

					secMatch = E('div', { 'class': 'xr-modal-sec' }, [
						E('div', { 'class': 'xr-modal-sec-title' }, [
							E('span', {}, isCustomMode ? _('XRAY Manual Match') : _('XRAY Match Conditions')),
							isCustomMode ? E('span', { 'style': 'font-size:11px; opacity:0.65; font-weight:400; color:inherit;' }, _('One per line or comma-separated; supports full: / domain:')) : ''
						]),
						E('div', { 'class': 'xr-grid-2c' }, [
							E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Custom Domains')), domTa ]),
							E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Target IP / CIDR')), cidrTa ])
						])
					]);
				}

				/* Collapsible More Options toggle for Custom & GeoData XRAY */
				let moreToggle = null;
				if (isCustomMode || (isGeoMode && rm.engine === 'xray')) {
					let lbl = isCustomMode
						? (rm.engine === 'nft' ? _('More Options (Port / Network)') : _('More Options (Port / Protocol / DNS)'))
						: _('Advanced & DNS Fallback Settings');
					moreToggle = E('div', { 'style': 'margin:6px 0 8px;' }, [
						E('button', {
							'type': 'button',
							'class': 'btn cbi-button cbi-button-neutral xr-btn-compact',
							'click': () => {
								showMore = !showMore;
								renderModalBody();
							}
						}, (showMore ? '▼ ' : '▶ ') + lbl)
					]);
				}

				/* Port / Network / Protocol (and optional custom rule subscription/local file for XRAY) */
				let secPortProto = null;
				if (showMore && !isGeoMode) {
					let portInput = E('input', {
						'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
						'placeholder': '443, 853, 0-65535', 'value': rm.portText
					});
					portInput.addEventListener('input', () => { rm.portText = portInput.value; });

					let netSel = E('select', { 'class': 'cbi-input-select', 'style': 'width:100%;' }, [
						['', 'TCP + UDP'], ['tcp', 'TCP'], ['udp', 'UDP']
					].map(([v, l]) => E('option', Object.assign({ 'value': v }, rm.network === v ? { 'selected': '' } : {}), l)));
					netSel.addEventListener('change', () => { rm.network = netSel.value; });

					let protoField = null;
					let subExtra = null;
					if (rm.engine === 'xray') {
						let protoInput = E('input', {
							'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
							'placeholder': 'http, tls, quic, bittorrent', 'value': rm.protoText
						});
						protoInput.addEventListener('input', () => { rm.protoText = protoInput.value; });
						protoField = E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Sniffed Protocol')), protoInput ]);

						let subTa = E('textarea', {
							'class': 'cbi-input-textarea', 'rows': 2,
							'style': 'width:100%; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12px;',
							'placeholder': 'https://example.com/rules.list'
						}, rm.subUrlsText);
						subTa.addEventListener('input', () => { rm.subUrlsText = subTa.value; });

						let localPathInput = E('input', {
							'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
							'placeholder': '/etc/xroute/ruleset/custom.list', 'value': rm.localPath
						});
						localPathInput.addEventListener('input', () => { rm.localPath = localPathInput.value; });

						let datTagsInput = E('input', {
							'type': 'text', 'class': 'cbi-input-text', 'style': 'width:100%;',
							'placeholder': 'cn, geosite:ads', 'value': rm.datTagsText
						});
						datTagsInput.addEventListener('input', () => { rm.datTagsText = datTagsInput.value; });

						subExtra = E('div', { 'style': 'margin-top:9px; display:flex; flex-direction:column; gap:8px;' }, [
							E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Custom Rule Subscription (URL)')), subTa ]),
							E('div', { 'class': 'xr-grid-2c' }, [
								E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Local Rule File')), localPathInput ]),
								E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Local .dat Tags')), datTagsInput ])
							])
						]);
					}

					secPortProto = E('div', { 'class': 'xr-modal-sec' }, [
						E('div', { 'class': 'xr-modal-sec-title' }, [ E('span', {}, _('Port & Protocol (Optional)')) ]),
						E('div', { 'class': rm.engine === 'xray' ? 'xr-grid-3c' : 'xr-grid-2c' }, [
							E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Target Port')), portInput ]),
							E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('Network')), netSel ]),
							protoField
						].filter(Boolean)),
						subExtra
					].filter(Boolean));
				}

				/* DNS Routing Section (XRAY only) */
				let secDns = null;
				if (showMore && rm.engine === 'xray') {
					let dnsSel = E('select', { 'class': 'cbi-input-select', 'style': 'width:100%;' }, [
						['auto', _('Auto (Follow Outbound)')],
						['preset_dns_direct', _('Direct DNS (with ECS)')],
						['preset_dns_proxy', _('Proxy DNS (No ECS)')],
						['preset_dns_fallback', _('Fallback DNS (with ECS)')],
						['default-dns', _('ISP WAN DNS (with ECS)')],
						['reject', _('Reject DNS (NXDOMAIN)')],
						['none', _('Skip DNS')]
					].map(([v, l]) => E('option', Object.assign({ 'value': v }, rm.dns_server === v ? { 'selected': '' } : {}), l)));
					dnsSel.addEventListener('change', () => { rm.dns_server = dnsSel.value; });

					let expInput = E('input', {
						'type': 'text', 'class': 'cbi-input-text', 'style': 'flex:1; min-width:100px;',
						'placeholder': 'cn,private', 'value': rm.expGeoText
					});
					expInput.addEventListener('input', () => { rm.expGeoText = expInput.value; });

					let expQuickSel = E('select', { 'class': 'cbi-input-select', 'style': 'width:110px; flex-shrink:0;' }, [
						E('option', { 'value': '' }, '+ ' + _('Add')),
						...['cn', 'private', 'hk', 'tw', 'jp', 'sg', 'us', 'ir', 'ru', 'tr', 'id', 'vn', 'by'].map((g) => E('option', { 'value': g }, g))
					]);
					expQuickSel.addEventListener('change', () => {
						if (expQuickSel.value) {
							let arr = splitTokens(rm.expGeoText);
							if (!arr.includes(expQuickSel.value))
								arr.push(expQuickSel.value);
							rm.expGeoText = arr.join(',');
							expInput.value = rm.expGeoText;
						}
						expQuickSel.value = '';
					});

					secDns = E('div', { 'class': 'xr-modal-sec' }, [
						E('div', { 'class': 'xr-modal-sec-title' }, [
							E('span', {}, _('DNS Routing')),
							E('div', { 'class': 'xr-row', 'style': 'gap:6px; font-weight:500; color:inherit;' }, [
								E('span', { 'style': 'font-size:12px;' }, _('Anti-pollution DNS fallback')),
								xr_ui.createSwitch(rm.dns_fallback === '1', (v) => { rm.dns_fallback = v ? '1' : '0'; })
							])
						]),
						E('div', { 'class': 'xr-grid-2c' }, [
							E('div', { 'class': 'xr-field' }, [ E('span', { 'class': 'xr-field-lbl' }, _('DNS')), dnsSel ]),
							E('div', { 'class': 'xr-field' }, [
								E('span', { 'class': 'xr-field-lbl' }, _('Expected GeoIP (Fallback)')),
								E('div', { 'class': 'xr-row', 'style': 'flex-wrap:nowrap; gap:6px;' }, [ expQuickSel, expInput ])
							])
						])
					]);
				}

				dom.content(dynamicWrap, [
					secBasic,
					secMatch,
					moreToggle,
					secPortProto,
					secDns
				].filter(Boolean));
			};

			renderModalBody();

			let saveBtn = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-save',
				'click': () => {
					let autoLbl = String(rm.label || '').trim();
					if (!autoLbl) {
						if (rm.outbound === 'direct-out') autoLbl = _('Custom Direct');
						else if (rm.outbound === 'block-out') autoLbl = _('Custom Block');
						else if (rm.outbound === 'proxy-out' || rm.outbound === 'auto') autoLbl = _('Custom Proxy');
						else autoLbl = _('Dedicated Node Rule');
					}
					if (rm.engine === 'nft' && rm.outbound === 'auto') {
						xr_ui.showToast(_('NFT engine rules cannot use "Auto (Follow Fallback DNS)". Please select Direct, Main Proxy, Reject, or a specific node.'), 'err');
						return;
					}

					saveBtn.disabled = true;
					let secId = rm.id;
					if (isNew) {
						do {
							secId = 'rule_' + xr.generateRand('hex', 4);
						} while (uci.get('xroute', secId));
						uci.add('xroute', 'routing_rule', secId);
					}
					if (isNew || (isCustomMode && origEngine !== rm.engine)) {
						let anchors = (rm.engine === 'nft')
							? ['rule_nft_proxy_ip', 'rule_nft_direct_ip', 'rule_xray_ads']
							: ['rule_xray_ads', 'rule_xray_proxy_dom', 'rule_xray_direct_dom', 'rule_xray_final'];
						for (let an of anchors) {
							if (uci.get('xroute', an)) {
								uci.move('xroute', secId, an, false);
								break;
							}
						}
					}

					uci.set('xroute', secId, 'label', autoLbl);
					uci.set('xroute', secId, 'enabled', rm.enabled);
					uci.set('xroute', secId, 'engine', rm.engine);
					if (rm.outbound === 'block-out') {
						uci.set('xroute', secId, 'action', 'reject');
						uci.set('xroute', secId, 'outbound', 'block-out');
					} else {
						uci.set('xroute', secId, 'action', 'route');
						uci.set('xroute', secId, 'outbound', rm.outbound || 'proxy-out');
					}

					if (rm.engine === 'xray' && rm.dns_server && rm.dns_server !== 'auto')
						uci.set('xroute', secId, 'dns_server', rm.dns_server);
					else
						uci.unset('xroute', secId, 'dns_server');

					if (rm.engine === 'xray')
						uci.set('xroute', secId, 'dns_fallback', rm.dns_fallback || '0');
					else
						uci.unset('xroute', secId, 'dns_fallback');

					let setOrUnsetList = (opt, arr) => {
						if (arr && arr.length) uci.set('xroute', secId, opt, arr);
						else uci.unset('xroute', secId, opt);
					};

					setOrUnsetList('dns_expected_geoip', rm.engine === 'xray' ? splitTokens(rm.expGeoText) : []);
					setOrUnsetList('domains', rm.engine === 'xray' ? splitTokens(rm.domainsText) : []);
					setOrUnsetList('geosite', rm.engine === 'xray' ? splitTokens(rm.geositeText) : []);
					setOrUnsetList('geoip', splitTokens(rm.geoipText));
					setOrUnsetList('ip_cidr', splitTokens(rm.cidrText));
					setOrUnsetList('port', splitTokens(rm.portText).map((p) => p.replace(/:/g, '-')));
					if (rm.network) uci.set('xroute', secId, 'network', rm.network);
					else uci.unset('xroute', secId, 'network');
					setOrUnsetList('protocol', rm.engine === 'xray' ? splitTokens(rm.protoText) : []);
					setOrUnsetList('rule_list_url', rm.engine === 'xray' ? splitLines(rm.subUrlsText) : []);
					if (rm.engine === 'xray' && String(rm.localPath || '').trim())
						uci.set('xroute', secId, 'rule_list_path', rm.localPath.trim());
					else
						uci.unset('xroute', secId, 'rule_list_path');
					setOrUnsetList('rule_dat_tags', rm.engine === 'xray' ? splitTokens(rm.datTagsText) : []);

					/* Clean up legacy split fields */
					['domain', 'domain_suffix', 'domain_keyword', 'domain_regex', 'port_range', 'ip_is_private'].forEach((k) => {
						uci.unset('xroute', secId, k);
					});

					xr_ui.commitAndSmartReload().then((res) => {
						ui.hideModal();
						xr_ui.showToast(_('Routing rule saved') + xr_ui.applyModeHint(res && res.apply_mode), 'ok');
						return reloadRulesFromUci();
					}).catch((err) => {
						saveBtn.disabled = false;
						xr_ui.showToast(String(err), 'err');
					});
				}
			}, _('Save & Apply'));

			let modalEl = ui.showModal(modalTitle, [
				dynamicWrap,
				E('div', { 'class': 'right', 'style': 'margin-top:12px; display:flex; gap:8px; justify-content:flex-end;' }, [
					E('button', { 'type': 'button', 'class': 'btn', 'click': ui.hideModal }, _('Cancel')),
					saveBtn
				])
			]);
			if (modalEl) {
				modalEl.style.maxWidth = '820px';
				modalEl.style.width = '94vw';
			}
		};

		let renderRuleRow = (r, mode) => {
			let isPreset = /^rule_(nft|xray)_/.test(r.id);
			let allConds = [
				...r.geosite.map((x) => 'geosite:' + x),
				...r.domains,
				...r.geoip.map((x) => 'geoip:' + x),
				...r.ip_cidr,
				...r.port.map((x) => 'port:' + x),
				...r.protocol.map((x) => 'proto:' + x),
				...(r.rule_list_url.length ? ['sub:' + r.rule_list_url.length] : []),
				...(r.rule_list_path ? ['file:' + r.rule_list_path.split('/').pop()] : [])
			];
			let sum = allConds.slice(0, 4).join(', ') + (allConds.length > 4 ? (' (+' + (allConds.length - 4) + ')') : '');
			let isRej = (r.action === 'reject' || r.outbound === 'block-out');
			let outTxt = isRej
				? _('Reject (Block)')
				: (r.outbound === 'direct-out'
					? _('Direct')
					: (r.outbound === 'proxy-out'
						? _('Main Proxy')
						: (r.outbound === 'auto'
							? _('Auto')
							: (proxyNodes[r.outbound] || r.outbound))));
			let outCls = isRej
				? 'xr-badge-err'
				: (r.outbound === 'direct-out'
					? 'xr-badge-ok'
					: (r.outbound === 'proxy-out'
						? 'xr-badge-info'
						: (r.outbound === 'auto' ? 'xr-badge-muted' : 'xr-badge-purple')));

			let trEl;
			let sw = xr_ui.createSwitch(r.enabled === '1', (v, btn) => {
				btn.disabled = true;
				uci.set('xroute', r.id, 'enabled', v ? '1' : '0');
				xr_ui.commitAndSmartReload().then((res) => {
					r.enabled = v ? '1' : '0';
					btn.disabled = false;
					if (trEl)
						trEl.className = v ? '' : 'disabled-row';
					xr_ui.showToast((v ? _('Rule enabled') : _('Rule disabled')) + xr_ui.applyModeHint(res && res.apply_mode), 'ok');
					if (mode === 'system')
						renderRulesSections();
				}).catch((err) => {
					btn.disabled = false;
					btn._setChecked(!v);
					xr_ui.showToast(String(err), 'err');
				});
			}, isGlobalMode);

			let actions = [
				E('button', Object.assign({
					'type': 'button',
					'class': 'btn cbi-button cbi-button-neutral xr-btn-compact',
					'click': () => openRuleModal(r, mode)
				}, isGlobalMode ? { 'disabled': '' } : {}), _('Edit'))
			];
			if (!isPreset) {
				actions.push(E('button', Object.assign({
					'type': 'button',
					'class': 'btn cbi-button cbi-button-remove xr-btn-compact',
					'style': 'margin-left:4px;',
					'click': () => {
						uci.remove('xroute', r.id);
						xr_ui.commitAndSmartReload().then((res) => {
							xr_ui.showToast(_('Rule deleted') + xr_ui.applyModeHint(res && res.apply_mode), 'ok');
							return reloadRulesFromUci();
						}).catch((err) => xr_ui.showToast(String(err), 'err'));
					}
				}, isGlobalMode ? { 'disabled': '' } : {}), _('Delete')));
			}

			trEl = E('tr', { 'class': r.enabled !== '1' ? 'disabled-row' : '' }, [
				E('td', { 'style': 'font-weight:500; white-space:nowrap;' }, [
					E('span', { 'class': 'xr-proto' + (r.engine === 'nft' ? ' xr-proto-nft' : '') }, r.engine === 'nft' ? 'NFT' : 'XRAY'),
					' ',
					E('span', {}, xr_ui.translateRuleLabel(r.label))
				]),
				E('td', {}, [ sw ]),
				E('td', { 'style': 'max-width:340px;' }, [
					E('div', {
						'style': 'overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:ui-monospace, SFMono-Regular, Consolas, Monaco, monospace; font-size:12px; opacity:0.82;',
						'title': allConds.join(', ') || '-'
					}, sum || '-')
				]),
				E('td', {}, [ E('span', { 'class': 'xr-badge ' + outCls }, outTxt) ]),
				E('td', { 'style': 'white-space:nowrap;' }, actions)
			]);
			return trEl;
		};

		let renderRuleTable = (rows, mode, emptyTxt) => {
			return E('div', { 'class': 'xr-tbl-wrap' }, [
				E('table', { 'class': 'xr-tbl' }, [
					E('thead', {}, E('tr', {}, [
						E('th', {}, _('Rule')),
						E('th', { 'style': 'width:64px;' }, _('Enable')),
						E('th', {}, _('Match')),
						E('th', { 'style': 'width:140px;' }, _('Policy / Outbound')),
						E('th', { 'style': 'width:128px;' }, _('Actions'))
					])),
					E('tbody', {}, rows.length
						? rows.map((r) => renderRuleRow(r, mode))
						: [E('tr', {}, E('td', { 'colspan': 5, 'style': 'text-align:center; padding:22px 12px; opacity:0.65;' }, emptyTxt))])
				])
			]);
		};

		let renderRulesSections = () => {
			let allRules = readAllRules();
			let rq = ruleSearchVal.trim().toLowerCase();
			let matchSearch = (r) => {
				if (!rq) return true;
				let hay = [
					xr_ui.translateRuleLabel(r.label), r.label,
					...r.geosite, ...r.domains, ...r.geoip, ...r.ip_cidr, ...r.port
				].join(' ').toLowerCase();
				return hay.includes(rq);
			};

			let customRules = [], geoRules = [], sysRules = [];
			allRules.forEach((r) => {
				if (!matchSearch(r)) return;
				let cat = classifyRule(r.id);
				if (cat === 'custom') customRules.push(r);
				else if (cat === 'geodata') geoRules.push(r);
				else sysRules.push(r);
			});

			let sysAllCnt = allRules.filter((r) => classifyRule(r.id) === 'system').length;
			let sysOnCnt = allRules.filter((r) => classifyRule(r.id) === 'system' && r.enabled === '1').length;
			let sysExpanded = showSysRules || (!!rq && sysRules.length > 0);

			dom.content(rulesBodyWrap, [
				/* 1. Custom Rules */
				E('div', { 'style': 'display:flex; flex-direction:column; gap:6px;' }, [
					E('div', { 'class': 'xr-subsec-head' }, [
						E('div', { 'class': 'xr-row', 'style': 'gap:8px;' }, [
							E('span', { 'style': 'font-size:12.5px; font-weight:600;' }, _('1. Custom Rules')),
							E('span', { 'style': 'font-size:11.5px; opacity:0.65;' }, _('Top Priority · Persistent'))
						])
					]),
					renderRuleTable(customRules, 'custom', _('No custom rules yet. Click Add or quick-assign from DNS Logs.'))
				]),
				/* 2. Region GeoData */
				E('div', { 'style': 'display:flex; flex-direction:column; gap:6px;' }, [
					E('div', { 'class': 'xr-subsec-head' }, [
						E('div', { 'class': 'xr-row', 'style': 'gap:8px;' }, [
							E('span', { 'style': 'font-size:12.5px; font-weight:600;' }, _('2. Region GeoData')),
							E('span', { 'style': 'font-size:11.5px; opacity:0.65;' }, _('Pure GeoSite/GeoIP · Auto by Region'))
						])
					]),
					renderRuleTable(geoRules, 'geodata', _('No matching GeoData rules'))
				]),
				/* 3. System Protection & Fallback (collapsed by default) */
				E('div', { 'style': 'display:flex; flex-direction:column; gap:6px;' }, [
					E('div', {
						'class': 'xr-subsec-head',
						'style': 'cursor:pointer; user-select:none;',
						'click': () => {
							showSysRules = !showSysRules;
							renderRulesSections();
						}
					}, [
						E('div', { 'class': 'xr-row', 'style': 'gap:8px;' }, [
							E('span', { 'style': 'font-size:12.5px; font-weight:600;' }, (sysExpanded ? '▼ ' : '▶ ') + _('3. System Protection & Fallback')),
							E('span', { 'style': 'font-size:11.5px; opacity:0.65;' }, _('%d / %d active').format(sysOnCnt, sysAllCnt))
						]),
						E('span', { 'style': 'font-size:12px; opacity:0.7;' }, sysExpanded ? _('Collapse') : _('Expand'))
					]),
					sysExpanded ? renderRuleTable(sysRules, 'system', _('No matching system rules')) : ''
				])
			]);
		};

		let ruleSearchInput = E('input', {
			'type': 'search',
			'class': 'cbi-input-text',
			'style': 'width:220px; font-size:12.5px; height:28px; padding:2px 8px;',
			'placeholder': _('Search rules, domains, GeoSite...')
		});
		ruleSearchInput.addEventListener('input', () => {
			ruleSearchVal = ruleSearchInput.value;
			renderRulesSections();
		});

		let updateRuleSubBtn = E('button', Object.assign({
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral xr-btn-compact',
			'click': () => {
				updateRuleSubBtn.disabled = true;
				xr_ui.callUpdateRuleSubs().then((r) => {
					if (r && r.total === 0)
						xr_ui.showToast(_('No enabled custom rule subscription URLs configured.'), 'ok');
					else if (r && r.ok)
						xr_ui.showToast(_('Updated %d rule subscription(s).').format(r.updated || 0), 'ok');
					else
						xr_ui.showToast(_('Rule subscriptions updated: %d, failed: %d.').format(r?.updated || 0, r?.failed || 0), 'err');
				}).catch((e) => {
					xr_ui.showToast(_('Failed to update rule subscriptions: %s').format(e.message || e), 'err');
				}).finally(() => {
					updateRuleSubBtn.disabled = false;
				});
			}
		}, isGlobalMode ? { 'disabled': '' } : {}), _('Update Rule Subscriptions'));

		let addCustomBtn = E('button', Object.assign({
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action xr-btn-compact',
			'click': () => openRuleModal(null, 'custom')
		}, isGlobalMode ? { 'disabled': '' } : {}), '+ ' + _('Add Custom Rule'));

		renderRulesSections();

		rootChildren.push(E('div', { 'class': 'xr-card', 'style': 'gap:12px; padding:14px 16px;' }, [
			E('div', { 'class': 'xr-card-head', 'style': 'padding-bottom:10px; flex-wrap:wrap; gap:10px;' }, [
				E('div', { 'class': 'xr-row', 'style': 'gap:10px;' }, [
					E('span', {}, _('Routing Rules')),
					E('span', { 'style': 'font-size:11.5px; font-weight:400; opacity:0.72;' }, _('Priority: Custom → GeoData → System'))
				]),
				E('div', { 'class': 'xr-row', 'style': 'gap:8px; flex-wrap:wrap;' }, [
					ruleSearchInput,
					!isGlobalMode ? updateRuleSubBtn : '',
					addCustomBtn
				])
			]),
			rulesBodyWrap
		]));

		return E('div', {}, rootChildren);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
