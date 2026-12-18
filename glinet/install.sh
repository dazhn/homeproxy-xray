#!/bin/sh
# Install or uninstall the native GL.iNet 4.x Web UI for XRoute.
# Usage:
#   sh xroute-glinet-ui_*.sh            # Offline self-contained install (from Release)
#   sh xroute-glinet-ui_*.sh uninstall  # Remove GL.iNet Web UI integration
#   curl -fsSL https://raw.githubusercontent.com/dazhn/xroute/main/glinet/install.sh | sh

set -e

RAW_BASE="${XROUTE_GLINET_RAW_BASE:-https://raw.githubusercontent.com/dazhn/xroute/main/glinet}"
FILES="menu.json validator.lua rpc_xroute.lua gl-sdk4-ui-xroute.common.js"

MENU_DST="/usr/share/oui/menu.d/xroute.json"
VAL_DST="/usr/share/gl-validator.d/xroute.lua"
RPC_DST="/usr/lib/oui-httpd/rpc/xroute"
JS_DST="/www/views/gl-sdk4-ui-xroute.common.js"
JS_GZ_DST="${JS_DST}.gz"

if [ "$(id -u)" -ne 0 ]; then
	echo "Please run as root." >&2
	exit 1
fi

ACTION="${1:-install}"
case "$ACTION" in
uninstall)
	rm -f "$MENU_DST" "$VAL_DST" "$RPC_DST" "$JS_DST" "$JS_GZ_DST"
	if ! /etc/init.d/nginx restart 2>/dev/null && ! /etc/init.d/nginx reload 2>/dev/null; then
		echo "Warning: failed to restart/reload nginx." >&2
	fi
	echo "XRoute GL.iNet UI uninstalled."
	exit 0
	;;
install)
	;;
*)
	echo "Usage: $0 [install|uninstall]" >&2
	exit 1
	;;
esac

TMP_DIR=""
cleanup() {
	[ -n "$TMP_DIR" ] && rm -rf "$TMP_DIR"
}
trap cleanup EXIT

SRC_DIR=""
MARKER="__XROUTE_""ARCHIVE__"
ARCHIVE_LINE=""
if [ -f "$0" ]; then
	ARCHIVE_LINE="$(awk -v m="$MARKER" '$0 == m { print NR + 1; exit 0 }' "$0" 2>/dev/null || true)"
fi

if [ -n "$ARCHIVE_LINE" ]; then
	TMP_DIR="/tmp/xroute-glinet.$$"
	mkdir -p "$TMP_DIR"
	tail -n +"$ARCHIVE_LINE" "$0" | tar -xzf - -C "$TMP_DIR"
	SRC_DIR="$TMP_DIR"
else
	SCRIPT_DIR=""
	if [ -f "$0" ]; then
		SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
	fi
	if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/menu.json" ] && [ -f "$SCRIPT_DIR/gl-sdk4-ui-xroute.common.js" ]; then
		SRC_DIR="$SCRIPT_DIR"
	else
		TMP_DIR="/tmp/xroute-glinet.$$"
		mkdir -p "$TMP_DIR"
		echo "Downloading XRoute GL.iNet UI files..."
		for f in $FILES; do
			if command -v curl >/dev/null 2>&1; then
				curl -fsSL "${RAW_BASE}/${f}" -o "${TMP_DIR}/${f}"
			elif command -v wget >/dev/null 2>&1; then
				wget -qO "${TMP_DIR}/${f}" "${RAW_BASE}/${f}"
			else
				echo "Error: neither curl nor wget is available." >&2
				exit 1
			fi
		done
		SRC_DIR="$TMP_DIR"
	fi
fi

for f in $FILES; do
	if [ ! -s "$SRC_DIR/$f" ]; then
		echo "Missing required file: $SRC_DIR/$f" >&2
		exit 1
	fi
done

mkdir -p /usr/share/oui/menu.d /usr/share/gl-validator.d /usr/lib/oui-httpd/rpc /www/views

cp "$SRC_DIR/menu.json" "$MENU_DST"
cp "$SRC_DIR/validator.lua" "$VAL_DST"
cp "$SRC_DIR/rpc_xroute.lua" "$RPC_DST"
cp "$SRC_DIR/gl-sdk4-ui-xroute.common.js" "$JS_DST"
if gzip -9c "$JS_DST" > "${JS_GZ_DST}.tmp"; then
	mv -f "${JS_GZ_DST}.tmp" "$JS_GZ_DST"
else
	rm -f "${JS_GZ_DST}.tmp"
	echo "Failed to compress $JS_DST" >&2
	exit 1
fi

chmod 644 "$MENU_DST" "$VAL_DST" "$RPC_DST" "$JS_DST" "$JS_GZ_DST"

if ! /etc/init.d/nginx restart 2>/dev/null && ! /etc/init.d/nginx reload 2>/dev/null; then
	echo "Warning: failed to restart/reload nginx; please restart nginx manually." >&2
fi
echo "XRoute GL.iNet UI installed. Refresh the GL.iNet Admin Panel to open Applications -> XRoute."
exit 0
