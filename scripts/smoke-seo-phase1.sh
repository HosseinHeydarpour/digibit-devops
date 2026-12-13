#!/usr/bin/env bash
# Phase-1 SEO release gate: public meta, unique titles, sitemap, robots and the panel's OG control.
# Usage: smoke-seo-phase1.sh <base-url> <product-path> [panel-root]
#   base-url     e.g. http://127.0.0.1:8081  (server-side, so TLS and Basic Auth are not involved)
#   product-path e.g. /product/some-slug
#   panel-root   optional deployed panel dir, e.g. /srv/digibit/staging/www/backoffice/current
set -uo pipefail

base=${1:?usage: smoke-seo-phase1.sh <base-url> <product-path> [panel-root]}
product=${2:?usage: smoke-seo-phase1.sh <base-url> <product-path> [panel-root]}
panel=${3:-}
fail=0
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

ok() { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
attr() { grep -oiP "<meta[^>]*$1[^>]*content=\"\\K[^\"]+" "$2" | head -1; }

pages="/ $product /category/storage /blog /page/about"
titles=""
descs=""

for path in $pages; do
  file="$tmp/$(echo "$path" | tr '/' '_').html"
  code=$(curl -sS -m 20 -o "$file" -w '%{http_code}' "$base$path" || echo 000)
  if [ "$code" != "200" ]; then bad "HTTP $code $path"; continue; fi
  ok "HTTP 200 $path"

  grep -q 'lang="fa-IR"' "$file" && ok "lang=fa-IR $path" || bad "lang $path"

  locale=$(attr 'property="og:locale" ' "$file")
  [ "$locale" = "fa_IR" ] && ok "og:locale $path" || bad "og:locale '$locale' $path"

  image=$(attr 'property="og:image" ' "$file")
  case "$image" in https://*) ok "og:image $path" ;; *) bad "og:image '$image' $path" ;; esac

  title=$(grep -oiP '<title>\K[^<]+' "$file" | head -1)
  desc=$(attr 'name="description" ' "$file")
  [ -n "$title" ] && ok "title $path" || bad "title empty $path"
  [ -n "$desc" ] && ok "description $path" || bad "description empty $path"

  titles="$titles$title"$'\n'
  descs="$descs$desc"$'\n'
done

dup_titles=$(printf '%s' "$titles" | grep -c . )
uniq_titles=$(printf '%s' "$titles" | grep . | sort -u | grep -c .)
dup_desc=$(printf '%s' "$descs" | grep . | sort -u | grep -c .)
[ "$uniq_titles" = "$dup_titles" ] && ok "titles unique ($uniq_titles)" || bad "titles collide ($uniq_titles of $dup_titles)"
[ "$dup_desc" = "$dup_titles" ] && ok "descriptions unique ($dup_desc)" || bad "descriptions collide ($dup_desc of $dup_titles)"

map="$tmp/sitemap.xml"
code=$(curl -sS -m 20 -o "$map" -w '%{http_code}' "$base/sitemap.xml" || echo 000)
if [ "$code" = "200" ]; then
  ok "sitemap.xml ($(grep -c '<loc>' "$map") urls, $(grep -c '<lastmod>' "$map") lastmod)"
  grep -q '<loc>[^<]*/product/' "$map" && ok "sitemap lists products" || bad "sitemap has no product url"
else
  bad "sitemap.xml HTTP $code"
fi

robots="$tmp/robots.txt"
code=$(curl -sS -m 20 -o "$robots" -w '%{http_code}' "$base/robots.txt" || echo 000)
if [ "$code" = "200" ]; then
  ok "robots.txt ($(grep -i '^disallow' "$robots" | head -1 | tr -d '\r'))"
else
  bad "robots.txt HTTP $code"
fi

if [ -n "$panel" ]; then
  [ -f "$panel/index.html" ] && ok "panel index.html" || bad "panel index.html missing"
  chunk=$(grep -rl 'onOgImageSelected' "$panel" --include='*.js' | head -1)
  if [ -n "$chunk" ]; then
    for marker in ogImagePreview removeOgImage seo-og-hint seo-og-limit; do
      grep -q "$marker" "$chunk" && ok "panel OG control: $marker" || bad "panel missing $marker"
    done
  else
    bad "panel bundle has no OG upload control"
  fi
fi

echo "RESULT: $([ "$fail" = 0 ] && echo green || echo red)"
exit "$fail"
