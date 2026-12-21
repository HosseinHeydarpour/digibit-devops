#!/usr/bin/env bash
# Delete the owner's test orders (and their payments/history) by order code.
# Idempotent: rerunning only deletes rows that still match.
# Usage: delete-test-orders.sh <db> [--apply]   (dry-run unless --apply)
set -euo pipefail

db="${1:?database name required}"
apply="${2:-}"
codes="'ORD-20261212-9848','ORD-20261212-3499','ORD-20261212-9712',
       'ORD-20261213-8598','ORD-20261213-9948','ORD-20261214-2661',
       'ORD-20261215-100000','ORD-20261215-100001','ORD-20261215-100002',
       'ORD-20261215-100003','ORD-20261215-100004','ORD-20261215-100005',
       'ORD-20261215-100006','ORD-20261215-100007','ORD-20261216-100008',
       'ORD-20261220-100009','ORD-20261220-100010'"

finish="ROLLBACK;"
if [ "$apply" = "--apply" ]; then
  finish="COMMIT;"
  psql_opts="-v ON_ERROR_STOP=1"
else
  psql_opts="-v ON_ERROR_STOP=1"
fi

runuser -u postgres -- psql -d "$db" -P pager=off -v ON_ERROR_STOP=1 <<SQL
BEGIN;
CREATE TEMP TABLE _test_orders ON COMMIT DROP AS
  SELECT "Id", "Code" FROM "Orders" WHERE "Code" IN (${codes});

\echo '--- to delete ---'
SELECT (SELECT count(*) FROM _test_orders) AS orders,
       (SELECT count(*) FROM "OrderItems" WHERE "OrderId" IN (SELECT "Id" FROM _test_orders)) AS items,
       (SELECT count(*) FROM "OrderStatusHistory" WHERE "OrderId" IN (SELECT "Id" FROM _test_orders)) AS history,
       (SELECT count(*) FROM "PaymentTransactions" WHERE "OrderId" IN (SELECT "Id" FROM _test_orders)) AS payments,
       (SELECT count(*) FROM "Tickets" WHERE "RelatedOrderId" IN (SELECT "Id" FROM _test_orders)) AS tickets_to_unlink;
SELECT "Code" FROM _test_orders ORDER BY "Code";

UPDATE "Tickets" SET "RelatedOrderId" = NULL
  WHERE "RelatedOrderId" IN (SELECT "Id" FROM _test_orders);
DELETE FROM "PaymentTransactions"
  WHERE "OrderId" IN (SELECT "Id" FROM _test_orders);
DELETE FROM "OrderItems"
  WHERE "OrderId" IN (SELECT "Id" FROM _test_orders);
DELETE FROM "OrderStatusHistory"
  WHERE "OrderId" IN (SELECT "Id" FROM _test_orders);
DELETE FROM "Orders"
  WHERE "Id" IN (SELECT "Id" FROM _test_orders);

\echo '--- after ---'
SELECT (SELECT count(*) FROM "Orders") AS orders,
       (SELECT count(*) FROM "OrderItems") AS items,
       (SELECT count(*) FROM "OrderStatusHistory") AS history,
       (SELECT count(*) FROM "PaymentTransactions") AS payments,
       (SELECT count(*) FROM "Tickets" WHERE "RelatedOrderId" IS NULL) AS tickets_unlinked;
${finish}
SQL
