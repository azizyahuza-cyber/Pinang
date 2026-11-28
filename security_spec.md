# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Authenticated & Verified Identity**: Every read and write operation requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Ownership Binding**: Every domain record (`purchases`, `sales`, `cashAdvances`, `opexTransactions`, `conditionReports`, `dailyPriceReports`, `auditLogs`) must carry `ownerUid == request.auth.uid` upon creation, and `ownerUid` is immutable after creation (`incoming().ownerUid == existing().ownerUid`).
3. **Server Timestamp Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on creation and every update.
4. **PII Isolation**: User private metadata (`/users/{userId}/private/{docId}`) is strictly readable and writable only by `request.auth.uid == userId` or the bootstrapped admin (`azizyahuza@gmail.com`).
5. **Strict Schema & Bounds**: Every document enforces exact `hasAll` + `hasOnly` keys, type safety (`is string`, `is number`, `is timestamp`), positive/non-negative numeric bounds, and bounded `.size()` on all string fields (no base64 blobs or >1MB payloads).
6. **Terminal State Protection**: `cashAdvances` records in terminal status (`SETTLED` or `REJECTED`) cannot be modified by standard actions; only an admin override may correct states. `auditLogs` are append-only (`update` and `delete` denied).
7. **Secure List Queries**: Every `allow list` evaluates `resource.data.ownerUid == request.auth.uid` (or bootstrapped admin token check with zero `get()`/`exists()` calls).

## 2. "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Write**: Create `/purchases/p1` with `request.auth == null`.
2. **Unverified Email Spoof**: Write as `azizyahuza@gmail.com` with `email_verified: false`.
3. **Identity Spoofing**: Create `/purchases/p2` with `ownerUid: "another-uid" != request.auth.uid`.
4. **Ghost Field / Shadow Update**: Update `/purchases/p1` adding an undeclared key `isApprovedByHack: true`.
5. **Resource Poisoning (Oversized ID)**: Create `/purchases/<200-char-invalid-id!@#>` violating `isValidId()`.
6. **Resource Poisoning (Oversized String)**: Create `/purchases/p3` with `notes` exceeding 500 characters.
7. **Client Timestamp Forgery**: Create `/sales/s1` with a backdated `createdAt` string/timestamp `!= request.time`.
8. **Immutable Owner Mutation**: Update `/sales/s1` attempting to reassign `ownerUid` to a new UID.
9. **Terminal State Bypass**: Update `/cashAdvances/ca1` (currently `status == 'SETTLED'`) to `remainingAmount: 99999999` as non-admin.
10. **PII Cross-User Read**: Read `/users/otherUid/private/info` as a non-admin signed-in user.
11. **Audit Log Tampering**: Update or delete `/auditLogs/log1` to erase transaction history.
12. **Unfiltered Collection Scraping**: Run `list` on `/purchases` without filtering by `ownerUid == request.auth.uid` as a non-admin.
