#!/usr/bin/ucode

'use strict';

import { access, open, popen, readfile, writefile } from 'fs';
import {
	AF_INET, IPPROTO_UDP, POLLIN, SOCK_DGRAM,
	create as create_socket, poll
} from 'socket';

import { getTime, isEmpty, shellQuote } from 'homeproxy';

const dnsmasq_dir = getenv('HP_DNSMASQ_DIR');
const dns_port = int(getenv('HP_DNS_PORT'));
const force_proxy_file = getenv('HP_FORCE_PROXY_FILE') || '/var/run/homeproxy/force_proxy_domains.txt';
const run_dir = '/var/run/homeproxy';

if (isEmpty(dnsmasq_dir) || !dns_port || dns_port < 1 || dns_port > 65535) {
	warn('Invalid dns-guard configuration.\n');
	exit(1);
}

function log(message) {
	const logfile = open(run_dir + '/homeproxy.log', 'a');
	if (logfile) {
		logfile.write(`${getTime()} [DNS-GUARD] ${message}\n`);
		logfile.close();
	}
	warn(message + '\n');
}

function dnsmasq_has_nftset() {
	const fd = popen('dnsmasq --version 2>/dev/null');
	if (!fd)
		return false;
	const out = fd.read('all') || '';
	fd.close();
	return !!match(out, /(^|[ \t\r\n])nftset([ \t\r\n]|$)/);
}

function dns_query_is_healthy() {
	const sock = create_socket(AF_INET, SOCK_DGRAM, IPPROTO_UDP);
	if (!sock)
		return false;

	const id = 0x4850;
	let query = sprintf('%c%c%c%c%c%c%c%c%c%c%c%c',
		id >> 8, id & 0xff, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0);
	for (let label in ['healthcheck', 'homeproxy', 'internal'])
		query += sprintf('%c%s', length(label), label);
	query += '\x00\x00\x01\x00\x01';

	let healthy = false;
	if (sock.connect('127.0.0.1', dns_port) && sock.send(query) === length(query)) {
		const events = poll(1500, sock);
		if (events && length(events) && (events[0][1] & POLLIN)) {
			const reply = sock.recv(512);
			healthy = length(reply) >= 12 &&
				ord(reply, 0) === (id >> 8) &&
				ord(reply, 1) === (id & 0xff) &&
				(ord(reply, 2) & 0x80) !== 0 &&
				(ord(reply, 3) & 0x0f) !== 2;
		}
	}

	sock.close();
	return healthy;
}

function build_redirect_conf() {
	let lines = [
		'no-poll',
		'no-resolv',
		`server=127.0.0.1#${dns_port}`
	];

	const raw_domains = readfile(force_proxy_file);
	if (!isEmpty(raw_domains)) {
		const doms = filter(map(split(trim(raw_domains), /[\r\n]+/), (d) => trim(d)), (d) => !isEmpty(d));
		if (length(doms)) {
			if (dnsmasq_has_nftset()) {
				for (let d in doms)
					push(lines, `nftset=/${d}/4#inet#homeproxy#homeproxy_force_proxy_v4,6#inet#homeproxy#homeproxy_force_proxy_v6`);
			} else {
				log('dnsmasq lacks nftset support (dnsmasq-full required); K1 dynamic force-proxy set degraded.');
			}
		}
	}

	return join('\n', lines) + '\n';
}

function enable_dnsmasq_proxy() {
	const include_file = dnsmasq_dir + '/../dnsmasq-homeproxy.conf';
	const redirect_file = dnsmasq_dir + '/redirect-dns.conf';
	if (system('/bin/mkdir -p ' + shellQuote(dnsmasq_dir)) !== 0) {
		log('Failed to create dnsmasq configuration directory.');
		return false;
	}

	if (writefile(include_file, `conf-dir=${dnsmasq_dir}\n`) === null ||
	    writefile(redirect_file, build_redirect_conf()) === null) {
		system('/bin/rm -f ' + shellQuote(redirect_file));
		log('Failed to write dnsmasq proxy configuration.');
		return false;
	}

	if (system('/etc/init.d/dnsmasq restart >/dev/null 2>&1') !== 0) {
		system('/bin/rm -f ' + shellQuote(redirect_file));
		system('/etc/init.d/dnsmasq restart >/dev/null 2>&1');
		log('Failed to restart dnsmasq with Xray DNS enabled; reverted to system DNS.');
		return false;
	}

	log('Xray DNS is healthy; dnsmasq now forwards to Xray.');
	return true;
}

function disable_dnsmasq_proxy() {
	const redirect_file = dnsmasq_dir + '/redirect-dns.conf';
	if (system('/bin/rm -f ' + shellQuote(redirect_file)) !== 0) {
		log('Failed to remove dnsmasq Xray forwarding configuration.');
		return false;
	}

	if (system('/etc/init.d/dnsmasq restart >/dev/null 2>&1') !== 0) {
		log('Failed to restart dnsmasq after Xray DNS failure.');
		return false;
	}

	log('Xray DNS failed three consecutive probes; dnsmasq reverted to system DNS.');
	return true;
}

if (!access(run_dir))
	system('/bin/mkdir -p ' + shellQuote(run_dir));

log('Waiting for the Xray DNS listener.');
while (!dns_query_is_healthy())
	system('/bin/sleep 1');

let redirect_enabled = enable_dnsmasq_proxy();
let failures = 0;
let enable_backoff = 0;

while (true) {
	system('/bin/sleep 10');

	if (dns_query_is_healthy()) {
		failures = 0;
		if (!redirect_enabled) {
			if (enable_backoff > 0) {
				enable_backoff--;
			} else {
				redirect_enabled = enable_dnsmasq_proxy();
				if (!redirect_enabled)
					enable_backoff = 6;
			}
		}
		continue;
	}

	if (redirect_enabled) {
		failures++;
		if (failures >= 3 && disable_dnsmasq_proxy()) {
			redirect_enabled = false;
			failures = 0;
			enable_backoff = 0;
		}
	}
}
