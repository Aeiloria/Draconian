# Firestore Security Specification — Draconomicon 3D

## 1. Data Invariants
1. **Default-Deny Catch-All**: All unmatched paths are unconditionally denied (`allow read, write: if false;`).
2. **Strict Ownership & Verified Email**: Every read and write requires an authenticated user (`request.auth != null`) with a verified email (`request.auth.token.email_verified == true`) matching the `{userId}` path segment.
3. **Parent Master Gate**: Subcollection documents under `/users/{userId}/dragonNotes/{dragonId}` and `/users/{userId}/workspaceLinks/{linkId}` cannot be created unless the parent `/users/{userId}` document already exists.
4. **Immutable Ownership & Temporal Integrity**: `uid`, `ownerId`, `dragonId`, `fileId`, and `createdAt` cannot be modified after creation. `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
5. **Exact Schema & Volumetric Bounds**: No shadow/extra fields are permitted (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update). Every string enforces explicit `.size()` bounds and regex/enum validation matching `firebase-blueprint.json`.
6. **Strict HTTPS Allowlist**: `WorkspaceLink.webUrl` must strictly match `^https://(docs|drive)\\.google\\.com/.*$` to prevent `javascript:` or phishing URL injection.
7. **No User Enumeration**: Listing `/users` is explicitly forbidden (`allow list: if false;`). Subcollection list queries strictly verify `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: Anonymous `get` on `/users/alice/dragonNotes/red`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` attempting `create` on `/users/alice`.
3. **Cross-User Read (PII Isolation)**: Authenticated `bob` attempting `get` on `/users/alice`.
4. **User Enumeration**: Authenticated `alice` attempting `list` on `/users`.
5. **Identity Spoofing on Create**: `alice` creating `/users/alice/dragonNotes/red` with `ownerId: "bob"`.
6. **Shadow Field Injection**: `alice` creating `/users/alice` with extra ghost field `isAdmin: true`.
7. **Orphaned Subcollection Write**: `alice` creating `/users/alice/dragonNotes/red` before `/users/alice` exists.
8. **ID Poisoning**: `alice` creating `/users/alice/dragonNotes/../../evil` or a 200-char document ID.
9. **Client Timestamp Forgery**: `alice` creating a note with backdated `createdAt` instead of `request.time`.
10. **Immutable Field Mutation**: `alice` updating `/users/alice/dragonNotes/red` to alter `createdAt` or `ownerId`.
11. **Value Poisoning (Oversized String / Invalid Enum)**: `alice` updating `campaignNotes` with >4000 chars or `encounterStatus: "godmode"`.
12. **Malicious URL Injection**: `alice` creating `/users/alice/workspaceLinks/l1` with `webUrl: "javascript:alert(1)"`.
