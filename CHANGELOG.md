# Changelog

All notable changes to this project will be documented in this file.

## Sync Engine v3.6.2 - 2026-12-24

### Core

- Fixed sync overview action buttons being partially covered by native UI on phones.
- Developer: Created new `@hesprs/sync-engine-sdk/runtime` SDK entrypoint exporting more internal classes and utilities. Contents are bridged in runtime instead of bundled statically.

### WebDAV Module

- File metadata updates after directory creation and chunked uploads now run in the background, so a failed `PROPPATCH` no longer fails the operation.

### I18n Korean Module

- Initial release of the Korean UI language pack.

### All Modules

- Added Korean translations to official modules.

### Contributors

@bmcyver, @hesprs

## Sync Engine v3.6.1 - 2026-12-22

### Core

- Restored the workaround for Obsidian unable to handle ranged file request on iOS and iPadOS, which fixes the large file upload failure on Apple devices.
- Lowered the minimum required Obsidian version to 1.14.0.

## Sync Engine v3.6.0 - 2026-12-21

### Core

- Replaced the sync progress & task confirmation modal with the new Sync overview in the right sidebar. It shows each run's trigger, duration, outcome, progress, and per-task results, and opens automatically for manual syncs.
- Added state badges to the status bar and ribbon sync icons. The ribbon icon starts a sync when idle and opens the Sync overview while syncing; clicking the status bar icon or the mobile header action opens the Sync overview.
- Replaced the mobile sync status notice with the mobile header action and removed the "Notice sync status on mobile" setting.
- Optimized large file streaming upload performance on iOS and iPadOS.
- Optimized the module management page rendering performance.
- Raised the minimum required Obsidian version to 1.15.0.

### Google Drive Module

- Fixed listing a subfolder clearing the entire folder ID cache.
- The account connection setting now keeps the title "Connect account" before and after authorization.

### Dropbox Module

- Optimized uploads and moves to skip explicit parent folder creation, since Dropbox creates missing parent folders automatically.
- Fixed browser authorization failing to return to Obsidian on Linux when opening a Chromium-based browser that was not already running.
- The account connection setting now keeps the title "Connect account" before and after authorization.

### CLI Commands Module

- Updated `sync-engine` command to report per-task results and the sync outcome; `dry-run` now returns the planned tasks without running the execution phase.

### Contributors

@alan16742, @hesprs

## Sync Engine v3.5.1 - 2026-12-05

### Core

- Fixed plugin startup failing on old devices.
- Fixed the module management page content vanishing before the page close animation finishes.
- Fixed some glitches of the settings UI on mobile devices.
- Settings validation now falls back to defaults for negative numeric values.

### CLI Commands Module

- Initial release. Extends the Obsidian CLI: keychain management, module and module source management, starting sync runs (including `dry-run`), and printing logs. Requires a running Obsidian Electron instance.

### Encryption Module

- Fixed the misaligned setting layout on mobile devices.

### Contributors

@calmpunct, @hesprs

## Sync Engine v3.5.0 - 2026-12-02

### Core

- Enhanced module download security by adding ECDSA signature verification for module catalogs. Third-party sources must now provide a public key with the source URL and serve a matching catalog signature.
- Optimized startup speed by deferring module loading after plugin initialization instead of holding up startup.
- Optimized sync record database performance.
- Greatly reduced the probability of sync / module breakages due to frequent core update.
- Changes to `data.json` made outside Obsidian are now applied live without restarting the plugin.
- Added settings validation. Values loaded from `data.json` that fail validation now fall back to their defaults instead of silently corrupting syncs.
- Modules found in the modules folder that are not listed in any source are now registered automatically from their embedded metadata instead of showing the untrusted module dialog.
- Fixed permanent deletion of folders failing because it used the file removal API on folders.
- Fixed the retry middleware sleeping `Retry-After` seconds as milliseconds, which made retries fire too early when the server asked to wait.
- Fixed file tree conflict resolution icons being cropped.

### Smart Merge Module

- Fixed missing base text for files only downloaded to local and never uploaded.

### WebDAV Module

- Removed the unused `displayname` request from PROPFIND.

### All Modules

- Added setting schema validation for corresponding settings.

### Contributors

@alan16742, @hesprs

## Sync Engine v3.4.3 - 2026-11-21

### Core

- Fixed the bug that when the max file size limit is enabled, oversized files are treated as deleted. They are now left out of sync entirely.
- Fixed CSS classes colliding with Excalidraw by isolating all internal classes.
- Improved module management to pick the highest module version across sources and prefer the source that is currently installed.
- Improved the asymmetric storage confirmation dialog to also display standalone warnings that do not require migration.
- Greatly optimized binary request body encoding to reduce peak memory usage when uploading large files on mobile.
- Added sync strategy guide in the settings UI.

### Smart Merge Module

- Fixed the conflict resolver blindly merging non-mergeable files.
- Added `.txt` files to the mergeable file types.

### Encryption Module

- Improved the warnings shown when toggling encryption to explain the consequences, including backend-specific advice.

### Dropbox Module

- Fixed header JSON escaping for file names containing emoji or other characters outside the Unicode BMP.

### Contributors

@Trident6355, @hesprs

## Sync Engine v3.4.2 - 2026-11-13

### Core

- Supported editing module version in the module editor.
- Fixed the bug that causes module update button to never show when auto-update is disabled.
- Added module management menu item to manually refresh sources.
- Added a loading indicator when module sources are being loaded.
- Ensured network response headers are always normalized to lowercase.

### WebDAV Module

- Implemented support for digest authorization and automatic digest authorization detection.

### Google Drive Module

- Fixed the bug that when base directory is `/`, sync planning reports to delete all local files after upload.
- Missing account ID is now treated as not authenticated to prevent mysterious record mismatch and decryption error.

### Rclone S3 Timestamp Module

- Implement the module to transform `x-amz-meta-mtime` header to second precision to make Rclone parse and apply modification time to server files.

### Dropbox Module

- Missing account ID is now treated as not authenticated to prevent mysterious record mismatch and decryption error.

### Contributors

@alan16742, @hesprs

## Sync Engine v3.4.1 - 2026-11-08

### Core

- Cleared Obsidian automated review warnings, changes include updating dependencies and tightening warning-prone code.

## Sync Engine v3.4.0 - 2026-11-08

### Core

- Added the _Focus sync_ feature to initiate a sync when Obsidian regains focus or is switched back to foreground.
- Made the operation confirmation file tree UI display move sources for move operations.
- Made _Asymmetric storage_ off by default, doesn't affect existing users.
- Fixed error entries in exported logs no showing the timestamp.
- Fixed the sync hanging forever when the chosen conflict strategy is missing.
- Optimized memory consumption during chunked upload.
- Removed memory control options since it does not have real effect in current Obsidian environment.
- Made internal operation optimization capturing more precise and simplified its implementation.
- Improved syncing robustness when confronting server rate limits and network fluctuation.
- Improved internal namespace isolation to support double instancing.
- Improved internal sync operation construction flow.
- Improved internal file tree rendering process.

### Google Drive Module

- Made file creation and modification time displayed in the Google Drive UI when available.
- Fixed the wrong MIME type for Obsidian `.base` files.

### Encryption Module

- Improved metadata decryption to pass-through metadata values that doesn't appear encrypted.

### WebDAV Module

- Added new capability _Timestamp headers_ to send `X-OC-Mtime` and `X-OC-Ctime` to make file creation and modification time displayed correctly in the WebDAV's UI for supported servers like Nextcloud.

### S3 Module

- Optimized file movement handling to batch old object deletions generated from movements.

### Smart Merge Module

- Improved merging process to perform two-way merge when the file is previously untracked (base text missing) instead of falling back to latest survive.

### Dropbox Module

- Experimental Dropbox backend support, will be in testing phase until attracting 50+ users to apply for a Dropbox production review.
- Implemented PKCE-based authorization flow and operation batching for create directory, move, delete, and upload file operations.

### Contributors

@vanpana, @hesprs

## Sync Engine v3.3.4 - 2026-10-27

### Core

- Supported loading module from JavaScript code.
- Fixed deselecting a child move operation subsumed by a parent move during sync plan phase still moves the child. Now deselected children moves will be kept as-is.

## Sync Engine v3.3.3 - 2026-10-21

### Core

- Fixed syncing a re-included file whose parent folders have "Don't sync" sync strategy causing sync failures.
- Optimized sync strategy matching performance.

### Google Drive Module

- Enhanced token scope check and error message parsing.

## Sync Engine v3.3.2 - 2026-10-18

### Core

- Enforced new URL canonicalization discipline.
- Clicking a collapsed file path in the failed operations pop-up now expands the path.

### WebDAV Module

- Enforced new URL canonicalization discipline.
- Fixed moving a file onto an existing file causes a 412 error.

### S3 Module

- Enforced new URL canonicalization discipline.

### Encryption Module

- Due to the URL canonicalization, WebDAV and S3 endpoints containing some rare characters will change. Since the decryption password is bound to the URL, these users need a remote migration. This should only affect a small portion of users.
- Implemented URL compatibility mode and remote migration notice.

## Sync Engine v3.3.1 - 2026-10-11

### Core

- Fixed streamed downloading fetches file metadata redundantly for each chunk.
- Fixed "Clear records" loading forever when previous sync run created more than one IndexedDB stores.

### WebDAV Module

- Fixed file metadata not being retrieved by the correct name.

### S3 Module

- Optimized object metadata fetching by using the headers returned by object downloads instead of initiating a new request.
- Fixed several minor issues and improved compatibility with different S3 servers.

## Sync Engine v3.3.0 - 2026-10-07

### Core

- Allowed metadata of files and folders (e.g. creation and modification time) to be synchronized across devices. The effectiveness of preservation varies per-device and per-server.
- Added hint at the bottom of module management page when the plugin is outdated.

### WebDAV Module

- Implemented metadata preservation via `PROPPATCH` requests.
- Categorized server-dependent capability toggles into a dedicated sub-page with clearer description.
- Fixed Etag not being normalized when uploading through chunked upload.

### S3 Module

- Implemented metadata preservation via `x-awz-meta-*` headers.

### Google Drive Module

- Implemented metadata preservation via `appProperties`.

### Encryption Module

- Implemented metadata encryption.

### Smart Merge Module

- Implemented file metadata merging during conflict resolution.

## Sync Engine v3.2.0 - 2026-09-28

### Core

- Unified sync strategy, inclusion rules, and exclusion rules into an ordered list of sync strategies, providing granular control of syncing decisions.
- Supported brace expansion syntax in sync strategy Glob rules.
- Replaced remote migration wizard with a confirmation pop-up reminding manual migration, since the set of files to upload can no longer be reliably determined on a single device.
- Fixed local operation failure caused by moving a file onto an existing file.
- Improved internal error handling and logging.
- Fixed minor UI issues on mobile.

### S3 Module

- Fixed Backblaze multipart upload initiation failure caused by server CORS filtering.

### Google Drive Module

- Fixed sync creates multiple same-name files under the same folder when moving a file onto an existing path.

## Sync Engine v3.1.9 - 2026-09-21

### Core

- Fixed local operation optimization fails to apply due to double local filesystem instantiation.
- Made operation failures retry on abnormal status codes and iOS/macOS specific errors.
- Improved iOS/iPadOS local file streaming to support all file formats.
- Ensured proper cleanup of local file read or write streaming on failure or cancellation.

### Google Drive Module

- Improved small file upload speed by uploading those files in a single multipart request.
- Fixed ineffective error message extraction.
- Ensured proper cleanup of resumable upload sessions on failure or cancellation.

### S3 Module

- Fixed ineffective error handling due to request middleware parameter rewrite.
- Made connection check return server message instead of generic error codes.
- Ensured proper cleanup of multipart upload sessions on failure or cancellation.

### WebDAV Module

- Ensured proper cleanup of Nextcloud-style chunked upload sessions on failure or cancellation.

### Contributors

@kuznetsov-m, @hesprs

## Sync Engine v3.1.8 - 2026-09-19

- Improved iOS/iPadOS local file streaming by ranged requests on supported file formats, instead of relying on the already-broken single `fetch` streaming.
- Improved wording in unknown module warning to reduce confusion.

## Sync Engine v3.1.7 - 2026-09-14

- Fixed critical data loss caused by running the migration on devices with "Sync strategy" set to "Mirror remote".
- Refactor sync trigger registration and enable more extensions.
- Optimized migration performance.

## Sync Engine v3.1.6 - 2026-09-10

### Core

- Fixed the plugin loading failure due to the 3.1.5 update when the user have installed any of the legacy i18n modules.

### WebDAV Module

- Fixed ranged downloading header being ignored on Apache or Apache-like servers.

## Sync Engine v3.1.5 - 2026-09-09

### Core

- Fixed syncing nested files + folders failing intermittently due to race condition in optimization wrapper that makes optimization fail to apply on `write()` calls.
- Refurbished i18n translation resource implementation and made translations pluralization-aware.
- Improved file tree display on small screen devices and fixed over-padding of nested nodes whose parent paths are collapsed.

### Google Drive Module

- Fixed interoperability bug with encryption module that causes the base directory name also get encrypted.

## Sync Engine v3.1.4 - 2026-09-08

### Core

- Fixed the memory leak caused by loading a module from file via the UI that doesn't unload the existing module.
- Optimized memory control algorithm for more accurate memory reservation and larger throughput.
- Added an option to avoid syncing when the device is offline.
- Optimized download chunking to decide appropriate sizes according to device hardware.

### Google Drive Module

- Fixed Android cannot connect to Google due to background process restriction.

## Sync Engine v3.1.3 - 2026-09-01

### Core

- Supported loading custom modules from files in the module management page.
- Supported displaying modules' README pages in the module management page when present.

### S3 Module

- Fixed asymmetric storage occasionally drops uploaded directories undiscoverable.
- Refreshed input validation of the settings UI.

### Google Drive Module

- Refreshed input validation of the settings UI.

### WebDAV Module

- Refreshed input validation of the settings UI.

## Sync Engine v3.1.2 - 2026-08-24

### Core

- Fixed first sync failure caused by nested base directory.

### Google Drive Module

- Fixed recursive folder creation fails to apply.

## Sync Engine v3.1.1 - 2026-08-23

### Core

- Fixed sync failure caused by deleting a parent folder whose children are moved to other folders.
- Added clearer failure message for file names containing Windows forbidden characters.

### S3 Module

- Supported optional `session_token` in S3 authorization.
- Optimized sync speed by caching SigV4 signing key.

### Google Drive Module

- Experimental Google Drive backend. Internal testing while waiting Google App review.

### WebDAV Module

- Eliminated minor discrepancy on Etag handling between `PUT` and `PROPFIND` responses.

### Contributors

@Quzzar, @xx025, @hesprs

## Sync Engine v3.1.0 - 2026-08-21

### UI Modernization

- Modernized the settings interface with Obsidian v1.13 declarative setting API. Sync Engine settings are now searchable in the search bar by @hesprs.
- Use native sub-pages to replace previously modals for module management, module sources, inclusion and exclusion rules, and custom headers by @hesprs.
- Added inline settings validation with clearer feedback for invalid values, malformed rules, URLs, and header entries by @hesprs.
- Added **Match** and **Speed** labels to settings that should be consistent across devices or can affect synchronization performance by @hesprs.
- Improved module management with clearer enabled-module counts, compatibility notices, and an alternative GitHub-hosted module source for restricted networks by @hesprs.
- Improved sync confirmation and failure details with operation counts, selected-task counts, and clearer direction-aware task icons by @hesprs.
- Improved compatibility on older devices by refactoring Unicode regular-expression usage by @hesprs.
- Fixed secret custom headers not being resolved correctly from Obsidian's secret storage by @brycepollack.
- Fixed file deletion to respect Obsidian's local trash, system trash, and permanent deletion settings by @hesprs.
- Improved glob rules by normalizing valid patterns and rejecting malformed patterns during editing by @hesprs.
- Added an explicit default exclusion for Sync Engine's module directory to reduce accidental synchronization of executable modules by @hesprs.

## Sync Engine v3.0.6 - 2026-08-14

- Added **Mirror remote** and **Mirror local** sync strategies.

## Sync Engine v3.0.5 - 2026-08-12

- Fixed the bug that non-root hidden files and folders cannot be discovered in syncing by @pedrovillalobos.
- Improved module card display and adjusted panel size on mobile by @hesprs.
- Made log export directory configurable by @hesprs.

## Sync Engine v3.0.4 - 2026-08-10

- Fixed the bug that "Rename and keep both" conflict resolution strategy duplicates content locally instead of propagate over remote.
- Fixed the bugs that improper inclusion and exclusion rules can sync excluded empty folders.
- Added guard to stop asymmetric storage early when the remote doesn't seem to be in asymmetric shape.

## Sync Engine v3.0.3 - 2026-08-09

- Fixed the bug that selecting "Show installed only" in module management modal doesn't show installed but disabled modules.
- Fixed the bug that when a backend is unselected, setting encryption or asymmetric storage does nothing.
- Removed `Clear all records` button as it is confusing and dangerous.
- Fixed WebDAV check connection doesn't specify `Content-Type`.
- Added more colors to the confirmation file tree to distinguish local and remote operations more distinctively.
- Fixed the bug that causes mobile sync toast notice to stack and never clear.
- Fixed the S3 SigV4 mismatch when synced file names contain RFC 3986 added unreserved characters.
- Added Russian and Traditional Chinese translations for all modules.

## Sync Engine v3.0.2 - 2026-08-07

- Animate status bar icon when a sync is running.
- Fixed plugin review false positives caused by incomplete type info and wrong dist folder.

## Sync Engine v3.0.1 - 2026-08-07

- Fixed plugin review failure cause by outdated lock file.

## Sync Engine v3.0.0 - 2026-08-07

### Complete Rewrite from Ground Up

- Completely rewritten the plugin with new modular architecture and extend support to all kinds of backends.
- Renamed to **Sync Engine**.
- The plugin now transitions from a plugin to a platform: it allows module extension without modifying the plugin source, and provides comprehensive documentation and API on developing a module.
- Sync Engine also extends beyond WebDAV with the **S3-compatible backend support**, more backends like Google Drive and Dropbox will become as easy as writing a module.
- Plugin performance is greatly improved, enhancements include faster startup, and [Anchored Asymmetric Storage](https://sync.consensia.cc/deep-dive/asymmetric-storage) that accelerates every sync, [benchmarks show that Sync Engine is around 100x faster than Remotely Save in daily sync scenario](https://sync.consensia.cc/usage/benchmark#webdav-performance).
- Countless of stability improvements and bug fixes.

## Obsidian WebDAV Sync v2.5.13 - 2026-07-29

- Fixed the bug that causes encrypted fast sync to fail and create duplicated files.
- Fixed the bug that records are not cleared for files that are deleted at both local and remote side.
- Adjusted migration script to match new v3 module contract.

## Obsidian WebDAV Sync v2.5.12 - 2026-07-10

- Added support for custom headers by @brycepollack.
- Fixed the bug that causes independently and separately created same-name files on two devices fail to sync by @hesprs.
- Prepare for v3 update by @hesprs.

## Obsidian WebDAV Sync v2.5.11 - 2026-06-02

- Fixed the bug that causes smart merge to fail due to undefined iterator.

## Obsidian WebDAV Sync v2.5.10 - 2026-05-30

- Added traditional Chinese translation.
- Fixed the bug that causes the plugin fail to resolve absolute URL paths returned by servers.
- Made clicking the sync button during syncing open the progress modal instead of doing nothing.
- Optimized several points to improve code clarity and prevent infinite retries.

## Obsidian WebDAV Sync v2.5.9 - 2026-05-24

- Fixed task name display error in progress modal.
- Removed outdated migration script.
- Improved logger for specificity, simplicity and memory usage.
- Reduced redundant stat calls after mkdir operations.

## Obsidian WebDAV Sync v2.5.8 - 2026-05-22

- Remove invalid characters check since most services actually support them.
- Adjusted misconfigured default schedule interval from 600ms to 6000ms.

## Obsidian WebDAV Sync v2.5.7 - 2026-05-18

- Fixed traversal errors that encryption makes the plugin think almost remote files are deleted.

## Obsidian WebDAV Sync v2.5.6 - 2026-05-17

- Fixed WebDAV response parsing glitches on Mailbox service.
- Simplified and improved logger for specificity.
- Simplified several request-related logic.

## Obsidian WebDAV Sync v2.5.5 - 2026-05-13

- Fixed sync execution itself triggering real-time sync.
- Refurbished and simplified failed task display for better human readability.
- Adjusted some minor formatting issues in logger.

## Obsidian WebDAV Sync v2.5.4 - 2026-05-08

- Refactored auto-sync scheduling logic (startup sync, scheduled sync, real-time sync).
- Fixed various bugs related with sync scheduling.

## Obsidian WebDAV Sync v2.5.3 - 2026-05-07

- Fixed the bug that startup sync uses real-time sync delay.
- Fixed user config file size and time unit convert glitches.

## Obsidian WebDAV Sync v2.5.2 - 2026-05-04

- Fixed the bug that all uploads, downloads, and deletion are repeated for three times.

## Obsidian WebDAV Sync v2.5.1 - 2026-05-03

- Specify encryption reminder modal text to prevent confusion.
- Correct inconsistencies in reminder text.
- Format the text to make it more readable.

## Obsidian WebDAV Sync v2.5.0 - 2026-05-03

- Implemented client-side encryption. The encryption mechanism is faster, smaller, and more secure than similar solutions (like Remotely Save).
- Adjusted settings entry description for better understanding.
- Improved chunked downloading for better error
- Fixed cancel button doesn't appear during pre-connecting.
- Fixed deleting folders contain changed items causing 404 error.

## Obsidian WebDAV Sync v2.4.1 - 2026-04-25

- Adjusted manual sync progress UI address text overflow problem on mobile devices.
- Refactored and standardized internal data flow of tracking sync progress.
- Fixed the bug that, when the UI is previously hidden, confirm the sync using the progress UI will cause the sync to be aborted.
- Improved i18n and iconography, removed unused entries.

## Obsidian WebDAV Sync v2.4.0 - 2026-04-25

### Performance, Stability, and UI Improvements

- Replaced the sync task selection and confirmation modals with an interactive file-tree interface, allowing visually browse and select specific files or folders for synchronization.
- Enabled reliable resumption of large file downloads by implementing chunked storage, ensuring that interrupted transfers can continue from where they left off without restarting.
- Optimized memory usage during sync operations by introducing smart load balancing, which prevents performance spikes and keeps the application responsive even when handling gigabytes at once.
- Simplified the sync progress display and behavior, providing a clearer and more consistent view of ongoing synchronization tasks.
- Added an option to recursively traverse all remote directories (`Depth: infinity`) in one request to further improve performance.
- Streamlined sync settings by renaming "Fast Sync" to "Fast Realtime Sync" for clarity and removing the confusing "Sync Mode" option, reducing configuration complexity.
- Standardized the settings interface with improved input validation, reusable components, and human-readable file size and time conversions, making it easier to configure and understand sync preferences.

## Obsidian WebDAV Sync v2.3.2 - 2026-04-14

- Fixed the file deletion bug that causes the plugin unable to delete any files on Android.
- Made the plugin prune stale records during syncing.

## Obsidian WebDAV Sync v2.3.1 - 2026-04-13

- Fixed the i18n bug that causes all non-English default users all fallback to English when they are using their native locale in Obsidian.

## Obsidian WebDAV Sync v2.3.0 - 2026-04-13

**Note: breaking change present (moved WebDAV credential into secret store), but auto-migration available. The real intrusion is zero for most users.**

### Security / credentials

- Store WebDAV credentials in Obsidian’s credential storage instead of plaintext settings.
- Added a migration that moves existing plaintext tokens into the secret store.

### Sync engine / behavior

- Supported syncing the `.obsidian/` config folder (excluded by default).
- Updated realtime sync to honor inclusion / exclusion glob rules before real-time sync.
- Added fallback handling for non-mergeable files when smart merge is selected.
- Moved conflict-resolution strategy settings into the settings model and updated the sync decision flow accordingly.
- Simplified startup setup by replacing command and i18n service classes with direct setup functions.
- Switched vault traversal, stat reads, content reads, and trashing to adapter-based async APIs.
- Introduced a vault-aware trash file location now respects user's configured trash location instead of into Obsidian trash.

### Internationalization / settings cleanup

- Replaced i18next with a lightweight custom translation helper and typed translation keys to decrease bundle size and improve performance.
- Fixed language auto detection that always display English.
- Removed the manual language setting and the related i18n setup service. Now the i18n option is entirely integrated with Obsidian's language setting.

## Obsidian WebDAV Sync v2.2.0 - 2026-04-11

### Memory and performance optimizations

- Replaced the rxjs-based sync event bus with lightweight hooks/ref helpers, simplifying sync state propagation across the modal, ribbon, commands, unload flow, and related UI/services.
- Refactored sync task handling and logging to reduce noise, tighten typing, remove unnecessary async/await patterns, and simplify progress summary structures.
- Changed planning to create tasks directly from current file stats instead of snapshot-based planning, and moved file-content loading into push/pull/merge tasks for lazier, more targeted fetches.
- Removed the planning "deciding" substage and updated progress/i18n text accordingly.
- Introduced a `maxConcurrentSyncTasks` setting and updated task optimization to chunk work by the new concurrency limit.
- Raised the default `maxConcurrentWebDAVCalls` to 100 and migrated existing configs from 0.

### Sync correctness and compatibility

- Updated delete-confirmation reupload handling to rebuild uploads from the current vault state.
- Added compatibility fixes for obsidian-paste-image-rename by preserving ctime on local file creation during pull and separating file vs folder stats in task interfaces.
- Adjusted conflict resolution logic to handle file-only conflicts more accurately.
- Added remote mkdir handling when reuploading deleted directories.
- Removed unnecessary recursive remote directory creation in mkdir handling.
- Eliminated unnecessary async calls in the two-way decider to improve planning performance.

### Localization, docs, and maintenance

- Added Russian translations for the webdav explorer UI.

## Obsidian WebDAV Sync v2.1.0 - 2026-04-08

### Sync planning and execution

- Reworked two-way sync planning into explicit file/folder/file-folder collections, simplifying the decision flow and removing redundant per-path branching.
- Added cancelable traversal/planning by propagating throwIfCancelled through WebDAV traversal and decider loops.
- Changed task creation and optimization to run grouped mkdir/push/pull/remove/merge work concurrently.
- Renamed conflict handling from conflict-resolve to merge across planning, settings, UI, and migrations, and centralized merge snapshot handling.
- Simplified mkdir handling by removing recursive mkdir task chains and tightening path/subpath validation.
- Optimized delete/reupload syncing by replacing an O(n²) lookup with a Map, and improved task ordering by sorting directories via path segment depth.
- Consolidated traversal, path normalization, and stat conversion helpers into shared utilities, and removed the local-walk planning report.
- Simplify change detection and loose-mode handling

### Settings, localization, and UI

- Expanded i18n language handling with a shared language map, normalized auto-detection, and a fix for zh-Hans detection.
- Made language settings accept arbitrary values and populate the dropdown dynamically.
- Updated sync progress and observability UI to use i18n-driven run kinds, raw paths, and clearer percent/count display.
- Replaced the old sync run-type formatter with direct localization lookups and added/adjusted conflict-related translation keys.
- Replaced settings migration flow with a new processing pipeline and added the prune base text store migration.

### Logging and build output

- Enhanced logger output with plugin version and log-length information.
- Added a shared VERSION constant and wired version injection into the build config.

### Cleanup, performance, and internal API tightening

- Centralized ArrayBuffer-to-text conversion into a shared utility and removed duplicated serializers from task classes.
- Simplified task and engine internals by reducing noisy debug payloads, removing unused types/files, and cleaning imports.
- Corrected a misleading execution error message in AddRecordTask.
- Refined mergeability checks so base text is only computed when needed.

## Obsidian WebDAV Sync v2.0.0 - 2026-04-05

### Huge Internal Refactor

**Many breaking changes are present although auto migration is provided. Strongly recommended to backup before upgrade.**

- Complete rewrite and simplification of storage layer to separated IndexedDB-backed stores for base text and sync records. Drastically reduced storage read / write overhead.
- Added safer key parsing and bulk `getItems/removeItems` helpers in storage to reduce round-trips.
- Traversal refactor: class-based traversal replaced by functional traversal utilities. Greatly improved implementation simplicity.
- Centralized path utilities under `src/platform/path.ts` and simplified path handling across the plugin.
- Parallelized traversal, storage and decision with conceivable 10-20x performance boost.
- Standardized previous IOS-specific strict directory path normalization to all platforms.
- Reworked sync task implementations to the new `record/StatsMap` model.
- Removed useless `noop` and `skip` tasks.
- Refurbished and renamed merge/remove task utilities.
- Added WebDAV runtime-configurable rate-liming settings.
- Organized settings UI.
- Added Russian locale (`src/i18n/ru.ts`) and related wiring.
- Two migration systems (v1.3.0 - v2.0.0) added and executed on plugin load:
  - Settings migration: `src/settings/migration.ts`
  - Storage migration: `src/storage/migration/migrate.ts`
- Numerous bug / glitch fixes.

## Obsidian WebDAV Sync v1.3.0 - 2026-03-26

- Fixed iOS-specific Unicode normalization inconsistency that causes different file with the same name to be created in the WebDAV.
- Introduced 'Keep Local' and 'Keep Remote' conflict resolution strategies by @quantavil.
- Added option `Realtime sync delay` to adjust custom debounce time for realtime sync and changed the default value to 5s.
- Reorganized settings categories.
- Changing the starting syncing phase in status bar from `Loading records` to `Pre-connecting` for accuracy.

## Obsidian WebDAV Sync v1.2.4 - 2026-03-23

- Fixed iOS-specific JSON parsing error originated from different trailing slash handling.
- Fixed deleted files / folders come back due to asymmetric record update.
- Fixed repeating fetch / upload files due to record inconsistency.
- Fixed file not found error due to the race that a file's parent directory is deleted before the file is deleted uring remote deletion propagation.
- Reordered the plugin settings interface.
- Added new option "Clear records" to clear all local / records saved in local indexed database.

## Obsidian WebDAV Sync v1.2.3 - 2026-03-22

- Ignore syncing application time realtime syncing invocation to avoid duplicated syncing caused by syncing itself.
- Fixed repeated vault re-upload due to file path and modification time mismatch.

## Obsidian WebDAV Sync v1.2.2 - 2026-03-22

- Fixed sync progress not showing explicit progress in `Building plan` phase.
- Simplified progress reporting pipeline and reduced unnecessary traversals and updates.

## Obsidian WebDAV Sync v1.2.1 - 2026-03-21

- Fixed 404 error during planning phase when a pull is requested.

## Obsidian WebDAV Sync v1.2.0 - 2026-03-21

- Refactored the syncing process to finish local and remote file capturing at planning time, creating a snapshotted plan that will be used to sync. This avoids the edge case that the file changes between planning and execution.
- Make records be updated immediately after finishing a sync task, which avoids redundant WebDAV requests and similar race condition above.
- Display detailed planing phases in the status bar.
- Fix debug log not being written in exported support log in development mode.
- Added new option "Show sync status in mobile notification" to improve observability on mobile devices.

## Obsidian WebDAV Sync v1.1.2 - 2026-03-19

- Fixed observability chaos that causes the status bar always show "planning" when offline.
- Refactored sync termination logic.

## Obsidian WebDAV Sync v1.1.1 - 2026-03-18

- Fixed #9 that XML decoding race condition could cause file name mismatch and false removal.
- Refactored observability pattern to deliver human-readable markdown support log.
- Enhanced user feedback via more detailed status bar indicators and event notifications.

## Obsidian WebDAV Sync v1.1.0 - 2026-03-17

- Refactored the syncing process to only traverse remote directory once per normal sync.
- Unified traversal cache with local last-sync record to become a single remote record.
- Simplified and modernized remote record local database storage.
- Introduced new fast syncing mode that avoids remote directory traversal entirely for high-frequency realtime syncing.

## Obsidian WebDAV Sync v1.0.0 - 2026-03-16

- Re-engineered the plugin to be a general-purpose WebDAV syncing plugin.
- Allow custom WebDAV endpoints.
- Removed Nutstore-specific features and APIs.
- Reduced size by 50% via eliminating unnecessary dependencies while preserving mobile compatibility.
- Internal: simplified the plugin structure and modernized the build & lint & format toolchain.
- Internal: simplified syncing planning process and reuse traversal cache in stable syncing to improve performance.
