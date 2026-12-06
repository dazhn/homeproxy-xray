#!/usr/bin/ucode
/*
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * Copyright (C) 2023-2026 ImmortalWrt.org / HomeProxy-For-Xray
 */

'use strict';

import { cursor } from 'uci';

const uci = cursor();
const uciconfig = 'homeproxy';
uci.load(uciconfig);

if (!uci.get(uciconfig, 'migration'))
	uci.set(uciconfig, 'migration', uciconfig);

/* Clean up legacy crontab entry once */
if (!uci.get(uciconfig, 'migration', 'crontab')) {
	system('sed -i "/update_crond.sh/d" "/etc/crontabs/root" 2>"/dev/null"');
	uci.set(uciconfig, 'migration', 'crontab', '1');
}

/* Remove deprecated options */
for (let sec in ['config', 'infra']) {
	if (uci.get(uciconfig, sec, 'github_token') != null)
		uci.delete(uciconfig, sec, 'github_token');
}
if (uci.get(uciconfig, 'subscription', 'allow_insecure') != null)
	uci.delete(uciconfig, 'subscription', 'allow_insecure');

uci.commit(uciconfig);
