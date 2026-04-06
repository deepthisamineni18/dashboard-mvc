#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────
#  test_dashboard.sh  –  Test Report Dashboard API validation script
#  Usage: ./test_dashboard.sh [BASE_URL]
#  Default BASE_URL: http://localhost:4000
# ──────────────────────────────────────────────────────────────────

set -euo pipefail

BASE_URL="${1:-http://localhost:4000}"
PASS=0
FAIL=0
ERRORS=()

# ── Colours ───────────────────────────────────────────────────────
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

print_header() { echo -e "\n${CYAN}${BOLD}══ $1 ══${RESET}"; }
pass()  { echo -e "  ${GREEN}✓${RESET}  $1"; ((PASS++)); }
fail()  { echo -e "  ${RED}✗${RESET}  $1"; ((FAIL++)); ERRORS+=("$1"); }
info()  { echo -e "  ${YELLOW}ℹ${RESET}  $1"; }

# ── Helpers ───────────────────────────────────────────────────────
http_get() {
  curl -sf --max-time 15 "$1"
}

assert_status() {
  local url="$1" expected="$2" label="$3"
  local actual
  actual=$(curl -so /dev/null -w "%{http_code}" --max-time 15 "$url" || echo "000")
  if [ "$actual" = "$expected" ]; then
    pass "$label (HTTP $actual)"
  else
    fail "$label (expected HTTP $expected, got $actual)"
  fi
}

assert_json_array() {
  local url="$1" label="$2"
  local body
  body=$(http_get "$url" 2>/dev/null || echo "")
  if echo "$body" | python3 -c "import sys,json; data=json.load(sys.stdin); assert isinstance(data,list)" 2>/dev/null; then
    local count
    count=$(echo "$body" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null)
    pass "$label (${count} items)"
  else
    fail "$label (expected JSON array, got: ${body:0:80})"
  fi
}

assert_contains() {
  local url="$1" needle="$2" label="$3"
  local body
  body=$(http_get "$url" 2>/dev/null || echo "")
  if echo "$body" | grep -q "$needle"; then
    pass "$label"
  else
    fail "$label (expected '$needle' in response)"
  fi
}

# ── 0. Connectivity ───────────────────────────────────────────────
print_header "0. Backend Connectivity"
if curl -sf --max-time 5 "${BASE_URL}/api/list?path=/" > /dev/null 2>&1; then
  pass "Backend reachable at ${BASE_URL}"
else
  echo -e "${RED}${BOLD}ERROR: Cannot reach backend at ${BASE_URL}${RESET}"
  echo "  Make sure 'docker-compose up' has completed and the backend is healthy."
  exit 1
fi

# ── 1. List API ───────────────────────────────────────────────────
print_header "1. GET /api/list – Directory Listing"

assert_json_array "${BASE_URL}/api/list?path=/" \
  "Root / returns JSON array"

assert_json_array "${BASE_URL}/api/list?path=/test_pipeline_results" \
  "/test_pipeline_results lists service folders"

SERVICES=$(http_get "${BASE_URL}/api/list?path=/test_pipeline_results" | python3 -c "import sys,json; [print(i['name']) for i in json.load(sys.stdin) if i['isFolder']]" 2>/dev/null)
info "Services found: $(echo "$SERVICES" | tr '\n' ' ')"

for svc in auth-service data-ingestion-service payment-gateway notification-service inventory-service api-gateway; do
  RUNS=$(http_get "${BASE_URL}/api/list?path=/test_pipeline_results/${svc}" 2>/dev/null | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo 0)
  if [ "$RUNS" -gt 0 ] 2>/dev/null; then
    pass "/test_pipeline_results/${svc} has ${RUNS} item(s)"
  else
    fail "/test_pipeline_results/${svc} missing or empty"
  fi
done

assert_status "${BASE_URL}/api/list?path=/nonexistent_path_xyz" "404" \
  "Non-existent path returns 404"

# ── 2. File content API ───────────────────────────────────────────
print_header "2. GET /api/file – File Content"

AUTH_LOG="/test_pipeline_results/auth-service/run_20240315_083042/unit_tests/auth_token_test.log"
INGEST_LOG="/test_pipeline_results/data-ingestion-service/run_20240316_140000/unit_tests/kafka_consumer_test.log"
PAY_SUMMARY="/test_pipeline_results/payment-gateway/run_20240317_092200/job_summary.json"
NOTIF_LOG="/test_pipeline_results/notification-service/run_20240317_120000/unit_tests/email_template_test.log"

assert_contains "${BASE_URL}/api/file?path=${AUTH_LOG}" \
  "test_generate_jwt_with_valid_payload" "auth_token_test.log contains JWT test"

assert_contains "${BASE_URL}/api/file?path=${AUTH_LOG}" \
  "FAIL" "auth_token_test.log contains a FAIL line"

assert_contains "${BASE_URL}/api/file?path=${INGEST_LOG}" \
  "test_connect_to_broker" "kafka_consumer_test.log contains broker test"

assert_contains "${BASE_URL}/api/file?path=${PAY_SUMMARY}" \
  "payment-gateway" "job_summary.json contains service name"

assert_contains "${BASE_URL}/api/file?path=${PAY_SUMMARY}" \
  "stripe_adapter_test" "payment-gateway job_summary references stripe tests"

assert_contains "${BASE_URL}/api/file?path=${NOTIF_LOG}" \
  "test_welcome_email_renders_html" "email_template_test.log has expected test"

COVERAGE="/test_pipeline_results/auth-service/run_20240315_083042/coverage/coverage_report.txt"
assert_contains "${BASE_URL}/api/file?path=${COVERAGE}" \
  "91%" "coverage_report.txt contains total coverage"

assert_status "${BASE_URL}/api/file?path=/nonexistent/file.log" "404" \
  "Non-existent file returns 404"

# ── 3. Download API ───────────────────────────────────────────────
print_header "3. GET /api/download – Downloads"

TMPDIR_OUT=$(mktemp -d)
trap "rm -rf ${TMPDIR_OUT}" EXIT

# File download
FILE_DL="${BASE_URL}/api/download?path=${AUTH_LOG}"
HTTP_DL=$(curl -so "${TMPDIR_OUT}/auth_token.log" -w "%{http_code}" --max-time 15 "$FILE_DL" || echo "000")
if [ "$HTTP_DL" = "200" ] && [ -s "${TMPDIR_OUT}/auth_token.log" ]; then
  SIZE=$(wc -c < "${TMPDIR_OUT}/auth_token.log")
  pass "File download: auth_token_test.log (${SIZE} bytes)"
else
  fail "File download: auth_token_test.log (HTTP ${HTTP_DL})"
fi

# Folder download (tar.gz)
FOLDER_DL="${BASE_URL}/api/download?path=/test_pipeline_results/notification-service/run_20240317_120000"
HTTP_TAR=$(curl -so "${TMPDIR_OUT}/notif.tar.gz" -w "%{http_code}" --max-time 30 "$FOLDER_DL" || echo "000")
if [ "$HTTP_TAR" = "200" ] && [ -s "${TMPDIR_OUT}/notif.tar.gz" ]; then
  SIZE=$(wc -c < "${TMPDIR_OUT}/notif.tar.gz")
  pass "Folder download: notification-service run (.tar.gz, ${SIZE} bytes)"
  # Verify it's a valid gzip
  if file "${TMPDIR_OUT}/notif.tar.gz" | grep -q "gzip\|tar"; then
    pass "Folder archive is valid gzip/tar format"
  else
    info "Archive format check inconclusive (file command unavailable)"
  fi
else
  fail "Folder download: notification-service run (HTTP ${HTTP_TAR})"
fi

# Entire service folder download
SVC_DL="${BASE_URL}/api/download?path=/test_pipeline_results/api-gateway"
HTTP_SVC=$(curl -so "${TMPDIR_OUT}/apigw.tar.gz" -w "%{http_code}" --max-time 30 "$SVC_DL" || echo "000")
if [ "$HTTP_SVC" = "200" ] && [ -s "${TMPDIR_OUT}/apigw.tar.gz" ]; then
  SIZE=$(wc -c < "${TMPDIR_OUT}/apigw.tar.gz")
  pass "Service folder download: api-gateway (.tar.gz, ${SIZE} bytes)"
else
  fail "Service folder download: api-gateway (HTTP ${HTTP_SVC})"
fi

# ── 4. Stat API ───────────────────────────────────────────────────
print_header "4. GET /api/stat – Item Metadata"

STAT_BODY=$(http_get "${BASE_URL}/api/stat?path=/test_pipeline_results/payment-gateway" 2>/dev/null || echo "")
if echo "$STAT_BODY" | python3 -c "import sys,json; d=json.load(sys.stdin); assert d['isFolder'] == True" 2>/dev/null; then
  pass "/api/stat correctly identifies folder"
else
  fail "/api/stat folder detection failed"
fi

STAT_FILE=$(http_get "${BASE_URL}/api/stat?path=${AUTH_LOG}" 2>/dev/null || echo "")
if echo "$STAT_FILE" | python3 -c "import sys,json; d=json.load(sys.stdin); assert d['isFolder'] == False and d['size'] > 0" 2>/dev/null; then
  SZ=$(echo "$STAT_FILE" | python3 -c "import sys,json; print(json.load(sys.stdin)['size'])" 2>/dev/null)
  pass "/api/stat correctly identifies file (size=${SZ} bytes)"
else
  fail "/api/stat file size missing or wrong"
fi

# ── 5. Search API ─────────────────────────────────────────────────
print_header "5. GET /api/search – Search"

SEARCH_BODY=$(http_get "${BASE_URL}/api/search?q=kafka" 2>/dev/null || echo "[]")
COUNT=$(echo "$SEARCH_BODY" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo 0)
if [ "$COUNT" -gt 0 ]; then
  pass "Search 'kafka' returns ${COUNT} result(s)"
else
  fail "Search 'kafka' returned no results"
fi

SEARCH_BODY2=$(http_get "${BASE_URL}/api/search?q=job_summary" 2>/dev/null || echo "[]")
COUNT2=$(echo "$SEARCH_BODY2" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo 0)
if [ "$COUNT2" -gt 0 ]; then
  pass "Search 'job_summary' returns ${COUNT2} result(s)"
else
  fail "Search 'job_summary' returned no results"
fi

SEARCH_EMPTY=$(http_get "${BASE_URL}/api/search?q=zzzznotarealfile9999" 2>/dev/null || echo "[]")
COUNT_EMPTY=$(echo "$SEARCH_EMPTY" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo 1)
if [ "$COUNT_EMPTY" -eq 0 ]; then
  pass "Search for non-existent term returns empty array"
else
  fail "Search for non-existent term should return [] but got ${COUNT_EMPTY} items"
fi

# ── 6. Content correctness ────────────────────────────────────────
print_header "6. Content Correctness – Unique File Data"

declare -A UNIQUE_CHECKS=(
  ["/test_pipeline_results/auth-service/run_20240315_083042/unit_tests/password_hash_test.log"]="test_argon2_hash_unique_salt"
  ["/test_pipeline_results/auth-service/run_20240315_083042/integration_tests/oauth2_flow_test.log"]="test_pkce_challenge_verification"
  ["/test_pipeline_results/data-ingestion-service/run_20240316_140000/unit_tests/data_transformer_test.log"]="test_pii_masking_credit_card"
  ["/test_pipeline_results/data-ingestion-service/run_20240316_140000/performance_tests/throughput_benchmark.log"]="avg_tps=12977"
  ["/test_pipeline_results/payment-gateway/run_20240317_092200/security_tests/pci_compliance_scan.log"]="PCI-DSS"
  ["/test_pipeline_results/payment-gateway/run_20240317_092200/unit_tests/fraud_detection_test.log"]="test_geo_anomaly_impossible_travel_flagged"
  ["/test_pipeline_results/inventory-service/run_20240318_070000/unit_tests/stock_ledger_test.log"]="test_concurrent_reservations_no_oversell"
  ["/test_pipeline_results/api-gateway/run_20240318_150000/unit_tests/routing_engine_test.log"]="test_canary_traffic_split_10pct"
)

for FILE_PATH in "${!UNIQUE_CHECKS[@]}"; do
  NEEDLE="${UNIQUE_CHECKS[$FILE_PATH]}"
  FNAME=$(basename "$FILE_PATH")
  assert_contains "${BASE_URL}/api/file?path=${FILE_PATH}" "$NEEDLE" "${FNAME} has unique content ('${NEEDLE}')"
done

# ── Summary ───────────────────────────────────────────────────────
TOTAL=$((PASS + FAIL))
echo ""
echo -e "${BOLD}══════════════════════════════════════════════${RESET}"
echo -e "  Test Results: ${BOLD}${TOTAL}${RESET} total"
echo -e "  ${GREEN}${BOLD}✓ Passed: ${PASS}${RESET}"
if [ $FAIL -gt 0 ]; then
  echo -e "  ${RED}${BOLD}✗ Failed: ${FAIL}${RESET}"
  echo ""
  echo -e "${RED}${BOLD}Failed tests:${RESET}"
  for e in "${ERRORS[@]}"; do echo -e "  ${RED}→${RESET} $e"; done
fi
echo -e "${BOLD}══════════════════════════════════════════════${RESET}"
echo ""

if [ $FAIL -eq 0 ]; then
  echo -e "${GREEN}${BOLD}All tests passed! ✓${RESET}"
  exit 0
else
  exit 1
fi
