# What's Sync Engine

**Sync Engine** is a sync plugin for Obsidian that you extend with modules — you install only the pieces you need, and your notes stay in sync across your devices. The Sync Engine core is reliable and highly optimized with months of human iteration and battle-testing.

In practice, this means you pick a storage backend (your own WebDAV server, for example), optionally add advanced features like encryption, and press "Sync". You don't configure features you won't use, and you don't carry code for services you'll never connect to. The sync remains fast and reliable, regardless of the backend you are using.

**Real human maintainers are accountable for Sync Engine**. Although Sync Engine accepts AI-assisted module contributions, the Sync Engine core (the plugin) is strictly human-written and rejects any "vibe-coding". It consists of many ingenious engineering innovations that no AI can replicate.

## Similar Choices

There are several ways to sync an Obsidian vault:

- **[Obsidian Sync](https://obsidian.md/sync)** is the official, zero-setup option. If you want sync working in under a minute and don't mind a monthly fee, start there.
- **[Remotely Save](https://github.com/remotely-save/remotely-save)** supports many backends (S3, Dropbox, OneDrive, WebDAV). But is optionally paid, and development has been paused for years with stability issues.
- **[Self-hosted LiveSync](https://github.com/vrtmrz/obsidian-livesync)** and **[Fast Note Sync](https://github.com/haierkeys/obsidian-fast-note-sync)** offer real-time, server-based sync. They work well if you are comfortable setting up your own server.
- **[Relay](https://github.com/No-Instructions/Relay)** is a managed relay service. Convenient, but your notes pass through infrastructure you don't control.

Sync Engine is for you if you want to choose your own storage, want the plugin to stay small because unused features aren't bundled in, and want a highly optimized syncing that is no slower than a custom server.

## Features

Sync Engine core offers necessary features to ensure the extensibility and performance:

### Core Functions

- Startup / periodic / sync-on-focus / save-on-change syncing.
- Granular sync strategy configuration (bidirectional / mirror remote / mirror local / don't sync) using Glob rules.
- Conflict resolve strategies (keep both / latest survive / keep remote / keep local / skip).
- Rate / memory control options.
- Syncing file creation / modification time.
- Custom headers.
- You can extend most above features by writing modules.

### Extensible Architecture

- You can add backends, optimizers, sync triggers, i18n resources, decision strategies, conflict strategies, setting entries, custom file processing, and invoke all possible operations in custom modules.
- Documentation, AI agent skills, and SDK with debug and testing kit are provided.
- Plugin provides dedicated module discovery and management UI.
- Repo accepts any module contribution as long as it respects [contribution guide](./contributing).

### Radical Optimization

- Incremental syncing never uploads the full vault each time.
- [Anchored Asymmetric Storage](../deep-dive/asymmetric-storage) technology substantially accelerates syncing.
- Real-time sync uses cached remote states, allowing it to complete within milliseconds.
- [Benchmarking shows it is around **100x** faster than Remotely Save in daily syncing](./benchmark).
- Handles vaults with thousands of files smoothly.
- Highly optimized core sync timing never wastes one millisecond.
- Extensible optimizer slot ensures every request is optimized for your own service.
- Detailed performance comparison can be found in [performance benchmark](./benchmark).

### Available Modules

**Backends**:

- [WebDAV](../deep-dive/modules/webdav): standard WebDAV protocol implementation with battle-tested compatibility. Supports any backend providing compliant WebDAV API.
- [S3](../deep-dive/modules/s3): Amazon S3 and S3-compatible object storage with optimized batch deletions.
- [Google Drive](../deep-dive/modules/gdrive): Google Drive storage with optimized authorization flow.
- [Dropbox](../deep-dive/modules/dropbox): Dropbox storage with optimized authorization flow and batched remote operations.

**Features**:

- [Encryption](../deep-dive/modules/encryption): meticulously designed encryption with specially enhanced safety for cross-backend syncs.
- [Smart merge](../deep-dive/modules/smart-merge): conflict resolve strategy powered by recursive three-way merge.
- [CLI commands](../deep-dive/modules/cli-commands): registers Sync Engine commands on Obsidian CLI

**Translations**:

- Native English
- I18n 简体中文
- I18n 繁體中文
- I18n Русский
- I18n 한국어

## Usage

It is simple to start using Sync Engine:

1. Download and enable `Sync Engine` from Obsidian plugin store.
2. Open "Module management" page, install needed translations, backends and optional features.
3. Fill the necessary information about your cloud service in the settings interface.
4. Start your first sync from command palette or ribbon button.
5. Review the sync tasks that will be performed.
6. Click "Confirm", and your files will arrive at the configured backend at the speed of light.
7. Install Sync Engine on your other devices and configure them the same as the first device.
8. If it goes correctly, every sync run will discover local and remote changes automatically and sync files between.

::: tip

Sync Engine requires a minimum Obsidian version of v1.15.0. If you are on Android or iOS, the cutoff is Android System Webview 98 or iOS 15.4. It cannot function normally on devices below these thresholds.

:::

## Development

If you think Sync Engine's basic features cannot satisfy what you need and want to customize, here's why we recommend you to create a Sync Engine module instead of creating your own plugin:

1. Sync Engine is highly optimized and battle-tested, developing upon Sync Engine will save you enormous time on testing and debugging.
2. Sync Engine provides official SDK and clear documentations, its core already has mature syncing abstractions, you don't need to reinvent the wheel.
3. Sync Engine's module ecosystem has multiplication effect, you can implement your own features while using functions from other modules. Instead of writing all those features in a huge monolithic plugin.

About how to develop a module, refer to [development documentation](../development/develop-a-module). See [contributing standards](./contributing) if you want to contribute to the official repo.
