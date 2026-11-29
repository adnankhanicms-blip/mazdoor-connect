# Mazdoor Connect — Security Specification

## 1. Data Invariants
1. **Unique Mobile Account**: Each Pakistani mobile number in `/phoneRegistry/{phoneId}` binds to exactly one `uid` and cannot be claimed by another user.
2. **PII Isolation**: Private user records (`/users/{userId}`) containing email and phone are readable only by the owner or admin. Public `/workers/{workerId}` and `/jobs/{jobId}` contain zero personal email/phone fields. Contact records (`/workerContacts`, `/employerContacts`) require verified authentication.
3. **Role Integrity**: Users cannot self-assign `role == 'admin'` or set `isApproved == true` on `/workers/{workerId}` during creation or profile update; only admins can approve or block accounts.
4. **Master Gate Chat Isolation**: Messages in `/conversations/{conversationId}/messages/{messageId}` require `get()` verification on the parent conversation confirming `request.auth.uid` is `participantA` or `participantB`.
5. **No Duplicate Applications or Self-Hiring**: Applications use deterministic IDs (`${jobId}_${workerId}`), must reference an existing open job, and `workerId` cannot equal `employerId`.
6. **Terminal State Locking**: Once a job reaches `completed` or `cancelled`, or an application reaches `completed` or `rejected`, non-admin clients cannot mutate its state.
7. **Server Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: Creating `/users/{uid}` with `role: "admin"` as a non-admin user.
2. **Self-Approval Escalation**: Creating `/workers/{uid}` with `isApproved: true`.
3. **Ghost Field Shadow Write**: Creating `/jobs/{jobId}` with an undeclared field `isFeatured: true`.
4. **PII Blanket Read**: Listing `/users` or reading `/users/{otherUid}` as a non-admin user.
5. **Duplicate Phone Claim**: Creating `/phoneRegistry/03001234567` when it already exists for another UID.
6. **Unapproved Worker Listing**: Querying `/workers` without `isApproved == true` filter as a non-admin.
7. **ID Poisoning**: Writing to `/jobs/` with a document ID containing invalid characters (`invalid$id`) or > 128 chars.
8. **Chat Eavesdropping**: Reading `/conversations/{convId}/messages/{msgId}` when not `participantA` or `participantB`.
9. **Spoofed Sender Message**: Creating a message with `senderId != request.auth.uid`.
10. **Self-Application / Spoofed Employer**: Creating `/applications/{appId}` where `workerId != request.auth.uid` or `employerId` doesn't match the referenced job.
11. **Terminal State Tampering**: Updating an application whose existing `status == "completed"` back to `"pending"`.
12. **Client-Forged Timestamp**: Creating a job or review with a past `createdAt` timestamp instead of `serverTimestamp()`.
