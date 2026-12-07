#!/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
#
# Copyright (C) 2022-2023 ImmortalWrt.org

NAME="homeproxy"

log_max_size="50" #KB
main_log_file="/var/run/$NAME/$NAME.log"
xrayc_log_file="/var/run/$NAME/xray-c.log"

while true; do
	sleep 180
	for i in "$main_log_file" "$xrayc_log_file"; do
		[ -s "$i" ] || continue
		size="$(wc -c < "$i" 2>/dev/null || echo 0)"
		[ "$(( ${size:-0} / 1024 ))" -lt "$log_max_size" ] || : > "$i"
	done
done
