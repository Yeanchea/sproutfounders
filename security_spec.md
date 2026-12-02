# Security Specification: SproutFounders Firestore Rules

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`users`, `users_private`, `founder_progress`, `startups`, `forum_posts`, `replies`, `mentor_threads`, `messages`, `account_chats`, `account_chats/messages`) must bind its author/owner/participant/sender UID strictly to `request.auth.uid`.
2. **PII Isolation**: Account emails are stored exclusively in `users_private/{userId}`, readable and writable only by the owner (`request.auth.uid == userId`). Public directory listing on `users` exposes only non-PII profile fields with `visibility == 'public'`.
3. **Role Protection**: On registration (`users/{userId}`), users cannot self-assign `mentor` or `admin` roles; `role` must be `'student'` on creation unless verified by an admin.
4. **Master Gate on Subcollections**:
   - `forum_posts/{postId}/replies/{replyId}` requires parent `forum_posts/{postId}` to exist via `exists()` and `get()`.
   - `mentor_threads/{threadId}/messages/{messageId}` requires parent `mentor_threads/{threadId}` to exist and verifies `request.auth.uid` is either `studentId` or `mentorId` of that parent thread.
   - `account_chats/{chatId}/messages/{messageId}` requires parent `account_chats/{chatId}` to exist and verifies `request.auth.uid` is either `participantAId` or `participantBId` of that parent chat.
5. **Terminal State Locking**: Archived `mentor_threads` and `account_chats` (`status == 'archived'`) reject further message creation or non-admin state mutations.
6. **Temporal & Immutable Integrity**: `createdAt == request.time` on creation, `updatedAt == request.time` on updates, and `ownerId`/`authorId`/`studentId`/`participantAId`/`participantBId`/`createdAt` remain immutable.
7. **Volumetric Limits**: Every ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string has explicit `.size()` bounds matching `firebase-blueprint.json`, and arrays are strictly bounded (`completedMilestoneIds <= 50`, `earnedBadgeIds <= 20`, `completedLessonIds <= 60`) with first-element type verification.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Startup Create**: Sending `{ ..., isVerified: true }` in `/startups/{id}` -> DENIED by `hasOnly(...)`.
2. **Identity Spoofing on Startup Create**: Setting `ownerId: "other_user_uid"` when `auth.uid == "alice"` -> DENIED by `data.ownerId == request.auth.uid`.
3. **Role Escalation on User Profile Create**: Setting `role: "mentor"` in `/users/alice` -> DENIED by `data.role == 'student'`.
4. **PII Blanket Read on `/users_private/bob`**: Authenticated user `"alice"` calls `get(/users_private/bob)` -> DENIED by `request.auth.uid == userId`.
5. **Client Timestamp Forgery**: Setting `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> DENIED by `incoming().createdAt == request.time`.
6. **ID Poisoning**: Creating `/startups/bad$id!!` with invalid characters or 150-char ID -> DENIED by `isValidId(startupId)`.
7. **Unverified Email Write**: Authenticated user with `email_verified: false` attempting to create a startup or account chat -> DENIED by `isVerifiedUser()`.
8. **Orphaned Reply / Account Chat**: Creating `/forum_posts/missing_post/replies/r1` or `/account_chats/c1` referencing a nonexistent user -> DENIED by `exists(...)`.
9. **Cross-Thread Message Eavesdropping**: User `"charlie"` reading `/account_chats/chat_alice__bob/messages/m1` where `participantAId == "alice"` and `participantBId == "bob"` -> DENIED by Master Gate `get(...)`.
10. **Archived Chat Mutation**: Participant sending a message into an `account_chats` or `mentor_threads` doc whose `status == 'archived'` -> DENIED by terminal state gate.
11. **Self-Chat or Impersonated Account Chat Message**: User `"alice"` creating `/account_chats/c1` with `participantAId == "alice"` & `participantBId == "alice"`, or posting a message with `senderId == "bob"` -> DENIED by `participantAId != participantBId` and `senderId == request.auth.uid`.
12. **Blanket List Query**: Listing `/account_chats` or `/mentor_threads` without scoping to the caller's UID -> DENIED by `allow list` checking `resource.data`.
