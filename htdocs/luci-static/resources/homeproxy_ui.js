/*
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * Copyright (C) 2022-2026 ImmortalWrt.org / HomeProxy-For-Xray
 */

'use strict';
'require baseclass';
'require form';
'require rpc';
'require uci';
'require ui';
'require validation';

const callServiceList = rpc.declare({
	object: 'service',
	method: 'list',
	params: ['name'],
	expect: { '': {} }
});

const callApplyPreset = rpc.declare({
	object: 'luci.homeproxy',
	method: 'preset_apply',
	params: ['preset', 'node', 'reload'],
	expect: { '': {} }
});

const callSetMainNode = rpc.declare({
	object: 'luci.homeproxy',
	method: 'set_main_node',
	params: ['node', 'reload'],
	expect: { '': {} }
});

const callServiceAction = rpc.declare({
	object: 'luci.homeproxy',
	method: 'service_action',
	params: ['action'],
	expect: { '': {} }
});

const callModeStatus = rpc.declare({
	object: 'luci.homeproxy',
	method: 'mode_status',
	expect: { '': {} }
});

const callSetMode = rpc.declare({
	object: 'luci.homeproxy',
	method: 'set_mode',
	params: ['mode'],
	expect: { '': {} }
});

const callLatencyCheck = rpc.declare({
	object: 'luci.homeproxy',
	method: 'latency_check',
	params: ['site'],
	expect: { '': {} }
});

const callEgressIp = rpc.declare({
	object: 'luci.homeproxy',
	method: 'egress_ip',
	expect: { '': {} }
});

const callResVersion = rpc.declare({
	object: 'luci.homeproxy',
	method: 'resources_get_version',
	params: ['type'],
	expect: { '': {} }
});

const callResUpdate = rpc.declare({
	object: 'luci.homeproxy',
	method: 'resources_update',
	params: ['type', 'lang'],
	expect: { '': {} }
});

const callLogClean = rpc.declare({
	object: 'luci.homeproxy',
	method: 'log_clean',
	params: ['type'],
	expect: { '': {} }
});

const callConntrackFlush = rpc.declare({
	object: 'luci.homeproxy',
	method: 'conntrack_flush',
	expect: { '': {} }
});

const callRuntimeStatus = rpc.declare({
	object: 'luci.homeproxy',
	method: 'runtime_status',
	expect: { '': {} }
});

const callNodeTcping = rpc.declare({
	object: 'luci.homeproxy',
	method: 'node_tcping',
	params: ['node'],
	expect: { '': {} }
});

const callGeoLookup = rpc.declare({
	object: 'luci.homeproxy',
	method: 'geo_lookup',
	params: ['query', 'action'],
	expect: { '': {} }
});

const callBindDhcpLease = rpc.declare({
	object: 'luci.homeproxy',
	method: 'bind_dhcp_lease',
	params: ['mac', 'ip', 'name'],
	expect: { '': {} }
});

const callUpdateRuleSubs = rpc.declare({
	object: 'luci.homeproxy',
	method: 'update_rule_subs',
	expect: { '': {} }
});

const stubValidator = {
	factory: validation,
	apply(type, value, args) {
		if (value != null)
			this.value = value;

		return validation.types[type].apply(this, args);
	},
	assert(condition) {
		return !!condition;
	}
};

function formatSummaryList(prefix, val, maxItems) {
	if (!val)
		return null;
	let arr = Array.isArray(val) ? val.filter(Boolean) : [String(val)];
	if (!arr.length)
		return null;
	let limit = maxItems || 3;
	let shown = arr.slice(0, limit).join(', ');
	if (arr.length > limit)
		shown += ' …(+' + (arr.length - limit) + ')';
	return prefix + shown;
}

function injectModalStyles() {
	if (typeof document === 'undefined' || document.getElementById('hp-modal-styles'))
		return;

	let style = document.createElement('style');
	style.id = 'hp-modal-styles';
	style.textContent = `
.cbi-modal .cbi-value {
	padding: 4px 0 !important;
	margin-bottom: 3px !important;
}
.cbi-modal .cbi-value-title {
	width: 140px;
	padding-right: 10px;
	pointer-events: none;
	line-height: 1.4;
}
.cbi-modal .cbi-value-description {
	font-size: 11.5px;
	line-height: 1.35;
	margin: 3px 0 0 0;
	opacity: 0.78;
}
.cbi-modal .cbi-value-field > select,
.cbi-modal .cbi-value-field > input[type="text"],
.cbi-modal .cbi-value-field > .cbi-dropdown {
	width: auto !important;
	min-width: 170px;
	max-width: 280px;
}
.cbi-modal .cbi-checkbox {
	display: inline-flex;
	width: auto;
}
#cbi-homeproxy-routing_rule .cbi-section-table th,
#cbi-homeproxy-routing_rule .cbi-section-table td {
	white-space: nowrap;
	vertical-align: middle;
}
#cbi-homeproxy-routing_rule .cbi-section-table td[data-name="_match_summary"] {
	white-space: normal !important;
	word-break: break-word;
	overflow-wrap: anywhere;
	min-width: 180px;
	line-height: 1.45;
}
#cbi-homeproxy-routing_rule .cbi-section-table td.cbi-section-actions > div {
	display: inline-flex;
	flex-wrap: nowrap;
	gap: 4px;
	white-space: nowrap;
}
`;
	document.head.appendChild(style);
}

return baseclass.extend({
	injectModalStyles,
	callServiceList,
	callApplyPreset,
	callSetMainNode,
	callServiceAction,
	callModeStatus,
	callSetMode,
	callLatencyCheck,
	callEgressIp,
	callResVersion,
	callResUpdate,
	callLogClean,
	callConntrackFlush,
	callRuntimeStatus,
	callNodeTcping,
	callGeoLookup,
	callBindDhcpLease,
	callUpdateRuleSubs,
	stubValidator,

	getPresetLabels() {
		return {
			'china': '🇨🇳 中国大陆',
			'proxy_mainland_china': '🇨🇳 中国大陆 (回国)',
			'ir': '🇮🇷 ایران',
			'ru': '🇷🇺 Россия',
			'tm': '🇹🇲 Türkmenistan',
			'tr': '🇹🇷 Türkiye',
			'id': '🇮🇩 Indonesia',
			'vn': '🇻🇳 Việt Nam',
			'by': '🇧🇾 Беларусь',
			'global': '🌐 ' + _('Global Mode')
		};
	},

	normalizePresetKey(key) {
		const map = {
			'bypass_mainland_china': 'china',
			'gfwlist': 'china',
			'ir_whitelist': 'ir',
			'ru_whitelist': 'ru',
			'ru_blacklist': 'ru',
			'tm_whitelist': 'tm',
			'tr_whitelist': 'tr',
			'id_whitelist': 'id',
			'vn_whitelist': 'vn',
			'by_blacklist': 'by'
		};
		return map[key] || key || '';
	},

	detectFallbackDnsRoute(ucidata) {
		let fbSec = uci.get(ucidata, 'preset_dns_fallback');
		let out = (fbSec && fbSec.outbound) ? fbSec.outbound : 'auto';
		let srv = (fbSec && fbSec.server) ? String(fbSec.server).trim() : '';
		if (!fbSec) {
			let defKey = uci.get(ucidata, 'dns', 'default_server') || 'preset_dns_proxy';
			return (defKey === 'preset_dns_direct' || defKey === 'preset_dns_china' || defKey === 'default-dns') ? 'direct-out' : 'proxy-out';
		}
		if (out === 'direct-out' || out === 'proxy-out')
			return out;
		if (!srv || srv === 'local' || srv === 'wan' || srv === 'localhost')
			return 'direct-out';
		let rawHost = srv.toLowerCase().replace(/^[a-z0-9+.-]+:\/\//, '').split('/')[0];
		let bm = rawHost.match(/^\[([^\]]+)\](?::\d+)?$/);
		let h = bm ? bm[1] : ((rawHost.match(/:/g) || []).length === 1 ? rawHost.replace(/:\d+$/, '') : rawHost);
		if (/^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(h) || h === '::1' || /^(fc|fd|fe[89ab])/.test(h))
			return 'direct-out';
		const domestic = new Set([
			'223.5.5.5', '223.6.6.6', '119.29.29.29', '119.28.28.28', '1.12.12.12', '120.53.53.53',
			'114.114.114.114', '114.114.115.115', '180.76.76.76', '1.2.4.8', '210.2.4.8',
			'dns.alidns.com', 'doh.pub', 'sm2.doh.pub', 'doh.360.cn', 'dns.pub',
			'77.88.8.8', '77.88.8.1', '77.88.8.88', 'dns.yandex.ru', 'common.dot.dns.yandex.net',
			'178.22.122.100', '185.51.200.2'
		]);
		if (domestic.has(h))
			return 'direct-out';
		const foreign = new Set([
			'8.8.8.8', '8.8.4.4', 'dns.google', 'dns.google.com',
			'1.1.1.1', '1.0.0.1', 'cloudflare-dns.com', 'mozilla.cloudflare-dns.com', 'one.one.one.one',
			'9.9.9.9', '149.112.112.112', '9.9.9.11', '149.112.112.11', 'dns.quad9.net', 'dns11.quad9.net',
			'94.140.14.14', '94.140.15.15', 'dns.adguard-dns.com', 'dns.adguard.com',
			'208.67.222.222', '208.67.220.220', 'dns.opendns.com', 'doh.opendns.com',
			'dns.nextdns.io', 'freedns.controld.com'
		]);
		if (foreign.has(h))
			return 'proxy-out';
		return 'xray-route';
	},

	getGeoIPCategories() {
		return [
			['cn', 'China (CN)'],
			['private', 'Private / LAN'],
			['telegram', 'Telegram'],
			['google', 'Google'],
			['cloudflare', 'Cloudflare'],
			['cloudfront', 'CloudFront'],
			['fastly', 'Fastly'],
			['facebook', 'Facebook'],
			['netflix', 'Netflix'],
			['twitter', 'Twitter / X'],
			['tor', 'Tor'],
			['hk', 'Hong Kong (HK)'],
			['tw', 'Taiwan (TW)'],
			['jp', 'Japan (JP)'],
			['sg', 'Singapore (SG)'],
			['kr', 'Korea (KR)'],
			['us', 'United States (US)'],
			['gb', 'United Kingdom (GB)'],
			['de', 'Germany (DE)'],
			['fr', 'France (FR)'],
			['nl', 'Netherlands (NL)'],
			['au', 'Australia (AU)'],
			['ca', 'Canada (CA)'],
			['ru', 'Russia (RU)'],
			['ir', 'Iran (IR)'],
			['tm', 'Turkmenistan (TM)'],
			['tr', 'Turkey (TR)'],
			['id', 'Indonesia (ID)'],
			['vn', 'Vietnam (VN)'],
			['by', 'Belarus (BY)']
		];
	},

	getGeoSiteCategories() {
		return [
			['cn', 'China Domains (cn)'],
			['geolocation-!cn', 'Non-China Domains (geolocation-!cn)'],
			['geolocation-cn', 'China Service Domains (geolocation-cn)'],
			['private', 'Private / LAN (private)'],
			['gfw', 'GFW List (gfw)'],
			['greatfire', 'GreatFire (greatfire)'],
			['tld-cn', 'China TLDs .cn (tld-cn)'],
			['tld-!cn', 'Non-China TLDs (tld-!cn)'],
			['category-ai-!cn', 'AI Services (category-ai-!cn)'],
			['openai', 'OpenAI / ChatGPT (openai)'],
			['anthropic', 'Anthropic / Claude (anthropic)'],
			['google-gemini', 'Google Gemini (google-gemini)'],
			['github', 'GitHub (github)'],
			['category-dev', 'Developer Sites (category-dev)'],
			['category-scholar-!cn', 'Academic / Scholar (category-scholar-!cn)'],
			['category-ads-all', 'Ads Block All (category-ads-all)'],
			['category-ads', 'Ads Block Common (category-ads)'],
			['category-telemetry', 'Telemetry / Tracking (category-telemetry)'],
			['category-porn', 'Adult Content (category-porn)'],
			['google', 'Google (google)'],
			['youtube', 'YouTube (youtube)'],
			['apple', 'Apple Global (apple)'],
			['apple-cn', 'Apple China (apple-cn)'],
			['icloud', 'iCloud (icloud)'],
			['microsoft', 'Microsoft (microsoft)'],
			['amazon', 'Amazon (amazon)'],
			['cloudflare', 'Cloudflare (cloudflare)'],
			['paypal', 'PayPal (paypal)'],
			['telegram', 'Telegram (telegram)'],
			['twitter', 'Twitter / X (twitter)'],
			['facebook', 'Facebook / Meta (facebook)'],
			['instagram', 'Instagram (instagram)'],
			['whatsapp', 'WhatsApp (whatsapp)'],
			['discord', 'Discord (discord)'],
			['reddit', 'Reddit (reddit)'],
			['tiktok', 'TikTok (tiktok)'],
			['category-social-media-!cn', 'Social Media (category-social-media-!cn)'],
			['category-communication', 'Messaging / IM (category-communication)'],
			['netflix', 'Netflix (netflix)'],
			['disney', 'Disney+ (disney)'],
			['spotify', 'Spotify (spotify)'],
			['twitch', 'Twitch (twitch)'],
			['category-entertainment', 'Entertainment (category-entertainment)'],
			['category-media', 'Streaming Media (category-media)'],
			['category-games', 'All Games (category-games)'],
			['category-games-!cn', 'Non-China Games (category-games-!cn)'],
			['category-games-cn', 'China Games (category-games-cn)'],
			['steam', 'Steam (steam)'],
			['playstation', 'PlayStation (playstation)'],
			['xbox', 'Xbox (xbox)'],
			['nintendo', 'Nintendo (nintendo)'],
			['bilibili', 'Bilibili (bilibili)'],
			['baidu', 'Baidu (baidu)'],
			['alibaba', 'Alibaba / Taobao (alibaba)'],
			['aliyun', 'Aliyun (aliyun)'],
			['tencent', 'Tencent / QQ (tencent)'],
			['bytedance', 'ByteDance (bytedance)'],
			['douyin', 'Douyin (douyin)'],
			['jd', 'JD.com (jd)'],
			['zhihu', 'Zhihu (zhihu)'],
			['netease', 'NetEase / 163 (netease)'],
			['xiaomi', 'Xiaomi (xiaomi)'],
			['huawei', 'Huawei (huawei)'],
			['category-speedtest', 'Speedtest (category-speedtest)'],
			['category-public-tracker', 'BT Trackers (category-public-tracker)'],
			['category-ir', 'Iran Domains (category-ir)'],
			['category-gov-ir', 'Iran Gov (category-gov-ir)'],
			['category-ru', 'Russia Domains (category-ru)'],
			['category-gov-ru', 'Russia Gov (category-gov-ru)'],
			['tld-ru', 'Russia TLDs .ru/.rf/.su (tld-ru)'],
			['category-tm', 'Turkmenistan Domains (category-tm)']
		];
	},

	getProxyNodesMap(ucidata) {
		let proxy_nodes = {};
		uci.sections(ucidata, 'node', (res) => {
			let nodeaddr = res.address || '',
			    nodeport = res.port || '';

			proxy_nodes[res['.name']] =
				String.format('[%s] %s', res.type, res.label || ((stubValidator.apply('ip6addr', nodeaddr) ?
					String.format('[%s]', nodeaddr) : nodeaddr) + ':' + nodeport));
		});
		return proxy_nodes;
	},

	summarizeMatch(ucidata, secType, sectionId) {
		let s = uci.get(ucidata, sectionId);
		if (!s || s['.type'] !== secType)
			return '-';

		let parts = [];
		let add = (str) => { if (str) parts.push(str); };

		add(formatSummaryList('', s.domains, 4));
		add(formatSummaryList('geosite:', s.geosite, 4));
		add(formatSummaryList('geoip:', s.geoip, 4));
		add(formatSummaryList('!geoip:', s.unexpected_geoip, 3));
		if (s.ip_is_private === '1')
			add('geoip:private');
		if (s.source_ip_is_private === '1')
			add('src:private');
		add(formatSummaryList('domain:', s.domain_suffix, 3));
		add(formatSummaryList('full:', s.domain, 3));
		add(formatSummaryList('kw:', s.domain_keyword, 3));
		add(formatSummaryList('re:', s.domain_regex, 2));
		add(formatSummaryList('ip:', s.ip_cidr, 3));
		add(formatSummaryList('!ip:', s.unexpected_ip_cidr, 3));
		add(formatSummaryList('src:', s.source_ip_cidr, 2));
		add(formatSummaryList('proto:', s.protocol, 3));
		if (s.network)
			add('net:' + s.network);
		add(formatSummaryList('port:', s.port, 3));
		add(formatSummaryList('port:', s.port_range, 3));
		if (Array.isArray(s.rule_set) && s.rule_set.length)
			add('rs:' + s.rule_set.length);
		let subUrls = Array.isArray(s.rule_list_url) ? s.rule_list_url.filter(Boolean) : (s.rule_list_url ? [s.rule_list_url] : []);
		if (subUrls.length)
			add('sub:' + subUrls.length);
		if (s.rule_list_path)
			add('file:' + String(s.rule_list_path).split('/').pop());

		return parts.length ? parts.join(' | ') : _('All (default)');
	},

	openPresetModal(presetValue, proxyNodes, onCancel) {
		let labels = this.getPresetLabels();
		let presetTitle = labels[presetValue] || presetValue;
		let currentPmNode = uci.get('homeproxy', 'preset_main', 'node') || '';
		let nodeKeys = Object.keys(proxyNodes);
		let defaultNode = (currentPmNode === 'urltest' || proxyNodes[currentPmNode])
			? currentPmNode
			: (nodeKeys[0] || '');

		let selectEl = E('select', { 'class': 'cbi-input-select', 'style': 'width: 100%; max-width: 420px;' }, [
			E('option', { 'value': '' }, _('-- None / Configure later --'))
		]);
		if (currentPmNode === 'urltest') {
			let utOpt = E('option', { 'value': 'urltest' }, _('URLTest'));
			if (defaultNode === 'urltest')
				utOpt.selected = true;
			selectEl.appendChild(utOpt);
		}
		for (let id of nodeKeys) {
			let opt = E('option', { 'value': id }, proxyNodes[id]);
			if (id === defaultNode)
				opt.selected = true;
			selectEl.appendChild(opt);
		}

		let statusEl = E('div', { 'style': 'margin-top: 8px; color: #c00; font-size: 12px;' });
		let btnCancel, btnLoadOnly, btnLoadApply;

		let setBusy = (busy) => {
			selectEl.disabled = busy;
			btnCancel.disabled = busy;
			btnLoadOnly.disabled = busy;
			btnLoadApply.disabled = busy;
		};

		let doApply = (reloadService) => {
			setBusy(true);
			statusEl.textContent = '';
			let selectedNode = selectEl.value || '-';
			return callApplyPreset(presetValue, selectedNode, reloadService ? '1' : '0').then((res) => {
				if (!res || !res.result) {
					setBusy(false);
					statusEl.textContent = (res && res.error) ? res.error : _('Failed to load preset parameters.');
					return;
				}
				ui.hideModal();
				window.location.reload();
			}).catch((err) => {
				setBusy(false);
				statusEl.textContent = String(err);
			});
		};

		btnCancel = E('button', {
			'class': 'btn',
			'click': () => {
				ui.hideModal();
				if (typeof onCancel === 'function')
					onCancel();
			}
		}, _('Cancel'));

		btnLoadOnly = E('button', {
			'class': 'btn cbi-button-action',
			'click': () => doApply(false)
		}, _('Load Parameters Only'));

		btnLoadApply = E('button', {
			'class': 'btn cbi-button-save',
			'click': () => doApply(true)
		}, _('Load & Apply Now'));

		ui.showModal(_('Load preset') + ': ' + presetTitle, [
			E('p', {}, _('Loading this preset will populate visible parameters in Routing Settings, Routing Nodes (Main), Routing Rules, DNS Settings, DNS Servers, and DNS Rules so every option can be freely edited.')),
			E('p', { 'style': 'opacity: 0.85;' }, _('Your Proxy Nodes, Subscriptions, and Access Control settings will be preserved.')),
			E('div', { 'class': 'cbi-value', 'style': 'margin-top: 10px;' }, [
				E('label', { 'class': 'cbi-value-title' }, _('Primary proxy node')),
				E('div', { 'class': 'cbi-value-field' }, [ selectEl ])
			]),
			statusEl,
			E('div', { 'class': 'right', 'style': 'margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end;' }, [
				btnCancel,
				btnLoadOnly,
				btnLoadApply
			])
		]);
	}
});
