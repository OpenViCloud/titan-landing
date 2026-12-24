#!/bin/sh
# Writes /etc/nginx/security-headers.conf before nginx starts: the template with the API's origin of this
# environment's config.json in it, so one image serves every environment (titan-ops architecture/security-headers.md#security-headers).
# The nginx image runs every executable *.sh of /docker-entrypoint.d.
set -eu
config="${CONFIG_JSON:-/usr/share/nginx/html/config.json}"
nginx="${NGINX_DIR:-/etc/nginx}"

# scheme://host[:port] of the URL under a key, or nothing. The characters are limited to those of an origin, so a value
# cannot add a directive.
origin() {
  [ -f "$config" ] || return 0
  tr -d '\n' < "$config" | sed -n "s|.*\"$1\"[[:space:]]*:[[:space:]]*\"\(https\{0,1\}://[A-Za-z0-9.:-]*\)[\"/].*|\1|p"
}

api="$(origin apiBaseUrl)"
if [ -z "$api" ]; then
  echo "render-security-headers: no apiBaseUrl in $config; the page may call its own origin only" >&2
fi
sed -e "s|@API@|$api|g" "$nginx/security-headers.conf.template" > "$nginx/security-headers.conf"
