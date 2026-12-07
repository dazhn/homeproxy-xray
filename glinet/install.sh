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

if [ "${1:-install}" = "uninstall" ]; then
	rm -f "$MENU_DST" "$VAL_DST" "$RPC_DST" "$JS_DST" "$JS_GZ_DST"
	/etc/init.d/nginx restart 2>/dev/null || /etc/init.d/nginx reload 2>/dev/null || true
	echo "HomeProxy GL.iNet UI uninstalled."
	exit 0
fi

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
gzip -9c "$JS_DST" > "$JS_GZ_DST"

chmod 644 "$MENU_DST" "$VAL_DST" "$RPC_DST" "$JS_DST" "$JS_GZ_DST"

/etc/init.d/nginx restart 2>/dev/null || /etc/init.d/nginx reload 2>/dev/null || true
echo "HomeProxy GL.iNet UI installed. Refresh the GL.iNet Admin Panel to open Applications -> HomeProxy."
