#!/usr/bin/env bash
# Remove product-level gallery rows (ProductImages.VariantId IS NULL) now that
# images belong to variants only. The two live products that still had only
# product-level photos get those rows bound to their single variant first, so
# no published product loses its image. Idempotent: a second run moves nothing
# and deletes nothing. Usage: cleanup-product-level-images.sh <database> [--apply]
# Without --apply the transaction rolls back (dry run).
set -euo pipefail

db=${1:?usage: cleanup-product-level-images.sh <database> [--apply]}
apply=false
if [ "${2:-}" = "--apply" ]; then apply=true; fi

runuser -u postgres -- psql -d "$db" -X -A -F '|' -v ON_ERROR_STOP=1 -v apply="$apply" <<'SQL'
BEGIN;

\echo before
SELECT count(*) AS total,
       count(*) FILTER (WHERE "VariantId" IS NULL) AS level1,
       count(*) FILTER (WHERE "VariantId" IS NOT NULL) AS variant_bound
FROM "ProductImages";

\echo moved_level1_to_variant
WITH targets AS (
  SELECT p."Id" AS product_id
  FROM "Products" p
  WHERE p."Slug" IN ('samsung-ep-ta200-15w-charger-white', 'usb-3-in-1-100w-charging-cable')
    AND NOT EXISTS (
      SELECT 1 FROM "ProductImages" pi
      WHERE pi."ProductId" = p."Id" AND pi."VariantId" IS NOT NULL
    )
), single_variant AS (
  SELECT t.product_id, (array_agg(v."Id"))[1] AS variant_id
  FROM targets t
  JOIN "ProductVariants" v ON v."ProductId" = t.product_id
  GROUP BY t.product_id
  HAVING count(*) = 1
), moved AS (
  UPDATE "ProductImages" pi
  SET "VariantId" = sv.variant_id,
      "IsPrimary" = false
  FROM single_variant sv
  WHERE pi."ProductId" = sv.product_id
    AND pi."VariantId" IS NULL
  RETURNING 1
)
SELECT count(*) AS rows_moved
FROM moved;

DO $$
DECLARE missing integer;
BEGIN
  SELECT count(*) INTO missing
  FROM "Products" p
  WHERE p."Status" = 'published' AND p."IsActive" = true AND p."IsDeleted" = false
    AND NOT EXISTS (
      SELECT 1 FROM "ProductImages" pi
      WHERE pi."ProductId" = p."Id" AND pi."VariantId" IS NOT NULL
    );
  IF missing > 0 THEN
    RAISE EXCEPTION 'aborting: % live product(s) would have no variant image', missing;
  END IF;
END $$;

DELETE FROM "ProductImages" WHERE "VariantId" IS NULL;

\echo after
SELECT count(*) AS total,
       count(*) FILTER (WHERE "VariantId" IS NULL) AS level1,
       count(*) FILTER (WHERE "VariantId" IS NOT NULL) AS variant_bound
FROM "ProductImages";

\echo live_products_without_variant_image
SELECT count(*) AS live_without_variant_image
FROM "Products" p
WHERE p."Status" = 'published' AND p."IsActive" = true AND p."IsDeleted" = false
  AND NOT EXISTS (
    SELECT 1 FROM "ProductImages" pi
    WHERE pi."ProductId" = p."Id" AND pi."VariantId" IS NOT NULL
  );

\if :apply
COMMIT;
\echo applied
\else
ROLLBACK;
\echo dry_run_rolled_back
\endif
SQL

if [ "$apply" = true ] && [ "$db" = "digibit" ]; then
  # IDistributedCache stores each entry as a Redis hash; overwrite only the
  # version value so both API slots stop reading the old catalogue cache.
  ticks=$(python3 - <<'PY'
from datetime import datetime, timedelta, timezone
td = datetime.now(timezone.utc) + timedelta(days=30) - datetime(1, 1, 1, tzinfo=timezone.utc)
print(td.days * 86400 * 10**7 + td.seconds * 10**7 + td.microseconds * 10)
PY
)
  version=$(cat /proc/sys/kernel/random/uuid | tr -d '-')
  redis-cli HSET storefront:version absexp "$ticks" sldexp -1 data "$version" >/dev/null
  redis-cli EXPIRE storefront:version 2592000 >/dev/null
  echo "storefront:version bumped"
fi
