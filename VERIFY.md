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

- **Bundle Root SHA-256:** `f7d731d999edf3baeda8a71aed99be1ac062ef866398ee360907d67f9b082796`
- **Stamped Target Mode:** `sha256sums` (`SHA256SUMS`)
- **TSA Endpoint:** `http://timestamp.digicert.com`
- **TSA GenTime:** `Dec 11 08:45:25 2026 GMT`
- **Token SHA-256 (`bundle_root.tsr`):** `c91a59e94c0c30d336a3717acd61b4cd5fb93912261f28bb9d7e2e464188ceb7`
