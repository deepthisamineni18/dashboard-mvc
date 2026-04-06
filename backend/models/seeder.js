const fs = require('fs');
const path = require('path');
const { DATA_ROOT } = require('../config');

function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function seed() {
  if (fs.existsSync(DATA_ROOT) && fs.readdirSync(DATA_ROOT).length > 0) {
    console.log('[seeder] Data directory already exists, skipping fabrication.');
    return;
  }

  console.log('[seeder] Fabricating test pipeline file system...');

  // ── auth-service / run_20240315_083042 ────────────────────────────────────
  const authBase = `${DATA_ROOT}/test_pipeline_results/auth-service/run_20240315_083042`;

  writeFile(`${authBase}/unit_tests/auth_token_test.log`, `[2024-03-15 08:30:42] INFO  Starting auth token unit tests
[2024-03-15 08:30:42] INFO  Suite: TokenGenerationSuite (12 tests)
[2024-03-15 08:30:43] PASS  test_generate_jwt_with_valid_payload
[2024-03-15 08:30:43] PASS  test_generate_jwt_expiry_default_1h
[2024-03-15 08:30:43] PASS  test_generate_jwt_expiry_custom
[2024-03-15 08:30:44] PASS  test_validate_jwt_signature
[2024-03-15 08:30:44] PASS  test_validate_jwt_expired_returns_false
[2024-03-15 08:30:44] FAIL  test_validate_jwt_tampered_payload
  AssertionError: Expected TokenError but got ValidationPassedError
  at auth/token_validator.py:88
[2024-03-15 08:30:45] PASS  test_refresh_token_rotation
[2024-03-15 08:30:45] PASS  test_refresh_token_expiry_7d
[2024-03-15 08:30:45] PASS  test_revoke_token_blacklist
[2024-03-15 08:30:46] PASS  test_revoke_token_idempotent
[2024-03-15 08:30:46] PASS  test_scope_claim_readonly
[2024-03-15 08:30:46] PASS  test_scope_claim_admin
[2024-03-15 08:30:47] INFO  Results: 11 passed, 1 failed, 0 skipped
[2024-03-15 08:30:47] INFO  Duration: 5.2s
`);

  writeFile(`${authBase}/unit_tests/password_hash_test.log`, `[2024-03-15 08:31:00] INFO  Starting password hashing unit tests
[2024-03-15 08:31:00] INFO  Suite: PasswordHashSuite (8 tests)
[2024-03-15 08:31:00] PASS  test_bcrypt_rounds_12
[2024-03-15 08:31:01] PASS  test_bcrypt_verify_correct_password
[2024-03-15 08:31:01] PASS  test_bcrypt_reject_wrong_password
[2024-03-15 08:31:01] PASS  test_argon2_hash_unique_salt
[2024-03-15 08:31:02] PASS  test_argon2_verify_correct
[2024-03-15 08:31:02] PASS  test_argon2_memory_param
[2024-03-15 08:31:02] PASS  test_prevent_plaintext_storage
[2024-03-15 08:31:03] PASS  test_hash_timing_attack_safe
[2024-03-15 08:31:03] INFO  Results: 8 passed, 0 failed, 0 skipped
[2024-03-15 08:31:03] INFO  Duration: 3.1s
`);

  writeFile(`${authBase}/integration_tests/oauth2_flow_test.log`, `[2024-03-15 08:35:10] INFO  Starting OAuth2 integration tests
[2024-03-15 08:35:11] PASS  test_authorization_code_flow_google
[2024-03-15 08:35:13] PASS  test_authorization_code_flow_github
[2024-03-15 08:35:14] FAIL  test_pkce_challenge_verification
  HTTPError: 400 Bad Request from /oauth/token
[2024-03-15 08:35:15] PASS  test_client_credentials_grant
[2024-03-15 08:35:16] PASS  test_token_introspection_endpoint
[2024-03-15 08:35:17] PASS  test_revocation_endpoint_rfc7009
[2024-03-15 08:35:18] PASS  test_openid_connect_userinfo
[2024-03-15 08:35:19] PASS  test_jwks_endpoint_public_keys
[2024-03-15 08:35:20] INFO  Results: 7 passed, 1 failed, 0 skipped
`);

  writeFile(`${authBase}/job_summary.json`, JSON.stringify({
    job_id: "run_20240315_083042", service: "auth-service",
    triggered_by: "push", branch: "fix/pkce-verifier", commit: "a3f8c21d",
    author: "priya.sharma@corp.internal", status: "FAILED",
    started_at: "2024-03-15T08:30:42Z", finished_at: "2024-03-15T08:40:12Z",
    duration_seconds: 570,
    stages: [
      { name: "unit_tests", status: "FAILED", duration_seconds: 65 },
      { name: "integration_tests", status: "FAILED", duration_seconds: 70 },
      { name: "coverage", status: "PASSED", duration_seconds: 45 },
    ],
    total_tests: 29, passed: 26, failed: 2, skipped: 1,
  }, null, 2));

  // ── data-ingestion-service / run_20240316_140000 ──────────────────────────
  const ingestBase = `${DATA_ROOT}/test_pipeline_results/data-ingestion-service/run_20240316_140000`;

  writeFile(`${ingestBase}/unit_tests/kafka_consumer_test.log`, `[2024-03-16 14:00:05] INFO  Suite: KafkaConsumerSuite (15 tests)
[2024-03-16 14:00:10] PASS  All 15 tests passed
[2024-03-16 14:00:10] INFO  Results: 15 passed, 0 failed, 0 skipped
`);

  writeFile(`${ingestBase}/unit_tests/data_transformer_test.log`, `[2024-03-16 14:01:00] INFO  Suite: DataTransformerSuite (20 tests)
[2024-03-16 14:01:04] FAIL  test_type_coercion_string_to_float_locale
  ValueError: could not convert '1.234,56' (DE locale) to float
[2024-03-16 14:01:07] INFO  Results: 19 passed, 1 failed, 0 skipped
`);

  writeFile(`${ingestBase}/job_summary.json`, JSON.stringify({
    job_id: "run_20240316_140000", service: "data-ingestion-service",
    triggered_by: "schedule", branch: "main", commit: "b9e1d44f",
    author: "ci-bot@corp.internal", status: "FAILED",
    started_at: "2024-03-16T14:00:00Z", finished_at: "2024-03-16T14:25:00Z",
    duration_seconds: 1500,
    stages: [
      { name: "unit_tests", status: "FAILED", duration_seconds: 130 },
      { name: "integration_tests", status: "PASSED", duration_seconds: 30 },
      { name: "performance_tests", status: "PASSED", duration_seconds: 210 },
    ],
    total_tests: 44, passed: 43, failed: 1, skipped: 0,
  }, null, 2));

  // ── payment-gateway / run_20240317_092200 ─────────────────────────────────
  const payBase = `${DATA_ROOT}/test_pipeline_results/payment-gateway/run_20240317_092200`;

  writeFile(`${payBase}/integration_tests/payment_flow_e2e.log`, `[2024-03-17 09:30:00] INFO  Payment Gateway E2E Integration Tests
[2024-03-17 09:30:05] PASS  test_checkout_happy_path_visa
[2024-03-17 09:30:10] PASS  test_checkout_happy_path_mastercard
[2024-03-17 09:30:15] PASS  test_checkout_happy_path_amex
[2024-03-17 09:30:20] PASS  test_3ds_challenge_flow
[2024-03-17 09:30:50] INFO  Results: 9 passed, 0 failed, 0 skipped
`);

  writeFile(`${payBase}/security_tests/pci_compliance_scan.log`, `[2024-03-17 09:40:00] INFO  PCI-DSS Compliance Scan
[2024-03-17 09:40:00] PASS  3.4  PAN encrypted at rest AES-256
[2024-03-17 09:40:00] WARN  4.3  HSTS max-age < 1 year on /checkout endpoint
[2024-03-17 09:40:00] FAIL  6.3  Content-Security-Policy header missing on /payment-form
[2024-03-17 09:45:00] SUMMARY  passed=10 warnings=1 failed=1
`);

  writeFile(`${payBase}/job_summary.json`, JSON.stringify({
    job_id: "run_20240317_092200", service: "payment-gateway",
    triggered_by: "pull_request", branch: "feat/amex-support", commit: "c7a2f901",
    author: "rahul.verma@corp.internal", status: "FAILED",
    started_at: "2024-03-17T09:22:00Z", finished_at: "2024-03-17T09:46:00Z",
    duration_seconds: 1440,
    stages: [
      { name: "unit_tests", status: "PASSED", duration_seconds: 60 },
      { name: "integration_tests", status: "PASSED", duration_seconds: 55 },
      { name: "security_tests", status: "FAILED", duration_seconds: 300 },
    ],
    total_tests: 47, passed: 46, failed: 1, skipped: 0,
  }, null, 2));

  // ── notification-service / run_20240317_120000 ────────────────────────────
  const notifBase = `${DATA_ROOT}/test_pipeline_results/notification-service/run_20240317_120000`;

  writeFile(`${notifBase}/unit_tests/email_template_test.log`, `[2024-03-17 12:00:00] INFO  Suite: EmailTemplateSuite (14 tests)
[2024-03-17 12:00:04] INFO  Results: 14 passed, 0 failed, 0 skipped
`);

  writeFile(`${notifBase}/job_summary.json`, JSON.stringify({
    job_id: "run_20240317_120000", service: "notification-service",
    triggered_by: "push", branch: "main", commit: "d4b8e213",
    author: "ananya.krishnan@corp.internal", status: "PASSED",
    started_at: "2024-03-17T12:00:00Z", finished_at: "2024-03-17T12:12:00Z",
    duration_seconds: 720,
    stages: [
      { name: "unit_tests", status: "PASSED", duration_seconds: 80 },
      { name: "integration_tests", status: "PASSED", duration_seconds: 30 },
    ],
    total_tests: 32, passed: 32, failed: 0, skipped: 0,
  }, null, 2));

  // ── inventory-service / run_20240318_070000 ───────────────────────────────
  const invBase = `${DATA_ROOT}/test_pipeline_results/inventory-service/run_20240318_070000`;

  writeFile(`${invBase}/unit_tests/stock_ledger_test.log`, `[2024-03-18 07:00:00] INFO  Suite: StockLedgerSuite (16 tests)
[2024-03-18 07:00:04] FAIL  test_warehouse_transfer_partial_fill
  AssertionError: Expected allocated_qty=50, got allocated_qty=47
[2024-03-18 07:00:05] INFO  Results: 15 passed, 1 failed, 0 skipped
`);

  writeFile(`${invBase}/job_summary.json`, JSON.stringify({
    job_id: "run_20240318_070000", service: "inventory-service",
    triggered_by: "schedule", branch: "main", commit: "e5c3a789",
    author: "ci-bot@corp.internal", status: "FAILED",
    started_at: "2024-03-18T07:00:00Z", finished_at: "2024-03-18T07:15:00Z",
    duration_seconds: 900,
    stages: [
      { name: "unit_tests", status: "FAILED", duration_seconds: 65 },
      { name: "integration_tests", status: "PASSED", duration_seconds: 24 },
    ],
    total_tests: 34, passed: 33, failed: 1, skipped: 0,
  }, null, 2));

  // ── api-gateway / run_20240318_150000 ─────────────────────────────────────
  const gwBase = `${DATA_ROOT}/test_pipeline_results/api-gateway/run_20240318_150000`;

  writeFile(`${gwBase}/unit_tests/rate_limiter_test.log`, `[2024-03-18 15:00:00] INFO  Suite: RateLimiterSuite (13 tests)
[2024-03-18 15:00:04] INFO  Results: 13 passed, 0 failed, 0 skipped
`);

  writeFile(`${gwBase}/job_summary.json`, JSON.stringify({
    job_id: "run_20240318_150000", service: "api-gateway",
    triggered_by: "push", branch: "feat/canary-routing-v2", commit: "f6d9b432",
    author: "deepak.nair@corp.internal", status: "PASSED",
    started_at: "2024-03-18T15:00:00Z", finished_at: "2024-03-18T15:13:00Z",
    duration_seconds: 780,
    stages: [
      { name: "unit_tests", status: "PASSED", duration_seconds: 65 },
      { name: "integration_tests", status: "PASSED", duration_seconds: 24 },
    ],
    total_tests: 40, passed: 40, failed: 0, skipped: 0,
  }, null, 2));

  console.log('[seeder] File system fabrication complete.');
}

module.exports = { seed };
