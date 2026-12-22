# Offline Bundle Verification

This release bundle is sealed with deterministic SHA-256 checksums and an independent RFC 3161 Trusted Timestamp Authority (TSA) token. No Nocturnal software or Python runtime is required to verify integrity or proof of existence.

## 1. Verify File Integrity (GNU coreutils)

```bash
sha256sum -c SHA256SUMS
```

Every canonical file and `manifest.json` must report `OK`.

## 2. Verify Independent RFC 3161 Timestamp (OpenSSL)

```bash
openssl ts -verify -in bundle_root.tsr -data SHA256SUMS -CAfile /etc/ssl/certs/ca-certificates.crt
```

A valid, untampered archive returns `Verification: OK`.

To inspect the signed timestamp token fields directly:

```bash
openssl ts -reply -in bundle_root.tsr -text
```

## Anchor Metadata

- **Bundle Root SHA-256:** `856d2db0197e68b480d1095e2af6c17c28c89f3426f143f67a52f5208c08bfb4`
- **Stamped Target Mode:** `sha256sums` (`SHA256SUMS`)
- **TSA Endpoint:** `http://timestamp.digicert.com`
- **TSA GenTime:** `Dec 21 20:31:45 2026 GMT`
- **Token SHA-256 (`bundle_root.tsr`):** `7e3c08f38dad58de0f9a2cfbcbf2bc70cc4c776f0b4bdd0db8a5149da181ec27`
