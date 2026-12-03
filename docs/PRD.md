# PARAVOX
## Personal Private Vault — Master Product Requirements Document (PRD)

**Project Name:** PARAVOX  
**Project Type:** Personal Cloud Storage & Management System  
**Document Version:** 2.0  
**Development Environment:** Antigravity IDE with AI Coding Agents  
**Framework:** Next.js + TypeScript  
**Deployment:** Vercel  
**Database:** Supabase PostgreSQL  
**Media Storage:** Vercel Blob  
**Document Storage:** Google Drive  
**Primary Purpose:** Securely manage personal documents, pictures, videos, notes, folders, and website credentials through one private website.

---

# 1. PROJECT OVERVIEW

## 1.1 Introduction

PARAVOX is a personal cloud storage and management application designed to function like a private futuristic cloud computer.

The owner will be able to access personal information and digital assets from anywhere using a single website URL.

The application will provide a centralized environment for:

- Personal pictures and photo albums.
- Private pictures and files.
- Videos.
- Documents in different file formats.
- Personal notes.
- Website usernames and passwords.
- Custom folders and subfolders.
- Custom folder cover images.
- Storage monitoring.
- AI-powered system monitoring.
- Automated daily email reports.
- Database health monitoring.
- Automatic backups and recovery.

PARAVOX is primarily intended for one personal owner. It is not a public file-sharing platform or a multi-user cloud storage service.

## 1.2 Main Objectives

1. Create a secure personal cloud vault.
2. Access the vault from any device using a website URL.
3. Protect the application using two environment-variable-controlled passwords.
4. Store private media securely.
5. Manage documents using Google Drive.
6. Support different document and file formats.
7. Organize all content through a universal folder system.
8. Allow custom images for individual folders.
9. Manage website credentials using encryption.
10. Maintain three-version history for notes and credentials.
11. Monitor application, database, and storage health.
12. Use AI to analyze system performance.
13. Receive personalized daily email reports.
14. Implement automated backups and failure notifications.
15. Keep the system affordable and expandable.

## 1.3 Initial Application State

When the application is deployed for the first time:

- No sample pictures.
- No sample albums.
- No sample videos.
- No sample notes.
- No sample credentials.
- No sample documents.
- No unnecessary sample folders.

The dashboard should display a clean empty state with options to create folders and add content.

---

# 2. TECHNOLOGY STACK

| Technology | Purpose |
|---|---|
| Next.js | Main application framework |
| TypeScript | Application programming language |
| Tailwind CSS | Styling |
| Vercel | Hosting and deployment |
| Vercel Blob | Picture, video and private file storage |
| Supabase PostgreSQL | Database |
| Supabase RLS | Database access protection |
| Supabase Cron | Scheduled database tasks |
| Vercel Cron | Scheduled application tasks |
| Google Drive API | Document storage |
| Google OAuth 2.0 | Google authorization |
| Gemini API | AI analysis |
| Grok API | Alternative AI analysis |
| Resend | Email delivery |
| GitHub | Source code management |

### Architecture requirements

Separate the frontend, backend, database, storage, monitoring, and AI integrations.

Use reusable components and service modules.

Never expose server-side secrets to browser code.

The AI provider must be replaceable without rebuilding the monitoring engine.

The folder system must provide a unified interface across different storage providers.

---

# 3. CRITICAL REQUIREMENT: TWO-STEP ENVIRONMENT VARIABLE PASSWORD AUTHENTICATION

**Priority: CRITICAL**

The application must use two separate passwords controlled entirely through server-side environment variables.

## 3.1 Environment variables

```env
FIRST_PASSWORD=YOUR_FIRST_PASSWORD
SECOND_PASSWORD=YOUR_SECOND_PASSWORD
SESSION_SECRET=YOUR_LONG_RANDOM_SECRET
```

The actual values must be configured by the owner.

## 3.2 Authentication flow

### Step 1: First password

When someone opens the website:

- Display the first password screen.
- Ask for Password 1.
- Do not display the second password field yet.
- Verify the submitted password on the server.
- If incorrect, deny access.
- If correct, proceed to the second screen.

### Step 2: Second password

- Display the second password screen.
- Ask for Password 2.
- Verify it independently on the server.
- If incorrect, deny access.
- If correct, complete authentication.

### Step 3: Access granted

After successful verification:

- Display an Access Granted animation.
- Display the personalized welcome screen.
- Show "Hello, Prabir".
- Display the owner's personal photograph.
- Automatically redirect to the dashboard.

## 3.3 Environment-variable change behavior

The application must always use the currently deployed environment-variable values.

Example:

Initial configuration:

```env
FIRST_PASSWORD=ABCD_E
SECOND_PASSWORD=MY_SECOND_PASSWORD
```

Updated configuration:

```env
FIRST_PASSWORD=XYZ
SECOND_PASSWORD=MY_SECOND_PASSWORD
```

After restarting the local application or deploying the updated Vercel configuration:

- XYZ becomes the valid first password.
- ABCD_E becomes invalid.
- Password 2 remains unchanged.
- No database update is required.
- No source-code modification is required.

The same behavior applies independently to Password 2.

### Mandatory implementation rules

1. Read password values from server-side environment variables.
2. Never hardcode authentication passwords.
3. Never store them in Supabase.
4. Never expose them to frontend JavaScript.
5. Use secure constant-time comparison where practical.
6. Fail securely if either variable is missing.
7. Do not provide fallback passwords.
8. Validate authentication on every protected backend operation.

## 3.4 Session management

- Use HTTP-only cookies.
- Enable Secure cookies in production.
- Use SameSite protection.
- Implement session expiration.
- Validate sessions on protected routes.
- Implement session revocation.
- Invalidate existing sessions when password configuration changes.

Use an appropriate server-side session version or configuration fingerprint mechanism. Do not rely exclusively on long-lived browser cookies.

## 3.5 Additional security

- Rate-limit login attempts.
- Implement temporary lockouts.
- Record failed attempts without recording passwords.
- Protect against brute-force attacks.
- Prevent direct API authentication bypass.

---

# 4. PERSONALIZED WELCOME SCREEN

Create a futuristic welcome experience.

Content:

- HELLO, PRABIR.
- WELCOME BACK.
- Personal photograph.
- Access Granted animation.
- Futuristic system activation animation.

Automatically transition to the dashboard without unnecessary delays.

---

# 5. MAIN DASHBOARD

## 5.1 Design

Use a futuristic Sci-Fi / Cyberpunk HUD interface.

Color palette:

- Black background.
- Neon cyan.
- Electric blue.
- Orange.
- White and light grey.

Use glowing borders, subtle scanlines, futuristic typography, monitoring graphics, and smooth animations.

Readability and functionality are more important than visual effects.

## 5.2 Dashboard sections

1. Notes.
2. Pictures.
3. Videos.
4. Usernames & Passwords.
5. Documents.
6. Folders.
7. Storage Management.
8. AI Intelligence.
9. Settings.

## 5.3 Dashboard information

Display:

- Today's date.
- Current time.
- Total folders.
- Total pictures.
- Total albums.
- Total videos.
- Total notes.
- Total saved credentials.
- Total documents.
- Storage usage.
- Available storage.
- Database connection status.
- Application status.
- Latest backup status.
- Last successful heartbeat.

All statistics must come from actual application data.

## 5.4 Empty state

Provide attractive empty-state cards with actions:

- Create your first folder.
- Add your first note.
- Upload your first picture.
- Create your first album.
- Upload your first video.
- Save your first credential.
- Add your first document.

---

# 6. UNIVERSAL FOLDER MANAGEMENT SYSTEM

**Priority: CRITICAL — NEW REQUIREMENT**

The folder system is one of the core features of PARAVOX.

The application should provide a unified folder-based experience, similar to a personal computer's file explorer.

Pictures, videos, documents, notes, and other supported content must be organizable through folders.

The folder system must work consistently across all relevant application sections.

## 6.1 Main objective

The owner should be able to organize digital content in a familiar folder structure.

Example:

```text
PARAVOX
│
├── Personal
│   ├── Family Photos
│   ├── Travel
│   ├── Personal Documents
│   └── Important Files
│
├── Education
│   ├── Certificates
│   ├── Admit Cards
│   ├── Study Materials
│   └── Projects
│
├── Work
│   ├── HTML Projects
│   ├── Documents
│   └── Source Files
│
├── Media
│   ├── Pictures
│   ├── Videos
│   └── Memories
│
└── Personal Notes
    ├── Ideas
    ├── Important Notes
    └── Daily Notes
```

The above is an illustrative structure only. The application must not automatically create these sample folders during initial deployment.

The owner creates their own structure.

## 6.2 Folder creation

Allow the owner to:

- Create folders.
- Create nested folders.
- Rename folders.
- Delete folders.
- Move folders.
- Search folders.
- Open folders.
- View folder contents.
- Change folder cover images.
- Change folder descriptions.
- Move files between folders.

There should be no unnecessary artificial limit on folder creation, apart from actual service and database limitations.

## 6.3 Nested folder support

Support multiple levels of nested folders.

Example:

```text
Education
   └── University
         └── Semester 1
               └── Notes
                     └── Programming
```

The application must support:

- Parent folders.
- Child folders.
- Folder hierarchy.
- Breadcrumb navigation.
- Folder path display.
- Moving folders between parent folders.

Prevent circular folder relationships.

A folder cannot become its own parent or a descendant of itself.

## 6.4 Custom folder cover images

**Priority: HIGH**

Every folder must support a customizable visual cover image.

The owner should be able to assign a personal image to each folder for easy identification.

Example:

- Education folder: Graduation or university image.
- Travel folder: Travel photograph.
- Family folder: Family photograph.
- Projects folder: Project-related image.
- Documents folder: Custom document-related image.

### Folder image functionality

Allow the owner to:

1. Upload a custom folder cover image.
2. Select an existing picture from PARAVOX.
3. Replace the current cover image.
4. Remove the cover image.
5. Restore the default folder appearance.

### Folder appearance

Display the selected image as the folder's thumbnail or cover.

Use an attractive folder-card layout.

Each folder card should display:

- Folder cover image.
- Folder name.
- Number of contained items.
- Number of child folders.
- Last modified date.
- Optional folder description.

If no image is selected, display a default futuristic folder icon.

The folder cover image must be independent of the actual folder contents.

Changing or deleting a folder cover image must not accidentally delete the original picture if that picture is also stored elsewhere.

Use appropriate image references or independent copies.

## 6.5 Folder visibility

Support private and public visibility where appropriate.

Default visibility: PRIVATE.

Changing a folder's visibility must not automatically expose all its contents.

Each item must retain its own access-control rules.

Public access must require explicit owner confirmation.

## 6.6 Folder operations

Support the following operations:

| Operation | Requirement |
|---|---|
| Create | Create new folders |
| Rename | Change folder names |
| Delete | Delete folders safely |
| Move | Move folders to another location |
| Copy | Copy supported content where appropriate |
| Search | Search folders and their contents |
| Sort | Sort by name, date, or type |
| Filter | Filter by content type |
| Cover image | Upload or select a folder image |
| Description | Add or edit descriptions |

When deleting a non-empty folder, ask the owner whether to move its contents elsewhere or delete the contents permanently.

Never perform destructive deletion without confirmation.

## 6.7 Universal folder integration

The folder system must integrate with:

- Pictures.
- Albums.
- Videos.
- Documents.
- Notes.
- Other supported files.

Credential management can use a compatible category or organizational grouping system, but passwords must never be exported or exposed through ordinary file operations.

## 6.8 Folder database architecture

Suggested table:

`folders`

Fields:

- id.
- owner_id.
- name.
- description.
- parent_folder_id.
- cover_image_reference.
- visibility.
- created_at.
- updated_at.

Use UUID primary keys and appropriate foreign keys.

Use a separate folder-content relationship or carefully designed ownership references to associate items with folders.

The same physical file must not needlessly be duplicated just because it appears in different organizational views.

## 6.9 Storage-provider independence

The folder system must be managed through Supabase metadata.

Actual files may reside in different providers:

- Pictures: Vercel Blob.
- Videos: Vercel Blob.
- Documents: Google Drive.
- Folder images: Vercel Blob or references to existing media.
- Notes: Supabase PostgreSQL.
- Credentials: Supabase PostgreSQL with encryption.

The owner must experience these as one unified file-management environment.

## 6.10 Folder navigation interface

Provide:

- Folder grid view.
- Folder list view.
- Breadcrumb navigation.
- Search bar.
- Sorting options.
- File-type filters.
- Folder creation button.
- Upload button.
- Folder image customization.

The interface should feel like a modern desktop file explorer while retaining the PARAVOX futuristic design.

---

# 7. PICTURE AND ALBUM MANAGEMENT

## 7.1 Picture management

Use Vercel Blob.

Support:

- Upload pictures.
- View pictures.
- Delete pictures.
- Search pictures.
- Display upload dates.
- Display file sizes.
- Display image previews.
- Move pictures between folders.
- Select public or private visibility.
- Organize pictures into albums.

## 7.2 Album management

Allow:

- Creating albums.
- Renaming albums.
- Deleting albums.
- Adding descriptions.
- Setting album cover pictures.
- Moving pictures between albums.
- Viewing album contents.

Album fields:

- Album name.
- Description.
- Cover picture.
- Creation date.
- Picture count.
- Visibility.

Albums and folders must work together without creating unnecessary duplicate files.

## 7.3 Public and private visibility

Default: PRIVATE.

Private pictures must require authenticated access.

Do not expose unrestricted permanent public URLs for private media.

Use authenticated server-side authorization and suitable protected delivery mechanisms.

Public pictures become accessible only after explicit owner action.

Changing an album's visibility must not accidentally expose private pictures.

## 7.4 Picture storage information

Display:

- Total picture count.
- Total picture storage.
- Storage used by each album.
- Upload dates.
- Remaining storage.

---

# 8. VIDEO MANAGEMENT

Store videos using Vercel Blob.

Features:

- Upload videos.
- View videos.
- Play videos directly on the website.
- Delete videos.
- Search videos.
- Display video names.
- Display file sizes.
- Display upload dates.
- Display storage consumption.
- Move videos between folders.

Implement upload progress indicators and meaningful error messages.

Private videos must not be accessible through unrestricted public URLs.

Use appropriate provider-specific upload limits.

---

# 9. GOOGLE DRIVE DOCUMENT AND FILE MANAGEMENT

**Priority: HIGH**

Google Drive will be the primary storage provider for documents and general-purpose files.

The owner should be able to upload and manage different file formats without requiring a separate application section for every extension.

## 9.1 Supported file formats

Support common file formats, including:

| Category | File formats |
|---|---|
| Word documents | DOC, DOCX, ODT |
| PDF | PDF |
| Text | TXT, RTF, MD |
| Web files | HTML, HTM, CSS |
| Source code | SH, JS, TS, PY, JAVA, C, CPP |
| Spreadsheets | XLS, XLSX, CSV, ODS |
| Presentations | PPT, PPTX, ODP |
| Archives | ZIP, RAR, 7Z |
| Images | JPG, JPEG, PNG, GIF, WEBP, SVG |
| Other | Other supported file types |

The system should support custom and uncommon file extensions where Google Drive accepts the upload.

Do not restrict the owner to only DOCX and PDF files.

The application should use file metadata and MIME types appropriately.

Some file formats may require downloading rather than browser previewing.

**Important:** Files such as `.sh` are stored and managed as files only. The application must never execute uploaded scripts or source code.

## 9.2 Document management features

Allow the owner to:

- Upload documents.
- View documents.
- Download documents.
- Delete documents.
- Rename documents.
- Search documents.
- Organize documents into folders.
- Move documents between folders.
- Display file sizes.
- Display upload dates.
- Display file extensions.
- Preview supported formats.

## 9.3 File upload interface

Provide a general upload experience.

Support:

- File selection.
- Multiple-file selection where supported.
- Drag-and-drop uploads.
- Upload progress.
- Upload cancellation where supported.
- Upload error messages.
- File size validation.
- File type identification.

The upload system should preserve original file names and extensions.

## 9.4 File preview

Where technically supported, provide browser previews.

Examples:

- PDF preview.
- Image preview.
- Text preview.
- HTML source preview.
- Supported document previews.

For unsupported formats, provide a download option.

Do not execute uploaded HTML, scripts, or executable content inside the main application origin.

Treat uploaded content as untrusted.

## 9.5 Google Drive integration

Use:

- Google Drive API.
- Google OAuth 2.0.
- Secure token management.

Support document uploads, downloads, renaming, deletion, and permission management.

The application must not automatically make documents public.

Public access requires explicit owner action and appropriate Google Drive permission changes.

## 9.6 Google Drive folder integration

The owner must be able to organize Drive-backed documents through the PARAVOX universal folder interface.

The application should maintain a mapping between:

- PARAVOX folder ID.
- Google Drive file ID.
- Google Drive parent relationship where applicable.
- File metadata.

Decide and document whether folders are application-managed logical folders or mirrored Google Drive folders.

Avoid inconsistent folder relationships between Google Drive and Supabase.

## 9.7 Storage monitoring

Retrieve actual Google Drive storage information where the API provides it.

Display:

- Total account quota.
- Used storage.
- Available storage.
- Documents stored through PARAVOX.

Google Drive storage is shared with other Google services. Clearly label account-level quota information.

---

# 10. USERNAME AND PASSWORD MANAGER

**Priority: CRITICAL**

Build a secure personal credential manager.

## 10.1 Credential fields

Each credential must contain:

- Website name.
- Website URL.
- Username.
- Password.
- Creation date.
- Last updated date.

## 10.2 Features

- Add credentials.
- View credentials.
- Edit credentials.
- Delete credentials.
- Search credentials.
- Copy usernames.
- Copy passwords.
- Toggle password visibility.
- View previous versions.
- Restore previous versions.

## 10.3 Encryption

Never store credentials in plaintext.

Use authenticated encryption such as AES-256-GCM.

Requirements:

- Encrypt usernames and passwords before database storage.
- Encrypt historical versions.
- Keep encryption keys on the server.
- Never expose encryption keys to the browser.
- Use a separate encryption key from SESSION_SECRET.
- Use secure nonce/IV generation.
- Store keys in server-side secrets or an appropriate key-management system.
- Plan key rotation and encrypted backup recovery.

Example:

```env
VAULT_ENCRYPTION_KEY=YOUR_SECURE_32_BYTE_KEY
```

## 10.4 Three-version history

Maximum three total versions per credential:

1. Current version.
2. Previous version 1.
3. Previous version 2.

When a credential is updated:

- Save the old current snapshot.
- Shift previous version 1 to previous version 2.
- Move the old current version to previous version 1.
- Save the new credential as current.
- Permanently remove the oldest version.

Username and password must always be versioned together.

## 10.5 Restore functionality

Restoring an older version must create a new history transition.

It must not silently overwrite or destroy the current history.

---

# 11. NOTES MANAGEMENT

Build a personal note-taking system.

## 11.1 Features

- Create notes.
- View notes.
- Edit notes.
- Delete notes.
- Search notes.
- Organize notes into folders.
- Display creation dates.
- Display last updated dates.

## 11.2 Note fields

- Note ID.
- Note title.
- Note content.
- Creation timestamp.
- Updated timestamp.

## 11.3 Three-version history

Maintain:

1. Current version.
2. Previous version 1.
3. Previous version 2.

When editing:

- Save the current note.
- Shift previous version 1 to previous version 2.
- Move the old current version to previous version 1.
- Save the new content.
- Remove the oldest version.

Restoring an older version must also create a new history transition.

---

# 12. STORAGE MANAGEMENT

Create a dedicated storage overview.

## 12.1 Vercel Blob

Display:

- Actual available capacity or plan allowance.
- Used storage.
- Remaining storage.
- Picture storage.
- Video storage.
- Other file storage.

## 12.2 Google Drive

Display:

- Total account quota.
- Used storage.
- Remaining storage.
- Documents stored through PARAVOX.

## 12.3 Storage warnings

Default thresholds:

- 80%: Warning.
- 90%: High usage.
- 95%: Critical.

Use configurable thresholds.

Never assume a fixed 1 GB allowance or fabricate storage capacity.

Clearly distinguish actual usage, estimated application usage, and provider plan limits.

---

# 13. AI-POWERED VAULT INTELLIGENCE

**Priority: HIGH**

Build an intelligent monitoring system.

## 13.1 AI providers

Support:

- Google Gemini API.
- xAI Grok API.

Example:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=
GROK_API_KEY=
AI_MODEL=
```

The owner should be able to switch providers through the dashboard.

Keep AI integrations separate through a common provider interface.

## 13.2 Monitoring engine

Monitor available information:

**Application monitoring**

- Application availability.
- Response time.
- API endpoint health.
- API errors.
- Failed requests.
- Serverless execution failures.

**Infrastructure monitoring**

- CPU usage where supported.
- RAM usage where supported.
- GPU usage where supported.
- Peak and average resource utilization.

A normal Vercel-hosted Next.js application cannot directly inspect the complete host machine's CPU, GPU, or RAM utilization.

Use an external monitoring integration if these metrics are required.

Unavailable metrics must display "Not available".

**Database monitoring**

- Supabase connection status.
- Database response time.
- Query failures.
- Database storage usage.
- Failed operations.
- Last successful heartbeat.

**Storage monitoring**

- Vercel Blob usage.
- Google Drive usage.
- Remaining storage.
- Folder count.
- Picture count.
- Album count.
- Video count.
- Document count.

**Vault activity**

- Total notes.
- Total credentials.
- Total pictures.
- Total videos.
- Total documents.
- Total folders.
- Daily uploads.
- Daily deletions.
- Daily changes.

**Security monitoring**

- Failed authentication attempts.
- Unusual login activity.
- Unauthorized API access attempts.
- Suspicious application activity.

## 13.3 AI analysis

AI should analyze monitoring summaries and explain:

- Whether the system is healthy.
- Whether storage is increasing unusually.
- Whether application performance has changed.
- Whether scheduled jobs succeeded.
- Whether backups completed.
- Whether errors increased.
- Whether security alerts occurred.
- Whether maintenance is recommended.

Never send actual passwords, decrypted credentials, private note contents, private images, or encryption keys to AI providers.

AI recommendations must be based on actual monitoring data.

Missing information must be clearly identified.

## 13.4 AI settings

Allow the owner to:

- Select Gemini or Grok.
- Enter or update an API key.
- Select an AI model.
- Test the connection.
- Enable or disable AI analysis.
- Generate analysis manually.
- View previous analyses.
- View usage information where available.

Store provider credentials securely on the server.

---

# 14. DAILY PERSONALIZED EMAIL REPORTING

**Priority: HIGH**

Use Resend for daily email reports.

## 14.1 Email configuration

Allow the owner to configure:

- Recipient email address.
- AI provider.
- AI model.
- Report status.
- Delivery time.
- Timezone.

Defaults:

```env
DAILY_REPORT_TIME=08:00
TIMEZONE=Asia/Kolkata
```

The recipient email must be editable through the dashboard.

Store the recipient configuration securely in Supabase.

## 14.2 Daily report contents

Include:

**System performance**

- CPU usage, if available.
- RAM usage, if available.
- Application response time.
- Application availability.
- Performance changes.

**Storage**

- Blob storage usage.
- Remaining Blob storage.
- Google Drive usage.
- Remaining Google Drive storage.
- Storage growth.

**Vault statistics**

- Pictures.
- Albums.
- Videos.
- Documents.
- Notes.
- Credentials.
- Folders.

**Daily activity**

- Pictures uploaded.
- Pictures deleted.
- Videos uploaded.
- Documents added.
- Notes created or edited.
- Credentials updated.
- Folders created or modified.

**System health**

- Database status.
- API health.
- Cron execution status.
- Heartbeat status.
- Backup status.
- Failed operations.
- Security alerts.

**AI-generated explanation**

Explain:

- What happened.
- Whether everything is working.
- What changed compared with yesterday.
- What needs attention.
- Recommended actions.

Never include actual passwords or private note contents.

## 14.3 Scheduling

Use Vercel Cron or an appropriate scheduled execution mechanism.

Workflow:

1. Scheduled trigger executes.
2. Monitoring engine collects metrics.
3. Metrics are validated.
4. Daily activity is calculated.
5. AI analyzes the summary.
6. Email content is generated.
7. Resend sends the email.
8. Delivery attempt is recorded.
9. Report history is saved.

Implement idempotency to prevent duplicate reports.

## 14.4 Immediate failure notifications

Send immediate notifications for:

- Database unavailable.
- Backup failure.
- Repeated application failures.
- Critical storage threshold reached.
- Scheduled job failure.
- Monitoring system failure.

Avoid unnecessary email spam through configurable alert thresholds.

## 14.5 Weekly reports

Provide optional weekly reports containing:

- Storage growth.
- Performance trends.
- Application availability.
- Upload and deletion activity.
- Database health.
- Backup success rate.
- Security events.
- AI maintenance recommendations.

---

# 15. SUPABASE DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Suggested tables:

| Table | Purpose |
|---|---|
| notes | Current notes |
| note_versions | Previous note versions |
| passwords | Encrypted current credentials |
| password_versions | Encrypted credential history |
| albums | Album information |
| media | Picture and video metadata |
| documents | Google Drive document metadata |
| folders | Folder hierarchy and metadata |
| folder_items | Folder-content relationships where needed |
| vault_settings | Owner preferences |
| monitoring_snapshots | Collected monitoring metrics |
| daily_reports | Generated report records |
| email_logs | Email delivery history |
| heartbeat | Scheduled health information |
| backup_logs | Backup records |
| security_events | Security event records |

## 15.1 Database requirements

- UUID primary keys.
- Timestamps.
- Appropriate foreign keys.
- Database indexes.
- Database migrations.
- Supabase RLS.
- Server-side validation.
- Transactional version history.
- Secure ownership relationships.

## 15.2 Folder relationships

The database must maintain folder relationships independently of the underlying storage provider.

Each supported item should have a reliable relationship with its folder.

The system must prevent:

- Invalid parent references.
- Circular folder structures.
- Accidental orphaning of files.
- Unauthorized folder access.
- Accidental exposure of private content.

Moving a file between folders should generally update metadata rather than duplicate the physical file.

## 15.3 Personal owner authorization

Use a secure owner identity or equivalent authorization model.

Every user-owned record must be associated with the owner.

Verify authorization on every protected backend operation.

Never rely on frontend visibility controls for security.

## 15.4 Environment variables

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The service-role key must only be used in trusted server-side code.

Never expose it through NEXT_PUBLIC variables.

---

# 16. CRON JOB AND DATABASE AVAILABILITY

Implement scheduled heartbeat monitoring.

Requirements:

- Execute a daily database health check.
- Verify database connectivity.
- Execute a lightweight legitimate query.
- Update the heartbeat table.
- Record successful execution.
- Record failure information.
- Monitor the last successful execution.
- Send alerts when scheduled execution fails.

Use Supabase Cron where appropriate.

Use Vercel Cron or an external scheduler for application-level tasks.

Protect scheduled endpoints with authentication secrets.

A heartbeat does not guarantee that a Supabase Free project will never pause.

Monitor actual project status and applicable inactivity policies.

---

# 17. BACKUP AND RECOVERY

Implement an independent backup strategy.

## 17.1 Database backups

- Scheduled database backups.
- Encrypted backups.
- Independent backup storage.
- Backup timestamps.
- Backup integrity verification.
- Backup success/failure logs.

## 17.2 Media backups

Back up important pictures, videos, documents, and files according to the owner's configuration and storage limits.

Include folder metadata and folder cover-image references.

Do not assume the primary storage provider is sufficient backup protection.

## 17.3 Recovery

Document how to:

- Restore database backups.
- Restore media files.
- Recover credential encryption keys.
- Restore application settings.
- Restore folder relationships.
- Recover the application after accidental deletion.

A backup is not considered successful until its integrity can be verified.

---

# 18. SECURITY REQUIREMENTS

Implement:

1. Two-step environment-variable password authentication.
2. Server-side password verification.
3. Secure HTTP-only cookies.
4. Session expiration.
5. Session revocation.
6. Login rate limiting.
7. Brute-force protection.
8. Protected backend routes.
9. Supabase RLS.
10. Encrypted credentials.
11. Encrypted credential history.
12. Private media access.
13. Authenticated downloads.
14. Secure Google OAuth.
15. Server-side API key storage.
16. Secure file upload validation.
17. File size restrictions.
18. File type identification.
19. Input validation.
20. Protection against unauthorized API access.
21. Secure backup storage.
22. CSRF protection where applicable.
23. Secure response headers.
24. Dependency vulnerability checks.
25. Audit logging without sensitive payloads.
26. Secure folder authorization.
27. Protection against folder traversal and invalid hierarchy.
28. Safe file previews.

Never expose:

- Supabase service-role keys.
- Vercel Blob access tokens.
- Google refresh tokens.
- Gemini API keys.
- Grok API keys.
- Resend API keys.
- Encryption keys.
- Session secrets.

Never log passwords, tokens, private file URLs, or decrypted credentials.

Uploaded scripts, HTML, and other potentially executable files must never execute automatically.

---

# 19. USER INTERFACE AND DESIGN SYSTEM

## 19.1 Visual direction

Futuristic Sci-Fi / Cyberpunk HUD.

The application should feel like a personal futuristic computer system.

Color palette:

| Element | Color |
|---|---|
| Primary background | Black |
| Primary accent | Neon cyan |
| Secondary accent | Orange |
| Additional accent | Electric blue |
| Primary text | White |
| Secondary text | Light grey |

## 19.2 Design characteristics

- Futuristic HUD components.
- Glowing borders.
- Circular monitoring graphics.
- Sci-fi typography.
- Subtle scanline effects.
- Access Granted animations.
- Loading animations.
- Smooth transitions.
- Futuristic cards.
- Storage progress indicators.
- Monitoring graphs.
- Visual folder cards.
- Custom folder cover images.
- Modern file explorer.
- Breadcrumb navigation.

Avoid excessive visual effects.

## 19.3 Responsive design

Support:

- Desktop.
- Laptop.
- Tablet.
- Android phones.
- iPhones.

All major features, including folder management and file uploads, must work on mobile.

---

# 20. APPLICATION SETTINGS

Create a centralized settings section.

### Authentication

Display authentication status without revealing environment-variable passwords.

### AI settings

- AI provider.
- AI model.
- API key configuration.
- AI analysis status.

### Email settings

- Recipient email.
- Delivery time.
- Timezone.
- Test email.
- Daily report enable/disable.

### Storage settings

- Blob status.
- Google Drive connection.
- Storage warnings.

### Folder settings

- Default folder view.
- Default sorting.
- Folder display preferences.

### System settings

- Last heartbeat.
- Last backup.
- Last report.
- Application health.

### Security settings

- Current session status.
- Session expiration.
- Recent security events.

Do not add dashboard controls that change FIRST_PASSWORD or SECOND_PASSWORD in Supabase.

These passwords must remain controlled by environment variables only.

---

# 21. DEVELOPMENT ARCHITECTURE

Use a clean and maintainable Next.js application architecture.

Suggested structure:

```text
personal-private-vault/
│
├── public/
│   ├── images/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── auth/
│   │   ├── welcome/
│   │   ├── dashboard/
│   │   ├── folders/
│   │   ├── notes/
│   │   ├── pictures/
│   │   ├── videos/
│   │   ├── passwords/
│   │   ├── documents/
│   │   ├── storage/
│   │   ├── intelligence/
│   │   ├── settings/
│   │   └── api/
│   │
│   ├── components/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── folders/
│   │   ├── notes/
│   │   ├── pictures/
│   │   ├── videos/
│   │   ├── passwords/
│   │   ├── documents/
│   │   ├── intelligence/
│   │   ├── storage/
│   │   └── shared/
│   │
│   ├── lib/
│   │   ├── auth/
│   │   ├── supabase/
│   │   ├── blob/
│   │   ├── google-drive/
│   │   ├── encryption/
│   │   ├── ai/
│   │   ├── email/
│   │   ├── monitoring/
│   │   ├── folders/
│   │   └── validation/
│   │
│   ├── services/
│   ├── types/
│   └── middleware.ts
│
├── supabase/
│   └── migrations/
│
├── tests/
│
├── .env.example
├── .gitignore
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

This structure is a suggested starting point. The AI coding agent may adjust it when technically justified.

---

# 22. ENVIRONMENT VARIABLE CONFIGURATION

Maintain a documented `.env.example` file.

```env
# Authentication
FIRST_PASSWORD=
SECOND_PASSWORD=
SESSION_SECRET=

# Encryption
VAULT_ENCRYPTION_KEY=

# Supabase
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Vercel Blob
BLOB_READ_WRITE_TOKEN=

# Google Drive
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=

# AI
AI_PROVIDER=gemini
AI_MODEL=
GEMINI_API_KEY=
GROK_API_KEY=

# Email
RESEND_API_KEY=
DAILY_REPORT_EMAIL=

# Monitoring
ENABLE_DAILY_REPORT=true
DAILY_REPORT_TIME=08:00
TIMEZONE=Asia/Kolkata
```

Requirements:

- `.env.local` must be included in `.gitignore`.
- `.env.example` must contain placeholders only.
- Never commit actual secrets.
- Never expose secrets through client-side environment variables.
- Validate required environment variables at server startup.
- Document where each variable must be configured in Vercel.

FIRST_PASSWORD and SECOND_PASSWORD must always remain the exclusive source of the two authentication passwords.

---

# 23. DEVELOPMENT ROADMAP

Develop the application phase by phase.

## Phase 1: Project Setup

1. Create Next.js project.
2. Configure TypeScript.
3. Configure Tailwind CSS.
4. Configure GitHub repository.
5. Configure Vercel.
6. Connect Supabase.
7. Configure environment variables.
8. Establish application architecture.

## Phase 2: Authentication

9. Build first password screen.
10. Build second password screen.
11. Implement environment-variable verification.
12. Implement secure sessions.
13. Implement rate limiting.
14. Implement session revocation.
15. Build Access Granted animation.
16. Build personalized welcome screen.

## Phase 3: Dashboard

17. Build futuristic dashboard.
18. Implement empty states.
19. Add date and time.
20. Add vault statistics.
21. Add system status.
22. Add storage overview.

## Phase 4: Universal Folder System

23. Design folder database schema.
24. Implement folder creation.
25. Implement folder renaming.
26. Implement folder deletion.
27. Implement nested folders.
28. Implement folder movement.
29. Implement breadcrumb navigation.
30. Implement folder searching.
31. Implement folder cover image uploads.
32. Implement existing-picture selection for folder covers.
33. Implement folder grid and list views.
34. Integrate folders with media and document metadata.
35. Test folder hierarchy and permissions.

## Phase 5: Pictures and Albums

36. Integrate Vercel Blob.
37. Implement picture uploads.
38. Implement album creation.
39. Implement album editing.
40. Implement album deletion.
41. Implement picture movement.
42. Implement public/private visibility.
43. Implement storage monitoring.

## Phase 6: Videos

44. Implement video uploads.
45. Implement video playback.
46. Implement video management.
47. Implement video deletion.
48. Integrate video folders.

## Phase 7: Google Drive

49. Create Google Cloud project.
50. Enable Google Drive API.
51. Configure OAuth 2.0.
52. Implement document uploads.
53. Support multiple file formats.
54. Implement document management.
55. Implement file previews where supported.
56. Implement folder integration.
57. Implement explicit public permissions.
58. Implement storage monitoring.

## Phase 8: Password Manager

59. Build credential manager.
60. Implement encryption.
61. Implement credential editing.
62. Implement three-version history.
63. Implement history viewing.
64. Implement restore functionality.

## Phase 9: Notes

65. Build notes manager.
66. Implement note creation.
67. Implement note editing.
68. Implement note searching.
69. Implement folder organization.
70. Implement three-version history.
71. Implement restore functionality.

## Phase 10: Maintenance

72. Configure Supabase Cron.
73. Configure external heartbeat monitoring.
74. Implement automatic backups.
75. Implement backup verification.
76. Implement storage warnings.
77. Test security.

## Phase 11: AI Intelligence

78. Build monitoring engine.
79. Integrate application monitoring.
80. Integrate database monitoring.
81. Integrate storage monitoring.
82. Integrate available infrastructure metrics.
83. Integrate Gemini API.
84. Integrate Grok API.
85. Implement AI provider switching.
86. Implement AI health analysis.
87. Build AI Intelligence Settings.

## Phase 12: Daily Email Reporting

88. Integrate Resend.
89. Implement editable recipient email.
90. Build daily email template.
91. Configure scheduled reporting.
92. Implement daily AI reports.
93. Implement immediate failure notifications.
94. Implement weekly reports.
95. Implement report history.
96. Implement email delivery tracking.

## Phase 13: Final Testing and Deployment

97. Test all authentication scenarios.
98. Test environment-variable password changes.
99. Test folder creation and management.
100. Test folder cover image functionality.
101. Test folder hierarchy.
102. Test credential encryption.
103. Test version history.
104. Test media permissions.
105. Test multiple document formats.
106. Test Google Drive integration.
107. Test AI integrations.
108. Test daily reports.
109. Test cron execution.
110. Test backups and restoration.
111. Test mobile responsiveness.
112. Complete production deployment.

---

# 24. ACCEPTANCE CRITERIA

The application is complete only when the following requirements are satisfied.

## Authentication

- First password comes from FIRST_PASSWORD.
- Second password comes from SECOND_PASSWORD.
- Both are verified on the server.
- Neither is stored in Supabase.
- Environment-variable changes replace old passwords after restart or redeployment.
- Existing sessions are appropriately revoked.
- Direct dashboard access without authentication is denied.

## Folder system

- Folders can be created, renamed, and deleted.
- Nested folders work.
- Folder movement works.
- Breadcrumb navigation works.
- Custom folder cover images work.
- Existing pictures can be selected as folder covers.
- Removing a cover image does not accidentally delete its source picture.
- Folder search works.
- Folder relationships remain consistent.
- Folder permissions are enforced.
- All relevant content types can be organized.

## Pictures and videos

- Uploads work.
- Deletion works.
- Albums work.
- Folder organization works.
- Private access is protected.
- Public access requires explicit permission.
- Storage statistics use actual provider information.

## Documents

- Google OAuth works.
- Different file formats can be uploaded.
- Upload and download work.
- Rename and deletion work.
- Folder organization works.
- Preview works for supported formats.
- Unsupported previews have download alternatives.
- Public permission is explicit.
- Storage quota is retrieved where supported.

## Credentials

- Encryption works.
- Plaintext passwords are never stored.
- Historical credentials are encrypted.
- Only three total versions exist.
- Restore works correctly.

## Notes

- Create, edit, delete, and search work.
- Folder organization works.
- Only three versions are maintained.
- Restore preserves history.

## AI monitoring

- Real metrics are collected where available.
- Unavailable metrics are identified.
- Gemini and Grok integrations work.
- Provider switching works.
- AI analysis uses actual collected information.
- AI does not receive sensitive vault contents.

## Email reporting

- Recipient email can be changed.
- Daily report is automatically generated.
- Report delivery is recorded.
- Immediate critical alerts work.
- Weekly summaries work.
- Duplicate reports are prevented.

## Backup and security

- Backups execute.
- Backup integrity is verified.
- Recovery procedures are documented.
- Secrets are not exposed.
- Database authorization is enforced.

---

# 25. DEVELOPMENT RULES FOR ANTIGRAVITY AI AGENTS

The AI coding agent must follow these rules throughout development.

1. Read and understand this complete PRD before writing code.
2. Inspect the existing project before modifications.
3. Never assume a feature works without testing it.
4. Develop phase by phase.
5. Do not skip mandatory requirements.
6. Do not implement decorative buttons without functionality.
7. Separate frontend and backend responsibilities.
8. Use TypeScript throughout.
9. Maintain reusable components.
10. Preserve existing working functionality.
11. Avoid unnecessary project rewrites.
12. Never expose server-side environment variables.
13. Never hardcode authentication passwords.
14. FIRST_PASSWORD and SECOND_PASSWORD remain the exclusive authentication password sources.
15. Implement database migrations.
16. Implement secure server-side validation.
17. Test each feature before moving to the next phase.
18. Fix errors instead of hiding them.
19. Never fabricate monitoring statistics.
20. Never send private vault contents to AI providers.
21. Document all environment variables.
22. Document deployment procedures.
23. Explain where new files belong.
24. Keep dependencies minimal.
25. Prefer affordable services and free tiers initially.
26. Avoid unnecessary paid infrastructure.
27. Run build and type checks after meaningful changes.
28. Maintain a development progress document.
29. Update documentation whenever architecture changes.
30. Ask the owner before destructive changes to existing data or production infrastructure.

### Required development workflow

For every phase:

1. Inspect existing code.
2. Identify required changes.
3. Prepare an implementation plan.
4. Implement the feature.
5. Run relevant tests.
6. Fix detected errors.
7. Verify existing features still work.
8. Update documentation.
9. Mark the phase complete only after verification.

Never claim that a feature is complete simply because its UI has been generated.

---

# 26. FINAL PROJECT VISION

PARAVOX should become a fully functional personal futuristic cloud computer.

The owner should be able to open one website and securely access:

- Personal pictures.
- Photo albums.
- Videos.
- Documents in different file formats.
- HTML files.
- Shell script files.
- Source code files.
- Personal notes.
- Website usernames and passwords.
- Previous versions of important information.
- Custom folders and nested folders.
- Personalized folder cover images.
- Storage monitoring.
- AI-powered system intelligence.
- Daily email reports.
- System health information.
- Backup and recovery facilities.

### Universal Folder Experience

Every relevant section should feel like part of one unified personal computer.

The owner should be able to create folders, organize different types of files, move content between folders, and assign custom images to folders for easy visual identification.

The physical storage provider should remain invisible during normal folder navigation.

Whether an item is stored in Vercel Blob, Google Drive, or Supabase, the owner should have a consistent experience.

### Security Vision

The entire application must be protected by two independently configurable environment-variable-controlled passwords.

Changing either password through the corresponding environment variable must automatically replace the old password after restarting or redeploying the application.

### Intelligence Vision

The application should monitor its available resources, detect failures, analyze system health using Gemini or Grok, and send personalized reports to the owner's configured email address.

### Ultimate Goal

Build a secure, affordable, expandable, and reliable personal cloud computer accessible from anywhere through a single website URL.

PARAVOX should combine the convenience of a desktop file manager, the flexibility of cloud storage, the security of a private vault, and the intelligence of an AI-powered monitoring system.

**One website. One private environment. All personal digital assets organized, protected, and accessible from anywhere.**