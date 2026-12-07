/*
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * Copyright (C) 2022-2026 ImmortalWrt.org / HomeProxy-For-Xray
 */

'use strict';
'require dom';
'require form';
'require uci';
'require ui';
'require view';

'require homeproxy as hp';
'require homeproxy_ui as hp_ui';

function setupFreeLabelAdd(section, idPrefix, placeholder, onAfterAdd) {
	section.renderSectionAdd = function(extra_class) {
		if (!this.addremove)
			return E([]);
		let createEl = E('div', { 'class': 'cbi-section-create' });
		if (extra_class != null)
			createEl.classList.add(extra_class);
		let btnTitle = this.titleFn('addbtntitle');
		let nameEl = E('input', {
			'type': 'text',
			'class': 'cbi-section-create-name',
			'placeholder': placeholder || '',
			'disabled': this.map.readonly || null
		});
		let doAdd = ui.createHandlerFn(this, (ev) => {
			let val = nameEl.value;
			nameEl.value = '';
			return this.handleAdd(ev, val);
		});
		nameEl.addEventListener('keydown', (ev) => {
			if (ev.key === 'Enter' && !this.map.readonly) {
				ev.preventDefault();
				doAdd(ev);
			}
		});
		dom.append(createEl, [
			E('div', {}, nameEl),
			E('button', {
				'class': 'cbi-button cbi-button-add',
				'title': btnTitle || _('Add'),
				'click': doAdd,
				'disabled': this.map.readonly || null
			}, [ btnTitle || _('Add') ])
		]);
		return createEl;
	};
	section.handleAdd = function(ev, rawLabel) {
		let configName = this.uciconfig || this.map.config;
		let secId;
		do {
			secId = idPrefix + hp.generateRand('hex', 4);
		} while (this.map.data.get(configName, secId));
		let section_id = this.map.data.add(configName, this.sectiontype, secId);
		this.map.data.set(configName, section_id, 'enabled', '1');
		this.map.data.set(configName, section_id, 'engine', 'xray');
		let lbl = String(rawLabel || '').trim();
		if (lbl)
			this.map.data.set(configName, section_id, 'label', lbl);
		if (typeof onAfterAdd === 'function')
			onAfterAdd.call(this, configName, section_id);
		let mapNode = this.getPreviousModalMap();
		let prevMap = mapNode ? dom.findClassInstance(mapNode) : this.map;
		prevMap.addedSection = section_id;
		return this.renderMoreOptionsModal(section_id);
	};
}

function formatDnsSection(sec) {
	if (!sec || !sec.server)
		return null;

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
	if (!str)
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

function upsertDnsSection(data, secId, parsed, label, outbound) {
	if (!parsed)
		return;
	if (!uci.get(data, secId))
		uci.add('homeproxy', 'dns_server', secId);
	uci.set(data, secId, 'label', label);
	uci.set(data, secId, 'enabled', '1');
	uci.set(data, secId, 'type', parsed.type);
	uci.set(data, secId, 'server', parsed.server);
	if (parsed.server_port)
		uci.set(data, secId, 'server_port', parsed.server_port);
	else
		uci.unset(data, secId, 'server_port');
	if (parsed.path)
		uci.set(data, secId, 'path', parsed.path);
	else
		uci.unset(data, secId, 'path');
	if (outbound)
		uci.set(data, secId, 'outbound', outbound);
}

function ensureDnsSection(data) {
	if (!uci.get(data, 'dns'))
		uci.add('homeproxy', 'homeproxy', 'dns');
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
		hp_ui.injectModalStyles();
		let m, s, o;
		let features = data[1];
		let modeStatus = data[2] || {};
		let isGlobalMode = (modeStatus.effective_mode === 'global');
		let proxy_nodes = hp_ui.getProxyNodesMap(data[0]);

		m = new form.Map('homeproxy', _('Routing Settings'));
		if (isGlobalMode)
			m.readonly = true;

		/* 1. DNS & Transparent Proxy Settings (DNS / FakeDNS / Advanced) */
		s = m.section(form.NamedSection, 'config', 'homeproxy', _('DNS & Transparent Proxy'));
		s.tab('dns', _('DNS Settings'));
		s.tab('fakedns', _('FakeDNS'));
		s.tab('advanced', _('Advanced Settings'));

		/* DNS Settings tab */
		o = s.taboption('dns', form.Flag, '_dns_redirect', _('DNS Redirect'),
			_('Redirect LAN TCP & UDP port 53 DNS queries to the router DNS server via firewall.'));
		o.cfgvalue = function() {
			let v = uci.get(data[0], 'infra', 'dns_redirect');
			return (v == null || v === '') ? '1' : v;
		};
		o.write = function(section_id, formvalue) {
			uci.set(data[0], 'infra', 'dns_redirect', formvalue || '0');
		};
		o.remove = function() {};
		o.default = o.enabled;
		o.rmempty = false;

		o = s.taboption('dns', form.Value, '_direct_dns', _('Direct DNS (with ECS)'),
			_('DNS for direct domains and node hostnames. Carries ECS when enabled; leave empty to use the ISP WAN DNS automatically.'));
		o.value('', _('Auto (Use ISP WAN DNS)'));
		o.value('223.5.5.5', _('Aliyun DNS UDP (223.5.5.5 · ECS)'));
		o.value('https://223.5.5.5/dns-query', _('Aliyun DoH (https://223.5.5.5/dns-query · ECS)'));
		o.value('119.29.29.29', _('DNSPod UDP (119.29.29.29 · ECS)'));
		o.value('https://1.12.12.12/dns-query', _('DNSPod DoH (https://1.12.12.12/dns-query · ECS)'));
		o.value('180.76.76.76', _('Baidu DNS UDP (180.76.76.76 · ECS)'));
		o.placeholder = _('Auto (Use ISP WAN DNS)');
		o.cfgvalue = function() {
			let sec = uci.get(data[0], 'preset_dns_direct') || uci.get(data[0], 'preset_dns_china');
			if (!sec || !sec.server || sec.server === 'local' || sec.server === 'wan')
				return '';
			return formatDnsSection(sec) || '';
		};
		o.validate = function(section_id, value) {
			let v = String(value || '').trim();
			if (!section_id || !v || v === 'local' || v === 'wan')
				return true;
			if (!parseDnsInput(v, 'udp', '223.5.5.5', '53', null))
				return _('Expecting: empty (ISP WAN DNS) or valid DNS server (IP, IP:port, tcp://, https://)');
			return true;
		};
		o.write = function(section_id, formvalue) {
			let v = String(formvalue || '').trim();
			if (!v || v === 'local' || v === 'wan') {
				upsertDnsSection(data[0], 'preset_dns_direct', { type: 'udp', server: 'local', server_port: null, path: null }, 'Direct DNS (WAN ISP)', 'direct-out');
				return;
			}
			let p = parseDnsInput(v, 'udp', '223.5.5.5', '53', null);
			if (!p)
				return;
			let lbl = (p.server === '223.5.5.5' && p.type === 'udp') ? 'Direct DNS (Aliyun)' : ('Direct DNS (' + p.server + ')');
			upsertDnsSection(data[0], 'preset_dns_direct', p, lbl, 'direct-out');
		};
		o.remove = function() {
			upsertDnsSection(data[0], 'preset_dns_direct', { type: 'udp', server: 'local', server_port: null, path: null }, 'Direct DNS (WAN ISP)', 'direct-out');
		};
		o.rmempty = true;

		o = s.taboption('dns', form.Value, '_proxy_dns', _('Proxy DNS (No ECS)'),
			_('DNS for explicit proxy rules. Always routed through proxy with ECS strictly disabled to protect your real IP.'));
		o.value('https://1.1.1.1/dns-query', _('Cloudflare DoH (https://1.1.1.1/dns-query)'));
		o.value('1.1.1.1', _('Cloudflare UDP (1.1.1.1)'));
		o.value('https://8.8.8.8/dns-query', _('Google DoH (https://8.8.8.8/dns-query)'));
		o.value('8.8.8.8', _('Google UDP (8.8.8.8)'));
		o.value('https://9.9.9.9/dns-query', _('Quad9 DoH (https://9.9.9.9/dns-query)'));
		o.value('9.9.9.9', _('Quad9 UDP (9.9.9.9)'));
		o.value('https://94.140.14.14/dns-query', _('AdGuard DoH (https://94.140.14.14/dns-query)'));
		o.cfgvalue = function() {
			return formatDnsSection(uci.get(data[0], 'preset_dns_proxy') || uci.get(data[0], 'preset_dns_overseas')) || 'https://1.1.1.1/dns-query';
		};
		o.validate = function(section_id, value) {
			if (section_id && !parseDnsInput(value, 'https', '1.1.1.1', null, '/dns-query'))
				return _('Expecting: valid DNS server (IP, IP:port, tcp://, or https://)');
			return true;
		};
		o.write = function(section_id, formvalue) {
			let p = parseDnsInput(formvalue, 'https', '1.1.1.1', null, '/dns-query');
			if (!p)
				return;
			let lbl = (p.server === '1.1.1.1' && p.type === 'https') ? 'Proxy DoH (Cloudflare)' : ('Proxy DNS (' + p.server + ')');
			upsertDnsSection(data[0], 'preset_dns_proxy', p, lbl, 'proxy-out');
		};
		o.remove = function() {};
		o.rmempty = false;

		o = s.taboption('dns', form.Value, '_fallback_dns', _('Fallback DNS Server (with ECS)'),
			_('Catch-all DNS for unmatched domains (carries ECS). Setting an overseas DNS (e.g. Google DoH / Quad9 ECS) acts as Whitelist mode (unmatched → Proxy); setting a domestic or ISP WAN DNS acts as Blacklist mode (unmatched → Direct).'));
		o.value('https://8.8.8.8/dns-query', _('Google DoH (https://8.8.8.8/dns-query · Overseas / ECS)'));
		o.value('https://9.9.9.11/dns-query', _('Quad9 ECS DoH (https://9.9.9.11/dns-query · Overseas / ECS)'));
		o.value('https://94.140.14.14/dns-query', _('AdGuard DoH (https://94.140.14.14/dns-query · Overseas / ECS)'));
		o.value('https://223.5.5.5/dns-query', _('Aliyun DoH (https://223.5.5.5/dns-query · Domestic / ECS)'));
		o.value('223.5.5.5', _('Aliyun DNS UDP (223.5.5.5 · Domestic / ECS)'));
		o.value('https://1.12.12.12/dns-query', _('DNSPod DoH (https://1.12.12.12/dns-query · Domestic / ECS)'));
		o.value('119.29.29.29', _('DNSPod UDP (119.29.29.29 · Domestic / ECS)'));
		o.value('77.88.8.8', _('Yandex DNS UDP (77.88.8.8 · Domestic / ECS)'));
		o.value('', _('ISP WAN DNS (Domestic / Direct)'));
		o.placeholder = 'https://8.8.8.8/dns-query';
		o.cfgvalue = function() {
			let fb = uci.get(data[0], 'preset_dns_fallback');
			if (fb && fb.server) {
				if (fb.server === 'local' || fb.server === 'wan')
					return '';
				return formatDnsSection(fb) || '';
			}
			let defKey = uci.get(data[0], 'dns', 'default_server') || 'preset_dns_proxy';
			let legacySec = uci.get(data[0], defKey);
			if (legacySec && legacySec.server && legacySec.server !== 'local' && legacySec.server !== 'wan')
				return formatDnsSection(legacySec) || '';
			return 'https://8.8.8.8/dns-query';
		};
		o.validate = function(section_id, value) {
			let v = String(value || '').trim();
			if (!section_id || !v || v === 'local' || v === 'wan')
				return true;
			if (!parseDnsInput(v, 'https', '8.8.8.8', null, '/dns-query'))
				return _('Expecting: empty or valid DNS server (IP, IP:port, tcp://, https://)');
			return true;
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			let v = String(formvalue || '').trim();
			let parsed = (!v || v === 'local' || v === 'wan')
				? { type: 'udp', server: 'local', server_port: null, path: null }
				: parseDnsInput(v, 'https', '8.8.8.8', null, '/dns-query');
			if (!parsed)
				return;
			let lbl = (parsed.server === 'local') ? 'Fallback DNS (WAN ISP · ECS)' : ('Fallback DNS (' + parsed.server + ' · ECS)');
			upsertDnsSection(data[0], 'preset_dns_fallback', parsed, lbl, 'auto');
			uci.set(data[0], 'dns', 'default_server', 'preset_dns_fallback');
		};
		o.remove = function() {
			ensureDnsSection(data[0]);
			upsertDnsSection(data[0], 'preset_dns_fallback', { type: 'udp', server: 'local', server_port: null, path: null }, 'Fallback DNS (WAN ISP · ECS)', 'auto');
			uci.set(data[0], 'dns', 'default_server', 'preset_dns_fallback');
		};
		o.rmempty = true;

		/* FakeDNS tab */
		o = s.taboption('fakedns', form.Flag, '_fakedns_enabled', _('FakeDNS'),
			_('Return virtual IPs instantly for matched proxy domains to reduce DNS latency. When enabled, matching firewall pool rules and sniffing routeOnly override are configured automatically.'));
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'fakedns_enabled') || '0';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			uci.set(data[0], 'dns', 'fakedns_enabled', formvalue || '0');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'fakedns_enabled');
		};
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('fakedns', form.Value, '_fakedns_pool_v4', _('IPv4 Pool'),
			_('CIDR pool for FakeDNS IPv4 addresses.'));
		o.datatype = 'cidr4';
		o.placeholder = '198.18.0.0/15';
		o.default = '198.18.0.0/15';
		o.depends('_fakedns_enabled', '1');
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'fakedns_pool_v4') || '';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			if (formvalue)
				uci.set(data[0], 'dns', 'fakedns_pool_v4', formvalue);
			else
				uci.unset(data[0], 'dns', 'fakedns_pool_v4');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'fakedns_pool_v4');
		};

		o = s.taboption('fakedns', form.Value, '_fakedns_pool_v6', _('IPv6 Pool'),
			_('CIDR pool for FakeDNS IPv6 addresses.'));
		o.datatype = 'cidr6';
		o.placeholder = 'fc00::/18';
		o.default = 'fc00::/18';
		o.depends('_fakedns_enabled', '1');
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'fakedns_pool_v6') || '';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			if (formvalue)
				uci.set(data[0], 'dns', 'fakedns_pool_v6', formvalue);
			else
				uci.unset(data[0], 'dns', 'fakedns_pool_v6');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'fakedns_pool_v6');
		};

		o = s.taboption('fakedns', form.Value, '_fakedns_pool_size', _('Pool Size'),
			_('Maximum cached fake IP mappings (1 - 65535).'));
		o.datatype = 'range(1,65535)';
		o.placeholder = '65535';
		o.default = '65535';
		o.depends('_fakedns_enabled', '1');
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'fakedns_pool_size') || '';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			if (formvalue)
				uci.set(data[0], 'dns', 'fakedns_pool_size', formvalue);
			else
				uci.unset(data[0], 'dns', 'fakedns_pool_size');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'fakedns_pool_size');
		};

		const fakeGeositeCats = hp_ui.getGeoSiteCategories();
		const getFakeList = () => {
			let v = uci.get(data[0], 'dns', 'fakedns_domains');
			return Array.isArray(v) ? v.filter(Boolean) : (v ? String(v).trim().split(/\s+/).filter(Boolean) : []);
		};
		const setFakeList = (arr) => {
			ensureDnsSection(data[0]);
			let uniqArr = Array.from(new Set(arr.filter(Boolean)));
			if (uniqArr.length)
				uci.set(data[0], 'dns', 'fakedns_domains', uniqArr);
			else
				uci.unset(data[0], 'dns', 'fakedns_domains');
		};

		o = s.taboption('fakedns', form.MultiValue, '_fakedns_geosite', _('FakeDNS GeoSite'),
			_('Select GeoSite categories handled by FakeDNS. Leave both GeoSite and Custom Domains empty to apply to all non-direct domains.'));
		o.widget = 'select';
		o.depends('_fakedns_enabled', '1');
		fakeGeositeCats.forEach(([k, label]) => o.value(k, label));
		o.load = function(section_id) {
			let known = new Set(fakeGeositeCats.map(([k]) => k.toLowerCase()));
			getFakeList().filter((d) => d.startsWith('geosite:')).forEach((d) => {
				let t = d.slice(8);
				if (t && !known.has(t.toLowerCase())) {
					known.add(t.toLowerCase());
					this.value(t, t);
				}
			});
			return this.super('load', section_id);
		};
		o.cfgvalue = function() {
			return getFakeList().filter((d) => d.startsWith('geosite:')).map((d) => d.slice(8));
		};
		o.write = function(section_id, formvalue) {
			let sel = Array.isArray(formvalue) ? formvalue.filter(Boolean) : (formvalue ? String(formvalue).trim().split(/\s+/).filter(Boolean) : []);
			let keepCustom = getFakeList().filter((d) => !d.startsWith('geosite:'));
			setFakeList([...sel.map((t) => 'geosite:' + t), ...keepCustom]);
		};
		o.remove = function() {
			let keepCustom = getFakeList().filter((d) => !d.startsWith('geosite:'));
			setFakeList(keepCustom);
		};

		o = s.taboption('fakedns', form.DynamicList, '_fakedns_domains', _('FakeDNS Custom Domains'),
			_('Custom domains handled by FakeDNS (e.g. <code>example.com</code>, <code>full:a.example.com</code>, <code>keyword:foo</code>, <code>regexp:...</code>).'));
		o.depends('_fakedns_enabled', '1');
		o.cfgvalue = function() {
			return getFakeList().filter((d) => !d.startsWith('geosite:'));
		};
		o.write = function(section_id, formvalue) {
			let custom = Array.isArray(formvalue) ? formvalue.filter(Boolean) : (formvalue ? [formvalue] : []);
			let keepGeo = getFakeList().filter((d) => d.startsWith('geosite:'));
			setFakeList([...keepGeo, ...custom]);
		};
		o.remove = function() {
			let keepGeo = getFakeList().filter((d) => d.startsWith('geosite:'));
			setFakeList(keepGeo);
		};

		/* Advanced tab (minimal essential tuning; sniffing, 64/65 block, cache, domainStrategy & GOMEMLIMIT are auto-managed) */
		o = s.taboption('advanced', form.ListValue, 'proxy_protocol', _('Transparent Proxy Protocol'),
			_('TCP-only keeps all UDP in kernel (ideal for NAT-sensitive gaming consoles and P2P) while DNS hijack still works.'));
		o.value('tcp_udp', _('TCP + UDP (Default)'));
		o.value('tcp', _('TCP Only (UDP Direct in Kernel)'));
		o.default = 'tcp_udp';
		o.rmempty = false;

		o = s.taboption('advanced', form.Flag, 'proxy_router_output', _('Proxy Router Local Traffic (OUTPUT)'),
			_('Disable on bypass-router setups if you only want to proxy LAN clients.'));
		o.default = o.enabled;
		o.rmempty = false;

		o = s.taboption('advanced', form.Flag, 'auto_flush_conntrack', _('Auto Flush Conntrack on Reload'),
			_('Run conntrack -F on reload so existing connections immediately follow updated rules.'));
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('advanced', form.Value, '_client_subnet', _('Client Subnet (ECS)'),
			_('Attached to Direct DNS and Fallback DNS (Proxy DNS never sends ECS). Leave empty for auto WAN IPv4, enter a local ISP public IP behind NAT/CGNAT, or type "off" to disable.'));
		o.placeholder = _('Auto (WAN IPv4)');
		o.validate = function(section_id, value) {
			let v = String(value || '').trim();
			if (!section_id || !v || v.toLowerCase() === 'off' || v.toLowerCase() === 'auto')
				return true;
			if (!hp_ui.stubValidator.apply('ipaddr', v, []))
				return _('Expecting: empty (auto), "off", or valid IPv4/IPv6 address');
			return true;
		};
		o.cfgvalue = function() {
			let ip = uci.get(data[0], 'dns', 'client_subnet');
			if (ip)
				return ip;
			return (uci.get(data[0], 'dns', 'client_subnet_mode') === 'off') ? 'off' : '';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			let v = String(formvalue || '').trim();
			if (!v || v.toLowerCase() === 'auto') {
				uci.set(data[0], 'dns', 'client_subnet_mode', 'auto');
				uci.unset(data[0], 'dns', 'client_subnet');
			} else if (v.toLowerCase() === 'off') {
				uci.set(data[0], 'dns', 'client_subnet_mode', 'off');
				uci.unset(data[0], 'dns', 'client_subnet');
			} else {
				uci.set(data[0], 'dns', 'client_subnet_mode', 'manual');
				uci.set(data[0], 'dns', 'client_subnet', v);
			}
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns')) {
				uci.set(data[0], 'dns', 'client_subnet_mode', 'auto');
				uci.unset(data[0], 'dns', 'client_subnet');
			}
		};

		o = s.taboption('advanced', form.Flag, '_proxy_dns_ipv4_only', _('Proxy DNS IPv4 Only (UseIPv4)'),
			_('Force IPv4 on proxy DNS while keeping dual-stack on direct DNS (for IPv4-only proxy nodes).'));
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'proxy_dns_ipv4_only') || '0';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			uci.set(data[0], 'dns', 'proxy_dns_ipv4_only', formvalue || '0');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'proxy_dns_ipv4_only');
		};
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('advanced', form.ListValue, '_dns_default_strategy', _('DNS Query Strategy'));
		for (let i in hp.dns_strategy)
			o.value(i, hp.dns_strategy[i]);
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'default_strategy') || '';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			if (formvalue)
				uci.set(data[0], 'dns', 'default_strategy', formvalue);
			else
				uci.unset(data[0], 'dns', 'default_strategy');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'default_strategy');
		};

		o = s.taboption('advanced', form.Flag, '_static_hosts_enabled', _('Enable Static Hosts'));
		o.default = o.disabled;
		o.rmempty = false;
		o.cfgvalue = function() {
			return uci.get(data[0], 'dns', 'static_hosts_enabled') || '0';
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			uci.set(data[0], 'dns', 'static_hosts_enabled', formvalue || '0');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'static_hosts_enabled');
		};

		o = s.taboption('advanced', form.TextValue, '_static_hosts', _('Static Hosts'),
			_('One entry per line: <code>domain ip1 [ip2 ...]</code> (e.g. <code>nas.home 192.168.8.10</code> or <code>domain:ads.example.com #3</code>). Lines starting with <code>#</code> are ignored.'));
		o.depends('_static_hosts_enabled', '1');
		o.rows = 6;
		o.monospace = true;
		o.cfgvalue = function() {
			let v = uci.get(data[0], 'dns', 'static_hosts');
			return Array.isArray(v) ? v.join('\n') : (v || '');
		};
		o.write = function(section_id, formvalue) {
			ensureDnsSection(data[0]);
			let lines = (formvalue || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
			if (lines.length)
				uci.set(data[0], 'dns', 'static_hosts', lines);
			else
				uci.unset(data[0], 'dns', 'static_hosts');
		};
		o.remove = function() {
			if (uci.get(data[0], 'dns'))
				uci.unset(data[0], 'dns', 'static_hosts');
		};

		/* 2. Routing Rules (unified NFT / Xray rules with inline custom rule subscriptions) */
		const geoipCategories = hp_ui.getGeoIPCategories();
		const geositeCategories = hp_ui.getGeoSiteCategories();
		let toList = (v) => Array.isArray(v) ? v.filter(Boolean) : (v ? String(v).trim().split(/\s+/).filter(Boolean) : []);

		const presetRuleLabelMap = {
			'LAN & Private': _('LAN & Private'),
			'Block QUIC (UDP 443)': _('Block QUIC (UDP 443)'),
			'Block DoT/DoQ (853)': _('Block DoT/DoQ (853)'),
			'Proxy DNS IPs': _('Proxy DNS IPs'),
			'Proxy IPs': _('Proxy IPs'),
			'Target Region IPs': _('Target Region IPs'),
			'Direct IPs': _('Direct IPs'),
			'Block Local DoH (443)': _('Block Local DoH (443)'),
			'Block Browser/iCloud Canary': _('Block Browser/iCloud Canary'),
			'Block Ads': _('Block Ads'),
			'Proxy Domains': _('Proxy Domains'),
			'Target Region Domains': _('Target Region Domains'),
			'Direct Domains': _('Direct Domains'),
			'Unmatched Fallback': _('Unmatched Fallback'),
			'Migrated Proxy Domains': _('Migrated Proxy Domains'),
			'Migrated Direct Domains': _('Migrated Direct Domains'),
			'局域网与私有地址': _('LAN & Private'),
			'阻断 QUIC (UDP 443)': _('Block QUIC (UDP 443)'),
			'阻断 DoT/DoQ (853)': _('Block DoT/DoQ (853)'),
			'境外 DNS IP': _('Proxy DNS IPs'),
			'境外 IP': _('Proxy IPs'),
			'目标地区 IP': _('Target Region IPs'),
			'境内 IP': _('Direct IPs'),
			'阻断境内 DoH (443)': _('Block Local DoH (443)'),
			'阻断浏览器/iCloud 探测': _('Block Browser/iCloud Canary'),
			'拦截广告': _('Block Ads'),
			'境外域名': _('Proxy Domains'),
			'目标地区域名': _('Target Region Domains'),
			'境内域名': _('Direct Domains'),
			'未匹配兜底': _('Unmatched Fallback')
		};
		const translateRuleLabel = (lbl) => presetRuleLabelMap[lbl] || lbl;

		const isPresetRule = (sid) => /^rule_(nft|xray)_/.test(String(sid || ''));
		let ss = m.section(form.GridSection, 'routing_rule', _('Routing Rules'));
		ss.addremove = true;
		ss.rowcolors = true;
		ss.sortable = false;
		ss.nodescriptions = true;
		ss.modaltitle = L.bind(hp.loadModalTitle, this, _('Routing rule'), _('Add a routing rule'), data[0]);
		ss.sectiontitle = function(section_id) {
			let lbl = hp.loadDefaultLabel(data[0], section_id);
			return translateRuleLabel(lbl);
		};
		setupFreeLabelAdd(ss, 'rule_', _('Rule label (optional)'), function(configName, section_id) {
			if (this.map.data.get(configName, 'rule_xray_ads'))
				this.map.data.move(configName, section_id, 'rule_xray_ads', false);
			else if (this.map.data.get(configName, 'rule_xray_block_canary'))
				this.map.data.move(configName, section_id, 'rule_xray_block_canary', true);
			else if (this.map.data.get(configName, 'rule_xray_proxy_dom'))
				this.map.data.move(configName, section_id, 'rule_xray_proxy_dom', false);
		});
		ss.renderRowActions = function(section_id) {
			let tdEl = form.GridSection.prototype.renderRowActions.apply(this, arguments);
			if (isPresetRule(section_id) && tdEl) {
				let delBtn = tdEl.querySelector('.cbi-button-remove');
				if (delBtn)
					delBtn.remove();
			}
			return tdEl;
		};
		let origHandleRemove = ss.handleRemove;
		ss.handleRemove = function(section_id) {
			if (isPresetRule(section_id))
				return;
			return origHandleRemove.apply(this, arguments);
		};
		ss.renderHeaderRows = function() {
			let row = form.GridSection.prototype.renderHeaderRows.apply(this, arguments);
			let firstTh = row ? row.querySelector('th.cbi-section-table-cell') : null;
			if (firstTh)
				firstTh.textContent = _('Label');
			return row;
		};

		o = ss.option(form.Flag, 'enabled', _('Enable'));
		o.default = o.enabled;
		o.editable = true;
		o.rmempty = false;

		o = ss.option(form.Value, 'label', _('Label'));
		o.load = L.bind(hp.loadDefaultLabel, this, data[0]);
		o.validate = L.bind(hp.validateUniqueValue, this, data[0], 'routing_rule', 'label');
		o.modalonly = true;

		o = ss.option(form.ListValue, 'engine', _('Engine'),
			_('NFT handles IP/GeoIP, TCP/UDP protocol, and destination ports in kernel nftables with lowest overhead; Xray handles domains, GeoSite, DNS, and application protocols.'));
		o.value('xray', _('Xray'));
		o.value('nft', _('NFT (Kernel)'));
		o.cfgvalue = function(section_id) {
			return uci.get(data[0], section_id, 'engine') || 'xray';
		};
		o.textvalue = (section_id) => (uci.get(data[0], section_id, 'engine') === 'nft') ? _('NFT (Kernel)') : _('Xray');
		o.default = 'xray';
		o.rmempty = false;

		o = ss.option(form.DummyValue, '_match_summary', _('Match'));
		o.cfgvalue = (section_id) => hp_ui.summarizeMatch(data[0], 'routing_rule', section_id);
		o.write = function() {};
		o.remove = function() {};
		o.modalonly = false;

		o = ss.option(form.ListValue, 'outbound', _('Policy / Outbound'), _('Target outbound or action.'));
		o.load = function(section_id) {
			delete this.keylist;
			delete this.vallist;
			this.value('auto', _('Auto (Follow Fallback DNS)'));
			this.value('proxy-out', _('Main Proxy'));
			this.value('direct-out', _('Direct'));
			this.value('block-out', _('Reject (Block)'));
			for (let id in proxy_nodes)
				this.value(id, proxy_nodes[id]);
			return this.super('load', section_id);
		};
		o.cfgvalue = function(section_id) {
			let act = uci.get(data[0], section_id, 'action');
			let out = uci.get(data[0], section_id, 'outbound');
			if (act === 'reject' || out === 'block-out')
				return 'block-out';
			if (out === 'auto')
				return 'auto';
			if (out === 'preset_main' || out === 'preset_out_proxy')
				return 'proxy-out';
			return out || 'proxy-out';
		};
		o.textvalue = function(section_id) {
			let v = this.cfgvalue(section_id);
			if (v === 'auto') {
				let fbRoute = hp_ui.detectFallbackDnsRoute(data[0]);
				return _('Auto') + ' → ' + ((fbRoute === 'direct-out') ? _('Direct') : _('Main Proxy'));
			}
			if (v === 'block-out') return _('Reject (Block)');
			if (v === 'direct-out') return _('Direct');
			if (v === 'proxy-out') return _('Main Proxy');
			return proxy_nodes[v] || v;
		};
		o.write = function(section_id, formvalue) {
			if (formvalue === 'block-out') {
				uci.set(data[0], section_id, 'action', 'reject');
				uci.set(data[0], section_id, 'outbound', 'block-out');
			} else {
				uci.set(data[0], section_id, 'action', 'route');
				uci.set(data[0], section_id, 'outbound', formvalue || 'proxy-out');
			}
		};
		o.validate = function(section_id, value) {
			if (!section_id)
				return true;
			let engOpt = this.section.getOption('engine');
			let eng = (engOpt && engOpt.formvalue(section_id)) || uci.get(data[0], section_id, 'engine') || 'xray';
			if (eng === 'nft' && value === 'auto')
				return _('NFT engine rules cannot use "Auto (Follow Fallback DNS)". Please select Direct, Main Proxy, Reject, or a specific node.');
			return true;
		};
		o.rmempty = false;

		o = ss.option(form.ListValue, 'dns_server', _('DNS'),
			_('DNS resolver for domains matched by this Xray rule. Direct DNS and Fallback DNS carry ECS; Proxy DNS strictly never sends ECS.'));
		o.load = function(section_id) {
			delete this.keylist;
			delete this.vallist;
			this.value('auto', _('Auto (Follow Outbound)'));
			this.value('preset_dns_direct', _('Direct DNS (with ECS)'));
			this.value('preset_dns_proxy', _('Proxy DNS (No ECS)'));
			this.value('preset_dns_fallback', _('Fallback DNS (with ECS)'));
			this.value('default-dns', _('ISP WAN DNS (with ECS)'));
			this.value('reject', _('Reject DNS (NXDOMAIN)'));
			this.value('none', _('Skip DNS'));
			uci.sections(data[0], 'dns_server', (res) => {
				if (res.enabled === '1' && !['preset_dns_proxy', 'preset_dns_direct', 'preset_dns_fallback', 'preset_dns_overseas', 'preset_dns_china'].includes(res['.name']))
					this.value(res['.name'], res.label || res['.name']);
			});
			return this.super('load', section_id);
		};
		o.cfgvalue = function(section_id) {
			return uci.get(data[0], section_id, 'dns_server') || 'auto';
		};
		o.textvalue = function(section_id) {
			if (uci.get(data[0], section_id, 'engine') === 'nft')
				return '-';
			let hasDomain = Boolean(
				toList(uci.get(data[0], section_id, 'domains')).length ||
				toList(uci.get(data[0], section_id, 'geosite')).length ||
				toList(uci.get(data[0], section_id, 'domain')).length ||
				toList(uci.get(data[0], section_id, 'domain_suffix')).length ||
				toList(uci.get(data[0], section_id, 'domain_keyword')).length ||
				toList(uci.get(data[0], section_id, 'domain_regex')).length ||
				toList(uci.get(data[0], section_id, 'rule_set')).length ||
				toList(uci.get(data[0], section_id, 'rule_list_url')).length ||
				uci.get(data[0], section_id, 'rule_list_path')
			);
			if (!hasDomain) {
				let ports = [...toList(uci.get(data[0], section_id, 'port')), ...toList(uci.get(data[0], section_id, 'port_range'))];
				let isFinal = (section_id === 'rule_xray_final') || ports.some((p) => p === '0-65535' || p === '0:65535');
				if (isFinal) {
					let fbRoute = hp_ui.detectFallbackDnsRoute(data[0]);
					let fbRouteLbl = (fbRoute === 'direct-out') ? _('Direct') : ((fbRoute === 'xray-route') ? _('Auto') : _('Proxy'));
					return _('Fallback DNS') + ' (' + fbRouteLbl + ' · ECS)';
				}
				return '-';
			}
			let mode = this.cfgvalue(section_id);
			let act = uci.get(data[0], section_id, 'action');
			let out = uci.get(data[0], section_id, 'outbound');
			let fbRaw = uci.get(data[0], section_id, 'dns_fallback');
			let expGeo = toList(uci.get(data[0], section_id, 'dns_expected_geoip'));
			let fbRoute = hp_ui.detectFallbackDnsRoute(data[0]);
			let fbActive = (fbRaw === '1') && (fbRoute !== 'direct-out');
			let fbSuffix = fbActive
				? (' (' + _('Fallback') + (expGeo.length ? (': ' + expGeo.join(',')) : '') + ')')
				: ' (ECS)';
			let hasL4 = Boolean(
				toList(uci.get(data[0], section_id, 'port')).length ||
				toList(uci.get(data[0], section_id, 'port_range')).length ||
				toList(uci.get(data[0], section_id, 'source_port')).length ||
				toList(uci.get(data[0], section_id, 'source_port_range')).length ||
				uci.get(data[0], section_id, 'network') ||
				toList(uci.get(data[0], section_id, 'protocol')).length
			);
			if (mode === 'none') return _('Skip DNS');
			if (mode === 'reject') return _('Reject');
			if (mode === 'preset_dns_fallback') return _('Fallback DNS (ECS)');
			if (mode === 'preset_dns_direct' || mode === 'preset_dns_china')
				return _('Direct DNS') + fbSuffix;
			if (mode === 'preset_dns_proxy' || mode === 'preset_dns_overseas')
				return _('Proxy DNS (No ECS)');
			if (mode === 'default-dns')
				return _('ISP WAN DNS (ECS)');
			if (mode === 'auto') {
				if (act === 'reject' || out === 'block-out')
					return hasL4 ? '-' : _('Reject');
				if (out === 'direct-out')
					return _('Direct DNS') + fbSuffix;
				return _('Proxy DNS (No ECS)');
			}
			let custom = uci.get(data[0], mode);
			return (custom && custom.label) ? custom.label : mode;
		};
		o.write = function(section_id, formvalue) {
			if (formvalue && formvalue !== 'auto')
				uci.set(data[0], section_id, 'dns_server', formvalue);
			else
				uci.unset(data[0], section_id, 'dns_server');
		};
		o.default = 'auto';
		o.rmempty = false;
		o.depends('engine', 'xray');

		o = ss.option(form.Flag, 'dns_fallback', _('Anti-pollution DNS fallback'),
			_('When using Direct DNS, verify returned IPs belong to the expected region GeoIP + LAN (private); otherwise fall back to Proxy DNS.'));
		o.cfgvalue = function(section_id) {
			return (uci.get(data[0], section_id, 'dns_fallback') === '1') ? '1' : '0';
		};
		o.default = o.disabled;
		o.write = function(section_id, formvalue) {
			uci.set(data[0], section_id, 'dns_fallback', formvalue || '0');
		};
		o.depends('engine', 'xray');
		o.modalonly = true;

		o = ss.option(form.DynamicList, 'dns_expected_geoip', _('Expected GeoIP (Fallback)'),
			_('GeoIP country tags accepted from Direct DNS (e.g. cn, ir, ru, tr, tm, id, vn). Defaults to cn if left empty.'));
		o.depends({ 'engine': 'xray', 'dns_fallback': '1' });
		o.placeholder = 'cn';
		o.modalonly = true;

		o = ss.option(form.MultiValue, 'geoip', _('GeoIP'),
			_('Select GeoIP categories (e.g. China (CN), Telegram, Private).'));
		o.widget = 'select';
		geoipCategories.forEach(([k, label]) => o.value(k, label));
		o.load = function(section_id) {
			let known = new Set(geoipCategories.map(([k]) => k.toLowerCase()));
			toList(uci.get(data[0], section_id, 'geoip')).forEach((t) => {
				if (!known.has(t.toLowerCase())) {
					known.add(t.toLowerCase());
					this.value(t, t.toUpperCase());
				}
			});
			return this.super('load', section_id);
		};
		o.cfgvalue = function(section_id) {
			let arr = toList(uci.get(data[0], section_id, 'geoip'));
			if (uci.get(data[0], section_id, 'ip_is_private') === '1' && !arr.includes('private'))
				arr.push('private');
			return arr;
		};
		o.write = function(section_id, formvalue) {
			let arr = toList(formvalue);
			if (arr.length)
				uci.set(data[0], section_id, 'geoip', arr);
			else
				uci.unset(data[0], section_id, 'geoip');
			uci.unset(data[0], section_id, 'ip_is_private');
		};
		o.modalonly = true;

		o = ss.option(form.DynamicList, 'ip_cidr', _('Target IP / CIDR'),
			_('Match destination IPv4/IPv6 addresses or CIDR subnets (e.g. 1.1.1.1, 149.154.160.0/20).'));
		o.datatype = 'or(ipaddr, cidr)';
		o.modalonly = true;

		o = ss.option(form.MultiValue, 'geosite', _('GeoSite'),
			_('Select GeoSite categories (e.g. China, GFW, AI, Google, Netflix, Ads). Unlisted tags can still be entered as <code>geosite:xxx</code> in Custom Domains below.'));
		o.widget = 'select';
		geositeCategories.forEach(([k, label]) => o.value(k, label));
		o.load = function(section_id) {
			let known = new Set(geositeCategories.map(([k]) => k.toLowerCase()));
			let saved = [
				...toList(uci.get(data[0], section_id, 'geosite')),
				...toList(uci.get(data[0], section_id, 'domains'))
					.filter((d) => d.startsWith('geosite:'))
					.map((d) => d.slice(8))
			];
			saved.forEach((t) => {
				if (t && !known.has(t.toLowerCase())) {
					known.add(t.toLowerCase());
					this.value(t, t);
				}
			});
			return this.super('load', section_id);
		};
		o.cfgvalue = function(section_id) {
			let seen = new Set();
			let out = [];
			let add = (t) => {
				if (t && !seen.has(t)) {
					seen.add(t);
					out.push(t);
				}
			};
			toList(uci.get(data[0], section_id, 'geosite')).forEach(add);
			toList(uci.get(data[0], section_id, 'domains'))
				.filter((d) => d.startsWith('geosite:'))
				.forEach((d) => add(d.slice(8)));
			return out;
		};
		o.write = function(section_id, formvalue) {
			let arr = toList(formvalue);
			if (arr.length)
				uci.set(data[0], section_id, 'geosite', arr);
			else
				uci.unset(data[0], section_id, 'geosite');
		};
		o.depends('engine', 'xray');
		o.modalonly = true;

		o = ss.option(form.DynamicList, 'domains', _('Custom Domains'),
			_('Supports domain suffix (e.g. <code>google.com</code>), <code>full:</code>, <code>keyword:</code>, <code>regexp:</code>, or extra <code>geosite:</code> tags.'));
		o.cfgvalue = function(section_id) {
			let seen = new Set();
			let out = [];
			let add = (item) => {
				if (item && !seen.has(item)) {
					seen.add(item);
					out.push(item);
				}
			};
			toList(uci.get(data[0], section_id, 'domains'))
				.filter((d) => !d.startsWith('geosite:'))
				.forEach(add);
			toList(uci.get(data[0], section_id, 'domain')).forEach((x) => add('full:' + x));
			toList(uci.get(data[0], section_id, 'domain_suffix')).forEach((x) => add(x));
			toList(uci.get(data[0], section_id, 'domain_keyword')).forEach((x) => add('keyword:' + x));
			toList(uci.get(data[0], section_id, 'domain_regex')).forEach((x) => add('regexp:' + x));
			return out;
		};
		o.write = function(section_id, formvalue) {
			let arr = toList(formvalue);
			if (arr.length)
				uci.set(data[0], section_id, 'domains', arr);
			else
				uci.unset(data[0], section_id, 'domains');
			['domain', 'domain_suffix', 'domain_keyword', 'domain_regex'].forEach((k) => {
				uci.unset(data[0], section_id, k);
			});
		};
		o.depends('engine', 'xray');
		o.modalonly = true;

		o = ss.option(form.DynamicList, 'port', _('Target Port'),
			_('Match destination port or range (e.g. 443, 80, 0-65535).'));
		o.placeholder = '443 / 0-65535';
		o.validate = function(section_id, value) {
			if (!section_id || !value)
				return true;
			let parts = String(value).split(',').map((s) => s.trim()).filter(Boolean);
			for (let p of parts) {
				let m = p.match(/^(\d{1,5})(?:[:-](\d{1,5}))?$/);
				if (!m)
					return _('Expecting: valid port or range (e.g. 443 or 8000-9000)');
				let p1 = parseInt(m[1], 10);
				let p2 = m[2] ? parseInt(m[2], 10) : p1;
				if (p1 < 0 || p1 > 65535 || p2 < p1 || p2 > 65535)
					return _('Expecting: valid port or range (0-65535)');
			}
			return true;
		};
		o.cfgvalue = function(section_id) {
			let seen = new Set();
			let out = [];
			let add = (x) => {
				let norm = String(x).replace(/:/g, '-');
				if (norm && !seen.has(norm)) {
					seen.add(norm);
					out.push(norm);
				}
			};
			toList(uci.get(data[0], section_id, 'port')).forEach(add);
			toList(uci.get(data[0], section_id, 'port_range')).forEach(add);
			return out;
		};
		o.write = function(section_id, formvalue) {
			let arr = toList(formvalue).map((x) => x.replace(/:/g, '-'));
			if (arr.length)
				uci.set(data[0], section_id, 'port', arr);
			else
				uci.unset(data[0], section_id, 'port');
			uci.unset(data[0], section_id, 'port_range');
		};
		o.modalonly = true;

		o = ss.option(form.ListValue, 'network', _('Network'));
		o.value('', _('Both'));
		o.value('tcp', _('TCP'));
		o.value('udp', _('UDP'));
		o.modalonly = true;

		o = ss.option(form.MultiValue, 'protocol', _('Sniffed Protocol'), _('Sniffed application protocol.'));
		o.value('http', _('HTTP'));
		o.value('tls', _('TLS'));
		o.value('quic', _('QUIC'));
		o.value('bittorrent', _('BitTorrent'));
		o.depends('engine', 'xray');
		o.modalonly = true;

		o = ss.option(form.DynamicList, 'rule_list_url', _('Custom Rule Subscription (URL)'),
			_('Remote plain-text domain/IP list URLs (one entry per line, supports <code>domain:</code>, <code>full:</code>, <code>keyword:</code>, <code>regexp:</code>, or CIDR). Click "Update Rule Subscriptions" above to fetch/refresh.'));
		o.placeholder = 'https://example.com/rules.list';
		o.validate = function(section_id, value) {
			if (section_id && value && !/^https?:\/\/\S+$/.test(String(value).trim()))
				return _('Expecting: valid http:// or https:// URL');
			return true;
		};
		o.depends('engine', 'xray');
		o.modalonly = true;

		o = ss.option(form.Value, 'rule_list_path', _('Local Rule File'),
			_('Optional local plain-text rule file (<code>.list</code>/<code>.txt</code>) or GeoData file (<code>.dat</code>).'));
		o.datatype = 'file';
		o.placeholder = '/etc/homeproxy/ruleset/custom.list';
		o.depends('engine', 'xray');
		o.modalonly = true;

		o = ss.option(form.DynamicList, 'rule_dat_tags', _('Local .dat Tags'),
			_('Tag names inside the local <code>.dat</code> file (e.g. <code>cn</code> or <code>geosite:ads</code>). Used only when Local Rule File ends with <code>.dat</code>.'));
		o.depends('engine', 'xray');
		o.modalonly = true;

		return m.render().then((mapEl) => {
			let nodes = [];

			/* Compact active routing summary bar (region presets are now under Home -> Running Mode -> Region Settings) */
			let presetLabels = hp_ui.getPresetLabels();
			let curPreset = hp_ui.normalizePresetKey(uci.get(data[0], 'config', 'routing_preset') || (isGlobalMode ? 'global' : ''));
			let nftCount = 0, xrayCount = 0;
			uci.sections(data[0], 'routing_rule', (r) => {
				if (r.enabled !== '1')
					return;
				if (r.engine === 'nft')
					nftCount++;
				else
					xrayCount++;
			});
			let rawStrategy = uci.get(data[0], 'routing', 'domain_strategy') || 'auto';
			let fbSec = uci.get(data[0], 'preset_dns_fallback');
			let fbRoute = hp_ui.detectFallbackDnsRoute(data[0]);
			let curStrategy = (rawStrategy === 'auto') ? ((fbRoute === 'direct-out') ? 'AsIs' : 'IPIfNonMatch') : rawStrategy;
			let fbRouteLbl = (fbRoute === 'direct-out') ? _('Direct') : ((fbRoute === 'xray-route') ? _('Auto') : _('Proxy'));
			let fbAddr = (fbSec && fbSec.server && fbSec.server !== 'local' && fbSec.server !== 'wan') ? fbSec.server : _('ISP WAN DNS');
			let updateRuleSubBtn = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-action',
				'style': 'font-size:12px; padding:3px 10px;',
				'click': () => {
					updateRuleSubBtn.disabled = true;
					return hp_ui.callUpdateRuleSubs().then((r) => {
						if (r && r.total === 0)
							ui.addNotification(null, E('p', _('No enabled custom rule subscription URLs configured.')), 'info');
						else if (r && r.ok)
							ui.addNotification(null, E('p', _('Updated %d rule subscription(s).').format(r.updated || 0)), 'info');
						else
							ui.addNotification(null, E('p', _('Rule subscriptions updated: %d, failed: %d.').format(r?.updated || 0, r?.failed || 0)), 'warning');
					}).catch((e) => {
						ui.addNotification(null, E('p', _('Failed to update rule subscriptions: %s').format(e.message || e)), 'danger');
					}).finally(() => {
						updateRuleSubBtn.disabled = false;
					});
				}
			}, _('Update Rule Subscriptions'));
			nodes.push(E('div', {
				'style': 'display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; padding:8px 14px; border:1px solid rgba(128,128,128,0.25); border-radius:6px; background:rgba(128,128,128,0.04); font-size:12px; opacity:0.88;'
			}, [
				E('span', {},
					String.format(_('Active: %s · %d NFT + %d Xray rules · %s · Fallback DNS: %s (%s)'),
						presetLabels[curPreset] || curPreset || _('Custom'),
						nftCount, xrayCount, curStrategy,
						fbRouteLbl, fbAddr)),
				!isGlobalMode ? updateRuleSubBtn : ''
			]));

			if (isGlobalMode) {
				let noticeMsg = modeStatus.forced_global
					? _('GeoIP or GeoSite files are missing, so immutable Global Mode is enforced and routing & DNS settings cannot be saved. Update GeoIP & GeoSite on the Home page to unlock Proxy Mode.')
					: _('Global Mode is active: all non-LAN traffic and DNS queries use an immutable built-in configuration. Switch to Proxy Mode or select a region on the Home page to inspect and edit routing rules.');
				nodes.push(E('div', { 'class': 'alert-message warning', 'style': 'margin-bottom: 12px;' }, noticeMsg));
			}
			nodes.push(mapEl);
			if (!isGlobalMode) {
				let geoInput = E('input', {
					'type': 'text',
					'class': 'cbi-input-text',
					'style': 'flex:1; min-width:200px; max-width:360px;',
					'placeholder': _('e.g. https://www.google.com/ or 114.114.114.114')
				});
				let geoResult = E('div', { 'style': 'font-size:12px; opacity:0.92; display:none; width:100%; margin-top:4px; line-height:1.65;' }, []);
				let showResultLines = (lines) => {
					geoResult.style.display = lines.length ? 'block' : 'none';
					dom.content(geoResult, lines);
				};
				let doGeoAction = (action) => {
					let q = geoInput.value.trim();
					if (!q)
						return;
					showResultLines([E('div', {}, _('Querying...'))]);
					hp_ui.callGeoLookup(q, action).then((res) => {
						if (!res || !res.ok) {
							showResultLines([E('div', { 'style': 'color:#cf222e;' }, (res && res.error) ? res.error : _('Lookup failed'))]);
							return;
						}
						let lines = [];
						if (action === 'match') {
							let metaParts = [];
							if (res.query)
								metaParts.push(_('Target') + ': ' + res.query);
							if (res.lists && res.lists.length)
								metaParts.push(_('Geo') + ': ' + res.lists.join(', '));
							if (metaParts.length)
								lines.push(E('div', {}, metaParts.join(' · ')));

							if (res.matches && res.matches.length)
								lines.push(E('div', {}, [
									E('strong', {}, _('Matched rules') + ': '),
									res.matches.map((r) => `${translateRuleLabel(r.label)} [${r.engine} → ${r.outbound}]`).join(' ; ')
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
						showResultLines([E('div', { 'style': 'color:#cf222e;' }, String(err))]);
					});
				};
				geoInput.addEventListener('keydown', (ev) => {
					if (ev.key === 'Enter') {
						ev.preventDefault();
						doGeoAction('match');
					}
				});
				nodes.push(E('div', {
					'style': 'display:flex; flex-direction:column; gap:6px; margin-top:12px; padding:10px 14px; border:1px solid rgba(128,128,128,0.25); border-radius:6px; background:rgba(128,128,128,0.04);'
				}, [
					E('div', { 'style': 'display:flex; flex-wrap:wrap; align-items:center; gap:8px;' }, [
						E('strong', { 'style': 'font-size:13px;' }, _('Routing & IP Lookup') + ':'),
						geoInput,
						E('button', {
							'type': 'button',
							'class': 'btn cbi-button cbi-button-action',
							'style': 'font-size:12px; padding:3px 10px;',
							'click': () => doGeoAction('match')
						}, _('Match Rules')),
						E('button', {
							'type': 'button',
							'class': 'btn cbi-button cbi-button-neutral',
							'style': 'font-size:12px; padding:3px 10px;',
							'click': () => doGeoAction('direct_dns')
						}, _('Direct DNS Lookup')),
						E('button', {
							'type': 'button',
							'class': 'btn cbi-button cbi-button-neutral',
							'style': 'font-size:12px; padding:3px 10px;',
							'click': () => doGeoAction('proxy_dns')
						}, _('Proxy DNS Lookup'))
					]),
					geoResult
				]));
			}
			return E('div', {}, nodes);
		});
	}
});
