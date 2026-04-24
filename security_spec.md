# Firestore Security Specification - CivicPulse

## 1. Data Invariants
- **Candidate Integrity**: A candidate record must have a unique ID, valid state, and constituency. Assets and criminal cases must be numeric.
- **Score Integrity**: Candidate scores must exist for a valid candidate ID and be integers between 1 and 5.
- **Manifesto Integrity**: Each manifesto must be linked to a valid political party.

## 2. The "Dirty Dozen" Payloads (Blocked)
1. **Self-Promotion Attack**: Authenticated user attempts to create a candidate document without admin privileges.
2. **Score Poisoning**: User attempts to update a candidate's score to 100/5.
3. **Ghost Field Injection**: User adds `isVerified: true` to a candidate document during an update.
4. **Identity Spoofing**: User tries to update `candidateId` in the `candidatePositions` collection.
5. **Resource Exhaustion**: User sends a 1MB string as a candidate's name.
6. **State Bypassing**: User tries to delete a candidate record.
7. **Cross-Tenant Read**: (N/A as data is public).
8. **Malicious Query**: User attempts to list all candidate positions without filtering by candidateId (if restricted).
9. **Timestamp Spoofing**: User provides a manual `updatedAt` value that doesn't match the server time.
10. **Orphaned Record**: User creates a position score for a non-existent candidate.
11. **PII Leak**: Unauthorized access to admin logs (if they existed).
12. **Id Poisoning**: User uses a 2KB string as a document ID to bloat the index.

## 3. Test Runner
File: `src/tests/firestore.rules.test.ts` (Conceptual)
- `PERMISSION_DENIED` on any write to `candidates` by non-admin.
- `PERMISSION_DENIED` on any write to `manifestos` by non-admin.
- `PERMISSION_DENIED` on any write to `candidatePositions` by non-admin.
- `ALLOW` read for all collections.
