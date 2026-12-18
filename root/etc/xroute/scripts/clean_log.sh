#!/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
#
# Copyright (C) 2022-2026 ImmortalWrt.org / XRoute

NAME="xroute"

main_max_kb="128"
xray_max_kb="256"
main_log_file="/var/run/$NAME/$NAME.log"
xrayc_log_file="/var/run/$NAME/xray-c.log"

get_api_port() {
	local p
	p="$(uci -q get "$NAME.infra.api_port")"
	case "$p" in
		''|*[!0-9]*) p="5329" ;;
	esac
	echo "$p"
}

trim_log() {
	local file="$1"
	local max_kb="$2"
	local keep_lines="$3"
	local is_xray="$4"
	[ -s "$file" ] || return 0
	local size
	size="$(wc -c < "$file" 2>/dev/null || echo 0)"
	[ "$(( ${size:-0} / 1024 ))" -lt "$max_kb" ] && return 0
	local tmp="${file}.trim"
	if tail -n "$keep_lines" "$file" > "$tmp" 2>/dev/null; then
		cat "$tmp" > "$file" 2>/dev/null
		rm -f "$tmp"
	else
		: > "$file"
	fi
	if [ "$is_xray" = "1" ] && [ -x /usr/bin/xray ]; then
		/usr/bin/xray api restartlogger --server="127.0.0.1:$(get_api_port)" -t 2 >/dev/null 2>&1 || true
	fi
}

while true; do
	sleep 60
	trim_log "$main_log_file" "$main_max_kb" 400 0
	trim_log "$xrayc_log_file" "$xray_max_kb" 1500 1
done
