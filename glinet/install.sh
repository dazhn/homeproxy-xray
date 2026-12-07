#!/bin/sh
# Install or uninstall the native GL.iNet 4.x Web UI for HomeProxy-Xray.
# Usage:
#   sh install.sh            # Install / update from current directory
#   sh install.sh uninstall  # Remove GL.iNet Web UI integration

set -e

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"

MENU_DST="/usr/share/oui/menu.d/homeproxy.json"
VAL_DST="/usr/share/gl-validator.d/homeproxy.lua"
RPC_DST="/usr/lib/oui-httpd/rpc/homeproxy"
JS_DST="/www/views/gl-sdk4-ui-homeproxy.common.js"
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
	echo "HomeProxy GL.iNet UI uninstalled."
	exit 0
	;;
install)
	;;
*)
	echo "Usage: $0 [install|uninstall]" >&2
	exit 1
	;;
esac

for f in menu.json validator.lua rpc_homeproxy.lua gl-sdk4-ui-homeproxy.common.js; do
	if [ ! -f "$SCRIPT_DIR/$f" ]; then
		echo "Missing required file: $SCRIPT_DIR/$f" >&2
		exit 1
	fi
done

mkdir -p /usr/share/oui/menu.d /usr/share/gl-validator.d /usr/lib/oui-httpd/rpc /www/views

cp "$SCRIPT_DIR/menu.json" "$MENU_DST"
cp "$SCRIPT_DIR/validator.lua" "$VAL_DST"
cp "$SCRIPT_DIR/rpc_homeproxy.lua" "$RPC_DST"
cp "$SCRIPT_DIR/gl-sdk4-ui-homeproxy.common.js" "$JS_DST"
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
echo "HomeProxy GL.iNet UI installed. Refresh the GL.iNet Admin Panel to open Applications -> HomeProxy."
