/*
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * Copyright (C) 2022-2026 ImmortalWrt.org / XRoute
 */

'use strict';
'require baseclass';
'require dom';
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

const callUciCommit = rpc.declare({
	object: 'uci',
	method: 'commit',
	params: ['config']
});

const callApplyPreset = rpc.declare({
	object: 'luci.xroute',
	method: 'preset_apply',
	params: ['preset', 'node', 'reload'],
	expect: { '': {} }
});

const callSetMainNode = rpc.declare({
	object: 'luci.xroute',
	method: 'set_main_node',
	params: ['node', 'reload'],
	expect: { '': {} }
});

const callNodeHotOp = rpc.declare({
	object: 'luci.xroute',
	method: 'node_hot_op',
	params: ['action', 'node'],
	expect: { '': {} }
});

const callServiceAction = rpc.declare({
	object: 'luci.xroute',
	method: 'service_action',
	params: ['action'],
	expect: { '': {} }
});

const callModeStatus = rpc.declare({
	object: 'luci.xroute',
	method: 'mode_status',
	expect: { '': {} }
});

const callSetMode = rpc.declare({
	object: 'luci.xroute',
	method: 'set_mode',
	params: ['mode'],
	expect: { '': {} }
});

const callLatencyCheck = rpc.declare({
	object: 'luci.xroute',
	method: 'latency_check',
	params: ['site'],
	expect: { '': {} }
});

const callEgressIp = rpc.declare({
	object: 'luci.xroute',
	method: 'egress_ip',
	expect: { '': {} }
});

const callResVersion = rpc.declare({
	object: 'luci.xroute',
	method: 'resources_get_version',
	params: ['type'],
	expect: { '': {} }
});

const callResUpdate = rpc.declare({
	object: 'luci.xroute',
	method: 'resources_update',
	params: ['type', 'lang', 'async'],
	expect: { '': {} }
});

const callLogClean = rpc.declare({
	object: 'luci.xroute',
	method: 'log_clean',
	params: ['type'],
	expect: { '': {} }
});

const callMergedLogRead = rpc.declare({
	object: 'luci.xroute',
	method: 'merged_log_read',
	expect: { '': {} }
});

const callConntrackFlush = rpc.declare({
	object: 'luci.xroute',
	method: 'conntrack_flush',
	expect: { '': {} }
});

const callRuntimeStatus = rpc.declare({
	object: 'luci.xroute',
	method: 'runtime_status',
	expect: { '': {} }
});

const callGeoLookup = rpc.declare({
	object: 'luci.xroute',
	method: 'geo_lookup',
	params: ['query', 'action'],
	expect: { '': {} }
});

const callBindDhcpLease = rpc.declare({
	object: 'luci.xroute',
	method: 'bind_dhcp_lease',
	params: ['mac', 'ip', 'name'],
	expect: { '': {} }
});

const callDnsCaptureToggle = rpc.declare({
	object: 'luci.xroute',
	method: 'dns_capture_toggle',
	params: ['enable'],
	expect: { '': {} }
});

const callDnsUnmatchedList = rpc.declare({
	object: 'luci.xroute',
	method: 'dns_unmatched_list',
	expect: { '': {} }
});

const callHotRuleAdd = rpc.declare({
	object: 'luci.xroute',
	method: 'hot_rule_add',
	params: ['domain', 'action'],
	expect: { '': {} }
});

const callUpdateRuleSubs = rpc.declare({
	object: 'luci.xroute',
	method: 'update_rule_subs',
	expect: { '': {} }
});

const callUpdateSubscriptions = rpc.declare({
	object: 'luci.xroute',
	method: 'update_subscriptions',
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

function injectCommonStyles() {
	if (typeof document === 'undefined' || document.getElementById('xr-common-styles'))
		return;

	let style = document.createElement('style');
	style.id = 'xr-common-styles';
	style.textContent = `
.xr-dash-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 12px;
	margin-bottom: 12px;
}
@media (max-width: 960px) {
	.xr-dash-grid { grid-template-columns: 1fr; }
}
.xr-card {
	border: 1px solid rgba(128, 128, 128, 0.24);
	border-radius: 4px;
	padding: 12px 14px;
	background: rgba(128, 128, 128, 0.025);
	display: flex;
	flex-direction: column;
	gap: 10px;
	box-sizing: border-box;
	min-width: 0;
}
.xr-card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	font-weight: 600;
	font-size: 13.5px;
	padding-bottom: 8px;
	border-bottom: 1px solid rgba(128, 128, 128, 0.18);
	min-height: 32px;
	box-sizing: border-box;
}
.xr-row {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;
	font-size: 13px;
}
.xr-rowbox {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 4px 0;
	min-width: 0;
	box-sizing: border-box;
}
.xr-rowbox + .xr-rowbox {
	border-top: 1px solid rgba(128, 128, 128, 0.14);
	padding-top: 8px;
}
.xr-seg {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	border: 1px solid rgba(128, 128, 128, 0.28);
	border-radius: 4px;
	overflow: hidden;
}
.xr-seg-btn {
	height: 26px;
	line-height: 24px;
	padding: 0 10px;
	border: none;
	border-right: 1px solid rgba(128, 128, 128, 0.22);
	background: transparent;
	color: inherit;
	opacity: 0.72;
	cursor: pointer;
	font-size: 12px;
	font-weight: 500;
}
.xr-seg-btn:last-child { border-right: none; }
.xr-seg-btn:hover:not(:disabled) { opacity: 1; background: rgba(128, 128, 128, 0.08); }
.xr-seg-btn.active {
	background: rgba(128, 128, 128, 0.2);
	opacity: 1;
	font-weight: 600;
}
.xr-seg-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.xr-badge {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	padding: 1px 7px;
	border-radius: 3px;
	font-size: 12px;
	font-weight: 600;
	line-height: 1.45;
	white-space: nowrap;
	font-variant-numeric: tabular-nums;
}
.xr-badge-ok { background: rgba(46, 160, 67, 0.14); color: #2da44e; }
.xr-badge-err { background: rgba(207, 34, 46, 0.14); color: #cf222e; }
.xr-badge-warn { background: rgba(191, 135, 0, 0.15); color: #9a6700; }
.xr-badge-info,
.xr-badge-purple,
.xr-badge-muted { background: rgba(128, 128, 128, 0.13); color: inherit; }

.xr-proto {
	display: inline-block;
	padding: 1px 5px;
	border-radius: 3px;
	font-size: 11px;
	font-weight: 600;
	font-family: ui-monospace, SFMono-Regular, Consolas, Monaco, monospace;
	text-transform: uppercase;
	background: rgba(128, 128, 128, 0.1);
	border: 1px solid rgba(128, 128, 128, 0.24);
	white-space: nowrap;
}
.xr-proto-nft,
.xr-proto-chain {
	background: rgba(128, 128, 128, 0.16);
}

.xr-geo-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 8px;
}
.xr-geo-tile {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 6px;
	padding: 4px 8px;
	border-radius: 4px;
	border: 1px solid rgba(128, 128, 128, 0.2);
	min-height: 34px;
	box-sizing: border-box;
}
.xr-lat-grid {
	display: grid;
	grid-template-columns: 0.72fr 0.72fr 1.56fr;
	gap: 8px;
	margin-top: auto;
}
@media (max-width: 560px) {
	.xr-lat-grid { grid-template-columns: 1fr; }
}
.xr-lat-tile {
	display: flex;
	flex-direction: column;
	gap: 2px;
	padding: 5px 8px;
	border-radius: 4px;
	border: 1px solid rgba(128, 128, 128, 0.2);
	min-width: 0;
	cursor: pointer;
}
.xr-lat-tile:hover {
	background: rgba(128, 128, 128, 0.06);
	border-color: rgba(128, 128, 128, 0.4);
}
.xr-lat-lbl { font-size: 11.5px; opacity: 0.72; }
.xr-lat-val {
	font-size: 12.5px;
	font-weight: 600;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-variant-numeric: tabular-nums;
}

.xr-tag {
	display: inline-flex;
	align-items: center;
	gap: 5px;
	padding: 2px 7px;
	border-radius: 3px;
	background: rgba(128, 128, 128, 0.1);
	border: 1px solid rgba(128, 128, 128, 0.24);
	font-size: 12px;
	max-width: 100%;
}
.xr-tag-x {
	cursor: pointer;
	font-weight: 700;
	opacity: 0.68;
	padding: 0 2px;
}
.xr-tag-x:hover { opacity: 1; color: #cf222e; }

.xr-chk {
	width: 15px;
	height: 15px;
	margin: 0;
	cursor: pointer;
	vertical-align: middle;
	flex-shrink: 0;
}
.xr-chk:disabled { cursor: not-allowed; opacity: 0.5; }

.xr-grp-box {
	display: flex;
	flex-direction: column;
	gap: 9px;
	padding: 10px 0 2px 0;
	border-top: 1px solid rgba(128, 128, 128, 0.16);
}
.xr-grp-box:first-of-type {
	border-top: none;
	padding-top: 0;
}
.xr-grp-title {
	font-size: 12.5px;
	font-weight: 600;
	opacity: 0.85;
}
.xr-grid-3c {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 10px;
}
.xr-grid-2c {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 10px;
}
.xr-grid-geo {
	display: grid;
	grid-template-columns: 1.4fr 1fr;
	gap: 12px;
	align-items: stretch;
}
@media (max-width: 820px) {
	.xr-grid-3c, .xr-grid-2c, .xr-grid-geo { grid-template-columns: 1fr; }
}
.xr-dns-tile {
	display: flex;
	flex-direction: column;
	gap: 5px;
	min-width: 0;
}
.xr-field {
	display: flex;
	flex-direction: column;
	gap: 4px;
	min-width: 0;
}
.xr-field-lbl {
	font-size: 12px;
	font-weight: 600;
	opacity: 0.85;
}
.xr-pick-pills {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	width: 100%;
}
.xr-pick-pill {
	padding: 1px 7px;
	border-radius: 3px;
	border: 1px solid rgba(128, 128, 128, 0.28);
	background: transparent;
	color: inherit;
	font-size: 11.5px;
	cursor: pointer;
	user-select: none;
}
.xr-pick-pill:hover {
	background: rgba(128, 128, 128, 0.1);
}
.xr-pick-pill.on {
	background: rgba(128, 128, 128, 0.22);
	border-color: rgba(128, 128, 128, 0.55);
	font-weight: 600;
}

.xr-tbl-wrap {
	width: 100%;
	overflow-x: auto;
	border: 1px solid rgba(128, 128, 128, 0.2);
	border-radius: 4px;
}
.xr-tbl {
	width: 100%;
	border-collapse: collapse;
	font-size: 13px;
}
.xr-tbl th, .xr-tbl td {
	padding: 7px 10px;
	text-align: left;
	border-bottom: 1px solid rgba(128, 128, 128, 0.14);
	vertical-align: middle;
}
.xr-tbl tbody tr:last-child td { border-bottom: none; }
.xr-tbl tbody tr:hover { background: rgba(128, 128, 128, 0.04); }
.xr-tbl th {
	font-weight: 600;
	font-size: 12px;
	opacity: 0.78;
	background: rgba(128, 128, 128, 0.05);
	white-space: nowrap;
}
.xr-tbl tr.disabled-row { opacity: 0.5; }
.xr-tbl tr.disabled-row:hover { opacity: 0.85; }
.xr-subsec-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 4px 2px;
}
.xr-modal-sec {
	padding: 0 0 10px 0;
	border-bottom: 1px solid rgba(128, 128, 128, 0.16);
	margin-bottom: 10px;
}
.xr-modal-sec:last-child {
	border-bottom: none;
	margin-bottom: 0;
	padding-bottom: 0;
}
.xr-modal-sec-title {
	font-size: 12.5px;
	font-weight: 600;
	margin-bottom: 8px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}
.xr-toast {
	position: fixed;
	bottom: 20px;
	right: 20px;
	z-index: 10000;
	padding: 8px 14px;
	border-radius: 4px;
	background: #2b2f36;
	color: #f3f4f6;
	font-size: 12.5px;
	border: 1px solid rgba(255, 255, 255, 0.14);
	box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
	max-width: 400px;
}
.xr-toast.err { border-left: 3px solid #cf222e; }
.xr-toast.ok { border-left: 3px solid #2da44e; }
.xr-btn-compact {
	padding: 2px 9px !important;
	min-height: 26px !important;
	line-height: 1.35 !important;
	font-size: 12px !important;
}
`;
	document.head.appendChild(style);
}

function injectModalStyles() {
	injectCommonStyles();
	if (typeof document === 'undefined' || document.getElementById('xr-modal-styles'))
		return;

	let style = document.createElement('style');
	style.id = 'xr-modal-styles';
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
#cbi-xroute-routing_rule .cbi-section-table th,
#cbi-xroute-routing_rule .cbi-section-table td {
	white-space: nowrap;
	vertical-align: middle;
}
#cbi-xroute-routing_rule .cbi-section-table td[data-name="_match_summary"] {
	white-space: normal !important;
	word-break: break-word;
	overflow-wrap: anywhere;
	min-width: 180px;
	line-height: 1.45;
}
#cbi-xroute-routing_rule .cbi-section-table td.cbi-section-actions > div {
	display: inline-flex;
	flex-wrap: nowrap;
	gap: 4px;
	white-space: nowrap;
}
`;
	document.head.appendChild(style);
}

let toastTimer = null;
function showToast(msg, kind) {
	injectCommonStyles();
	let existing = document.getElementById('xr-toast-el');
	if (existing)
		existing.remove();
	if (toastTimer) {
		clearTimeout(toastTimer);
		toastTimer = null;
	}
	let autoErr = /fail|error|invalid|required|失败|错误/i.test(String(msg || ''));
	let cls = kind || (autoErr ? 'err' : 'ok');
	let el = E('div', { 'id': 'xr-toast-el', 'class': 'xr-toast ' + cls }, String(msg || ''));
	document.body.appendChild(el);
	toastTimer = setTimeout(() => {
		el.remove();
		toastTimer = null;
	}, 2800);
}

function createSwitch(checked, onToggle, disabled) {
	let chk = E('input', Object.assign({
		'type': 'checkbox',
		'class': 'xr-chk',
		'change': () => {
			if (chk.disabled)
				return;
			if (typeof onToggle === 'function')
				onToggle(!!chk.checked, chk);
		}
	}, checked ? { 'checked': '' } : {}, disabled ? { 'disabled': '' } : {}));
	chk._setChecked = (v) => {
		chk.checked = !!v;
	};
	return chk;
}

function parseTags(str) {
	return String(str || '').split(/[\r\n,]+/).map((s) => s.trim()).filter(Boolean);
}

function createGeoPicker(opts) {
	let getValue = opts.getValue;
	let setValue = opts.setValue;
	let placeholder = opts.placeholder || '';
	let groups = opts.groups || [];
	let quickList = opts.quickList || [];

	let tagsWrap = E('div', { 'class': 'xr-row', 'style': 'gap:4px;' });
	let pillsWrap = E('div', { 'class': 'xr-pick-pills' });
	let inputEl = E('input', {
		'type': 'text',
		'class': 'cbi-input-text',
		'style': 'flex:1; min-width:120px; width:auto;',
		'placeholder': placeholder,
		'value': getValue() || ''
	});

	let selEl = E('select', {
		'class': 'cbi-input-select',
		'style': 'width:170px; flex-shrink:0;'
	}, [
		E('option', { 'value': '' }, '+ ' + _('Pick from list...')),
		...groups.map(([gLabel, items]) =>
			E('optgroup', { 'label': gLabel }, items.map(([val, lbl]) =>
				E('option', { 'value': val }, lbl)
			))
		)
	]);

	let toggleTag = (tag) => {
		let arr = parseTags(getValue());
		let idx = arr.indexOf(tag);
		if (idx >= 0)
			arr.splice(idx, 1);
		else
			arr.push(tag);
		setValue(arr.join(','));
		sync();
	};
	let addTag = (tag) => {
		if (!tag)
			return;
		let arr = parseTags(getValue());
		if (arr.indexOf(tag) < 0)
			arr.push(tag);
		setValue(arr.join(','));
		sync();
	};

	let sync = () => {
		let curStr = getValue() || '';
		let selected = parseTags(curStr);
		if (inputEl.value !== curStr)
			inputEl.value = curStr;
		tagsWrap.style.display = selected.length ? 'flex' : 'none';
		dom.content(tagsWrap, selected.map((tag) =>
			E('span', { 'class': 'xr-tag' }, [
				E('span', {}, tag),
				E('span', { 'class': 'xr-tag-x', 'click': () => toggleTag(tag) }, '×')
			])
		));
		dom.content(pillsWrap, quickList.map((tag) => {
			let on = selected.indexOf(tag) >= 0;
			return E('span', {
				'class': 'xr-pick-pill' + (on ? ' on' : ''),
				'click': () => toggleTag(tag)
			}, (on ? '✓ ' : '+ ') + tag);
		}));
	};

	selEl.addEventListener('change', () => {
		if (selEl.value)
			addTag(selEl.value);
		selEl.value = '';
	});
	inputEl.addEventListener('input', () => {
		setValue(inputEl.value);
		sync();
	});

	sync();
	return E('div', { 'style': 'display:flex; flex-direction:column; gap:6px; width:100%;' }, [
		tagsWrap,
		E('div', { 'class': 'xr-row', 'style': 'flex-wrap:nowrap; gap:6px;' }, [ selEl, inputEl ]),
		pillsWrap
	]);
}

function copyTextWithFallback(text, btn) {
	let done = () => {
		if (btn) {
			let orig = btn.textContent;
			btn.textContent = _('Copied!');
			setTimeout(() => { btn.textContent = orig; }, 1400);
		} else {
			showToast(_('Copied!'), 'ok');
		}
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

return baseclass.extend({
	injectCommonStyles,
	injectModalStyles,
	showToast,
	createSwitch,
	createGeoPicker,
	copyTextWithFallback,
	callServiceList,
	callUciCommit,
	callApplyPreset,
	callSetMainNode,
	callNodeHotOp,
	callServiceAction,
	callModeStatus,
	callSetMode,
	callLatencyCheck,
	callEgressIp,
	callResVersion,
	callResUpdate,
	callLogClean,
	callMergedLogRead,
	callConntrackFlush,
	callRuntimeStatus,
	callGeoLookup,
	callBindDhcpLease,
	callDnsCaptureToggle,
	callDnsUnmatchedList,
	callHotRuleAdd,
	callUpdateRuleSubs,
	callUpdateSubscriptions,
	stubValidator,

	commitUci() {
		return uci.save()
			.then(() => callUciCommit('xroute'))
			.then(() => {
				if (ui.changes && typeof ui.changes.init === 'function')
					ui.changes.init();
				return true;
			});
	},

	commitAndSmartReload() {
		return this.commitUci()
			.then(() => callServiceAction('smart_reload'))
			.catch(() => uci.apply().then(() => ({ result: true, apply_mode: 'full' })));
	},

	commitAndReloadIfRunning() {
		return this.commitUci()
			.then(() => callServiceAction('reload_if_running'))
			.catch(() => uci.apply().then(() => ({ result: true })));
	},

	applyModeHint(mode) {
		if (mode === 'hot') return ' (' + _('hot-applied') + ')';
		if (mode === 'fast') return ' (' + _('fast Xray reload') + ')';
		if (mode === 'full') return ' (' + _('full reload') + ')';
		if (mode === 'noop') return ' (' + _('no change') + ')';
		return '';
	},

	formatVersionDate(v) {
		if (!v) return _('not found');
		let s = String(v);
		return /^\d{8}/.test(s) ? (s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8)) : s;
	},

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

	getRuleLabelMap() {
		return {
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
			'Quick Direct Domains': _('Quick Direct Domains'),
			'Quick Proxy Domains': _('Quick Proxy Domains'),
			'Quick Block Domains': _('Quick Block Domains'),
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
	},

	translateRuleLabel(lbl) {
		let map = this.getRuleLabelMap();
		return map[lbl] || lbl;
	},

	getGeoSiteGroups() {
		return [
			[_('Core Routing'), [
				['cn', 'China (cn)'], ['geolocation-!cn', 'Non-China (geolocation-!cn)'], ['gfw', 'GFW List (gfw)'],
				['greatfire', 'GreatFire'], ['private', 'Private / LAN (private)'], ['tld-cn', '.cn TLDs (tld-cn)'], ['tld-!cn', 'Non-.cn TLDs (tld-!cn)']
			]],
			[_('AI & Dev'), [
				['openai', 'OpenAI / ChatGPT'], ['anthropic', 'Anthropic / Claude'], ['google-gemini', 'Google Gemini'],
				['category-ai-!cn', 'AI Services (category-ai-!cn)'], ['github', 'GitHub'], ['gitlab', 'GitLab'],
				['docker', 'Docker'], ['jetbrains', 'JetBrains'], ['category-dev', 'Developer Sites']
			]],
			[_('Tech & Cloud'), [
				['google', 'Google'], ['youtube', 'YouTube'], ['apple', 'Apple'], ['apple-cn', 'Apple China'],
				['icloud', 'iCloud'], ['microsoft', 'Microsoft'], ['microsoft@cn', 'Microsoft China'],
				['cloudflare', 'Cloudflare'], ['amazon', 'Amazon'], ['meta', 'Meta / Facebook']
			]],
			[_('Social & IM'), [
				['telegram', 'Telegram'], ['twitter', 'X / Twitter'], ['discord', 'Discord'],
				['reddit', 'Reddit'], ['instagram', 'Instagram'], ['whatsapp', 'WhatsApp'],
				['line', 'LINE'], ['signal', 'Signal'], ['wikipedia', 'Wikipedia']
			]],
			[_('Streaming & Games'), [
				['netflix', 'Netflix'], ['disney', 'Disney+'], ['spotify', 'Spotify'], ['tiktok', 'TikTok'],
				['twitch', 'Twitch'], ['hulu', 'Hulu'], ['bahamut', 'Bahamut'], ['bilibili', 'Bilibili'],
				['pixiv', 'Pixiv'], ['steam', 'Steam'], ['steam@cn', 'Steam China'],
				['epicgames', 'Epic Games'], ['playstation', 'PlayStation'], ['nintendo', 'Nintendo']
			]],
			[_('Ads & Telemetry'), [
				['category-ads-all', 'All Ads (category-ads-all)'], ['category-httpdns-cn', 'CN HTTPDNS'],
				['win-spy', 'Windows Telemetry'], ['category-ads-ir', 'Iran Ads']
			]],
			[_('CN & Regions'), [
				['alibaba', 'Alibaba'], ['tencent', 'Tencent'], ['bytedance', 'ByteDance'], ['baidu', 'Baidu'],
				['jd', 'JD.com'], ['netease', 'NetEase'], ['category-games@cn', 'China Games'],
				['ir', 'Iran (ir)'], ['ru', 'Russia (ru)'], ['tr', 'Turkey (tr)'], ['id', 'Indonesia (id)'], ['vn', 'Vietnam (vn)'], ['by', 'Belarus (by)']
			]]
		];
	},

	getGeoSiteQuick() {
		return ['cn', 'geolocation-!cn', 'gfw', 'google', 'youtube', 'openai', 'anthropic', 'github', 'telegram', 'netflix', 'apple', 'microsoft', 'steam', 'category-ads-all'];
	},

	getGeoIPGroups() {
		return [
			[_('Core & Regions'), [
				['private', 'Private / LAN (private)'], ['cn', 'China (cn)'], ['hk', 'Hong Kong (hk)'], ['tw', 'Taiwan (tw)'],
				['jp', 'Japan (jp)'], ['sg', 'Singapore (sg)'], ['kr', 'Korea (kr)'], ['us', 'United States (us)'],
				['gb', 'United Kingdom (gb)'], ['de', 'Germany (de)'], ['fr', 'France (fr)'], ['ca', 'Canada (ca)'],
				['au', 'Australia (au)'], ['nl', 'Netherlands (nl)'], ['ru', 'Russia (ru)'], ['ir', 'Iran (ir)'],
				['tr', 'Turkey (tr)'], ['id', 'Indonesia (id)'], ['vn', 'Vietnam (vn)'], ['by', 'Belarus (by)']
			]],
			[_('Service IPs'), [
				['telegram', 'Telegram'], ['google', 'Google'], ['facebook', 'Facebook / Meta'],
				['twitter', 'X / Twitter'], ['netflix', 'Netflix'], ['cloudflare', 'Cloudflare'],
				['cloudfront', 'CloudFront'], ['fastly', 'Fastly']
			]]
		];
	},

	getGeoIPQuick() {
		return ['private', 'cn', 'hk', 'tw', 'jp', 'sg', 'us', 'telegram', 'google', 'cloudflare'];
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
			let fallback = (res.type === 'chain')
				? res['.name']
				: ((stubValidator.apply('ip6addr', nodeaddr) ? String.format('[%s]', nodeaddr) : nodeaddr) + ':' + nodeport);

			proxy_nodes[res['.name']] =
				String.format('[%s] %s', res.type || 'node', res.label || fallback);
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
		let currentPmNode = uci.get('xroute', 'config', 'main_node') || uci.get('xroute', 'preset_main', 'node') || '';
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

		let statusEl = E('div', { 'style': 'margin-top: 8px; color: #dc2626; font-size: 12px;' });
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
