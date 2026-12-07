#!/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
#
# Copyright (C) 2022-2025 ImmortalWrt.org

NAME="homeproxy"

RESOURCES_DIR="/etc/$NAME/resources"
mkdir -p "$RESOURCES_DIR"

RUN_DIR="/var/run/$NAME"
LOG_PATH="$RUN_DIR/$NAME.log"
mkdir -p "$RUN_DIR"

log() {
	echo -e "$(date "+%Y-%m-%d %H:%M:%S") $*" >> "$LOG_PATH"
}

to_upper() {
	echo -e "$1" | tr "[a-z]" "[A-Z]"
}

check_list_update() {
	local listtype="$1"
	local listrepo="$2"
	local listref="$3"
	local listname="$4"
	local lock="$RUN_DIR/update_resources-$listtype.lock"
	local wget="wget --timeout=10 -q"

	exec 200>"$lock"
	if ! flock -n 200 >/dev/null 2>&1; then
		log "[$(to_upper "$listtype")] A task is already running."
		return 2
	fi

	local list_info="$($wget -O- "https://api.github.com/repos/$listrepo/commits?sha=$listref&path=$listname&per_page=1")"
	local list_sha="$(printf '%s' "$list_info" | jsonfilter -qe "@[0].sha")"
	local list_ver="$(printf '%s' "$list_info" | jsonfilter -qe "@[0].commit.message" | grep -Eo "[0-9-]+" | tr -d '-')"
	if [ -z "$list_sha" ] || [ -z "$list_ver" ]; then
		log "[$(to_upper "$listtype")] Failed to get the latest version, please retry later."
		return 1
	fi

	local local_list_ver="$(cat "$RESOURCES_DIR/$listtype.ver" 2>"/dev/null" || echo "NOT FOUND")"
	if [ "$local_list_ver" = "$list_ver" ]; then
		log "[$(to_upper "$listtype")] Current version: $list_ver."
		log "[$(to_upper "$listtype")] You're already at the latest version."
		return 3
	else
		log "[$(to_upper "$listtype")] Local version: $local_list_ver, latest version: $list_ver."
	fi

	if ! $wget "https://fastly.jsdelivr.net/gh/$listrepo@$list_sha/$listname" -O "$RUN_DIR/$listname" || [ ! -s "$RUN_DIR/$listname" ]; then
		rm -f "$RUN_DIR/$listname"
		log "[$(to_upper "$listtype")] Update failed."
		return 1
	fi

	if [ "${listname##*.}" = "dat" ]; then
		if [ "$(wc -c < "$RUN_DIR/$listname")" -lt 102400 ]; then
			rm -f "$RUN_DIR/$listname"
			log "[$(to_upper "$listtype")] Downloaded file is too small, aborting."
			return 1
		fi
		if command -v sha256sum >/dev/null 2>&1; then
			local expected_sha
			expected_sha="$($wget "https://fastly.jsdelivr.net/gh/$listrepo@$list_sha/$listname.sha256sum" -O- | awk '{print $1}')"
			if [ -n "$expected_sha" ]; then
				local actual_sha
				actual_sha="$(sha256sum "$RUN_DIR/$listname" | awk '{print $1}')"
				if [ "$actual_sha" != "$expected_sha" ]; then
					rm -f "$RUN_DIR/$listname"
					log "[$(to_upper "$listtype")] SHA256 checksum mismatch (expected $expected_sha, got $actual_sha), aborting."
					return 1
				fi
				log "[$(to_upper "$listtype")] SHA256 verified ($actual_sha)."
			fi
		fi
	fi

	local target="$RESOURCES_DIR/$listtype.${listname##*.}"
	local tmp_target="$RESOURCES_DIR/.$listtype.${listname##*.}.tmp.$$"
	local ver_target="$RESOURCES_DIR/$listtype.ver"
	local tmp_ver="$RESOURCES_DIR/.$listtype.ver.tmp.$$"

	if ! cp -f "$RUN_DIR/$listname" "$tmp_target" || ! chmod 0644 "$tmp_target" || ! mv -f "$tmp_target" "$target"; then
		rm -f "$tmp_target" "$RUN_DIR/$listname"
		log "[$(to_upper "$listtype")] Failed to install updated file."
		return 1
	fi
	rm -f "$RUN_DIR/$listname"

	if printf '%s\n' "$list_ver" > "$tmp_ver" && chmod 0644 "$tmp_ver"; then
		mv -f "$tmp_ver" "$ver_target"
	else
		rm -f "$tmp_ver"
	fi
	log "[$(to_upper "$listtype")] Successfully updated."

	return 0
}

case "$1" in
"geoip")
	check_list_update "$1" "Loyalsoldier/v2ray-rules-dat" "release" "geoip.dat"
	;;
"geosite")
	check_list_update "$1" "Loyalsoldier/v2ray-rules-dat" "release" "geosite.dat"
	;;
*)
	echo -e "Usage: $0 <geoip / geosite>"
	exit 1
	;;
esac
