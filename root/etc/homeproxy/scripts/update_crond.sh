#!/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
#
# Copyright (C) 2023 ImmortalWrt.org

SCRIPTS_DIR="/etc/homeproxy/scripts"

res_updated="0"
for i in "geoip" "geosite"; do
	if "$SCRIPTS_DIR"/update_resources.sh "$i"; then
		res_updated="1"
	fi
done

"$SCRIPTS_DIR"/update_subscriptions.uc

if [ "$res_updated" = "1" ] && [ "$(uci -q get homeproxy.config.enabled)" = "1" ]; then
	/etc/init.d/homeproxy reload >/dev/null 2>&1
fi
