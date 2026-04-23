# CivicPulse Security Specification

## 1. Data Invariants
- Candidates must belong to a valid state and constituency.
- Scores must be integers between 1 and 5.
- Asset values must be non-negative.
- Only admins can write to candidate, manifesto, and position collections.
- Public users can only read this data.

## 2. The "Dirty Dozen" Payloads
1. `candidates.create({ name: 'Spoof', party: 'Fake', role: 'admin' })` - Attempting to inject extra fields.
2. `candidates.update({ criminal_cases: -1 })` - Negative criminal cases.
3. `candidatePositions.create({ scores: { economy: 10 } })` - Score out of bounds.
4. `manifestos.update({ summary: { economy: '...' } })` - Unauthorized update by non-admin.
5. `candidates.create({ name: 'A'.repeat(2000) })` - Oversized string attack.
6. `candidatePositions.create({ candidateId: 'non-existent-id' })` - Reference to invalid ID.
7. `candidates.create({ state: 'Invalid State' })` - State not in whitelist (if restricted).
8. `manifestos.create({ party: '...', extra: 'junk' })` - Schema violation.
9. `candidates.delete(...)` - Unauthorized deletion.
10. `candidates.create({ name: 123 })` - Type mismatch.
11. `candidatePositions.create({ scores: { economy: 'high' } })` - Type mismatch in scores.
12. `candidates.create({ name: 'Valid', ownerId: 'other-user' })` - Identity spoofing (if applicable).

## 3. Test Runner
I will verify these in the rules. Since I don't have a local test runner, I will rely on rigorous manual checking and the `firestore.rules` logic.
