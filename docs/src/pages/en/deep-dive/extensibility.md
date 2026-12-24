# Extensibility Contract

Sync Engine loads modules by importing JavaScript files at runtime. A module is executable code, loading a module is **dynamic code execution**. The plugin implements a series of measures to minimize the attack surface.

## Trust Model

The module system trusts:

- the local operating system, Obsidian runtime, memory, and secret storage
- Sync Engine plugin itself and its signing key
- modules explicitly downloaded by the user and their subsequent updates
- sources explicitly added by the user

The loader guards against:

- module files without existing record to prove user approval are not loaded automatically
- module files must match their recorded SHA-256 value before they are imported, unless explicitly disabled by the user
- fetched catalogs must match the source's ECDSA signature before any entry is accepted
- compromised custom sources cannot disturb existing modules

## Module Sources

A module source is a catalog URL paired with the public key that verifies the catalog's signature. Sources are stored per vault in an IndexedDB metadata entry named `module-sources-<hash of vault name>`. The default source is `https://sync.consensia.cc/modules.json`, this is the official source hosted on GitHub pages, fully transparent. Both it and the alternative source below are signed by the following official public key, pinned in the plugin:

```text
BCnbhtMynteYyeLQDE1jSP7sO6tS/nZ7DQjZZMZ0nTVSrDqZ10BQcw/9FH+1HjC8wue3ff6i2GNnvegxjLVa/Aw=
```

Sync Engine officially hosts an alternative source `https://raw.githubusercontent.com/hesprs/sync-engine/refs/heads/gh-pages/modules-alternative.json`. This source is identical to the main source except that every `sync.consensia.cc` link is replaced with `raw.githubusercontent.com/hesprs/sync-engine/refs/heads/gh-pages`. Use this source when your firewall flags `sync.consensia.cc` as unsafe.

::: warning

Please avoid using two sources simultaneously, if you have decided to use the alternative source, delete the `sync.consensia.cc` source in the sources list.

:::

[Users add and remove sources in the setting page](../usage/settings#module-sources). A source entry has a `http:` or `https:` URL and a public key.

Plugin fetches every configured source through its request abstraction. A source must be a JSON object with a `modules` array and a `signature` string, where `signature` is the base64 ECDSA P-256 / SHA-256 signature over the catalog. A source whose signature fails verification is rejected entirely. Each accepted entry must contain string values for:

```TypeScript
type ModuleMeta = {
	id: string;
	name: string;
	version: string;
	description: string;
	main: string; // Download link
	icon?: string;
	minPluginVersion?: string;
	readme?: string;
	integrity: string;
};
```

Optional `icon`, `minPluginVersion`, and `readme` values are also supported. Entries requiring a newer plugin version remain identifiable in the catalog and mark the plugin as outdated; update the plugin before installing those modules. IDs containing common filename separators or metacharacters are skipped, and the integrity string must contain 64 hexadecimal characters.

Source contents are cached for automatic update checks during the current plugin lifetime. Duplicate IDs are filtered within each source.

The source entry supplies both the module download URL (`main`) and the expected integrity value.

## Local Module Storage

Module artifacts are stored in `<vault config directory>/plugins/sync-engine/modules/<id>.js`. The module directory is inside Obsidian's plugin configuration directory. New installations explicitly exclude this module directory, as well as the broader vault config directory, from synchronization.

Installed module metadata is stored in an IndexedDB store whose name is derived from the vault name: `modules-<hash of vault name>`, so normal attacking method (e.g. compromised syncing backend) cannot arbitrarily modify module meta.

The stored metadata extends source metadata with:

```ts
type AugmentedModuleMeta = ModuleMeta & { enabled: boolean; source: string; icon: string };
```

The `enabled` value used by module loading is stored in this local module record.

## Startup Loading

Startup loading performs the following steps:

1. Create the module directory if it does not exist.
2. List files and folders below the module directory.
3. Remove folders and files that do not end in `.js`.
4. Parse each JavaScript filename into a module ID.
5. Match each file with metadata from the local IndexedDB store.
6. Install a file with no stored metadata automatically.
7. Load a module only when its stored metadata has `enabled: true`.

A file with no stored metadata is installed automatically. Metadata is derived from the file's magic bytes with fallback defaults, the integrity value is calculated from the file, and the module is disabled by default. It is not loaded until the user enables it, and it can be edited or deleted later through the [Module Management UI](./module-management-page).

When loading an installed artifact, the loader reads it through the vault `DataAdapter`. During a download, it may instead verify the fetched response text directly. When integrity check is not disabled by the user, it calculates SHA-256 over the module text and compares the result with the stored value.

The module is converted to a JavaScript `Blob` and dynamically imported only after this check. A default export that is not a function (class constructor) is rejected.

Integrity verification has these properties:

- It detects modification of a module file after its integrity value was recorded.
- It detects a mismatch between downloaded module text and metadata when an enabled module is loaded immediately.
- It can be disabled for an unknown local module through the module editor. This requires explicit user configuration.

## Download and Update Lifecycle

### Explicit Download

The Module Management UI exposes a download action for a module that is not installed or has a newer advertised version. The action:

1. requests the `main` URL;
2. reads the response as text;
3. writes the text to `<id>.js`;
4. stores the supplied metadata in IndexedDB;
5. loads the module immediately when it was already running or is marked enabled.

New modules are disabled by default. The downloaded text is integrity-checked before import when immediate loading occurs. A newly downloaded disabled module is written and stored without being imported; integrity is checked when the module is later enabled.

### Install From File

The module management menu also offers **Install module from file**. The user picks a `.js` or `.mjs` file (other extensions are rejected with a notice). `installModuleFromCode()` derives the metadata from the file's magic bytes, a leading `/*! ... */` comment of `key: value` lines embedded at build time, writes the file to the module directory, stores the metadata, and loads the module when it is enabled. No source is involved in this path.

### Install From Code

The module management menu also offers **Install module from code**. The user pastes module code into a code input modal. `installModuleFromCode()` derives the metadata from the code's magic bytes, writes the code to the module directory, stores the metadata, and loads the module when it is enabled. No source is involved in this path.

### Automatic Update

When automatic update is enabled, the loader schedules one update check after a short delay.

An advertised update is selected only when:

- its ID matches an installed module;
- its source URL exactly equals the installed record's source URL;
- its version compares greater than the installed version.

The update then follows the normal download path. A module that is running or marked enabled is unloaded and loaded from the newly downloaded text. A new module is never enabled by automatic discovery.

Changing a module's source through the module editor changes the stored source metadata and is a user action. A different configured source cannot automatically update an existing module because of the exact source comparison.

## Enablement and Unloading

The module management UI exposes an enable/disable toggle. Enabling stores `enabled: true` in the local module metadata and loads the module. Disabling unloads the module and stores `enabled: false`.

When loading fails, an enabled module is marked disabled in the local module store and a notice is shown. Loading failures include integrity mismatches, invalid module exports, and import errors.

Unloading calls the module's optional `dispose()` method and removes the constructor from the loaded-module map. Registration cleanup is cooperative: modules are expected to invoke cleanup callbacks returned by registration APIs from `dispose()`.

## Runtime Privileges

Modules receive the merged Sync Engine Context. The Context includes the live Obsidian `app` object and module APIs. The plugin also exposes the complete imported Obsidian namespace through `syncEngineApiBridge` and the SDK runtime exports through `syncEngineRuntimeExports`; SDK builds rewrite module imports from `obsidian` and `@hesprs/sync-engine-sdk/runtime` to these bridges.

The registered module APIs include, among others:

- vault-wide local filesystem access
- remote filesystem creation and wrappers
- request creation and request middleware registration
- settings access
- capability registries for backends, resolvers, optimizers, listers, settings, and CSS
- SynthKernel module management helpers and the shared `allModules` set

These privileges are intentional for trusted modules. This is similar to how Obsidian gives full API access to user-downloaded and enabled plugins.
