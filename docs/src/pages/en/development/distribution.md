# Distribution

Modules are distributed as single JavaScript files hosted on a web server. This page covers the module source schema and publishing workflow. For the internal extensibility architecture (trust model, loading lifecycle, integrity verification), see [deep dive: extensibility](../deep-dive/extensibility).

## Module Source Schema

A signed JSON object:

```json
{
  "modules": [
    {
      "id": "webdav",
      "name": "WebDAV",
      "version": "0.0.2",
      "description": "WebDAV backend support.",
      "main": "https://sync.consensia.cc/modules/webdav.js",
      "integrity": "abc123..."
    }
  ],
  "signature": "base64-encoded signature"
}
```

`signature` is the base64 ECDSA P-256 / SHA-256 signature over the JSON serialization of the object with `signature` removed. The plugin rejects the whole source when the signature does not verify against the source's configured public key.

### `ModuleMeta`

```ts
type ModuleMeta = {
  id: string; // Required. Identifier used in filenames. Cannot contain < > : " / \ | ? *
  name: string; // Display name shown in Module Management UI
  version: string; // Semver-compatible; used for update comparison
  description: string; // One-line description
  main: string; // Absolute URL to the built .js file to download from
  icon?: string; // Optional. Defaults to 'puzzle'
  minPluginVersion?: string; // Optional. Module skipped if plugin version is lower
  readme?: string; // Optional. Link to the module's README page, shown in Module Management UI
  integrity: string; // Required. 64-character hex SHA-256 hash of the module file
};
```

::: warning

The plugin validates all six required fields (`name`, `version`, `description`, `main`, `integrity`, `id`) and rejects entries missing any of them. `integrity` must be a 64-character hex string obtained from the SHA256 hash of module source code string.

:::

The `id` field cannot contain `< > : " / \ | ? *`. There is no character restriction on `name`.

## Magic Bytes

Module metadata can reach users through two channels:

- **Source metadata**: when a module is downloaded from a source, the entry from the source JSON is authoritative. Magic bytes in the downloaded file are ignored.
- **Magic bytes**: when a user installs a module locally through **Install module from file** or **Install module from code**, there is no source JSON. Sync Engine parses the `/*! ... */` comment at the top of the code and uses it as the module metadata.

Build-time embedding of magic bytes with the [Tsdown plugin](./develop-a-module#magic-bytes) is therefore mainly useful for modules distributed as standalone files. If your module is distributed through a source, keep metadata in the source JSON and you can omit magic bytes entirely.

## Module Sources

The plugin reads module sources from a per-vault list stored in IndexedDB. Each source pairs a catalog URL with the ECDSA public key that verifies its signature. Users can add or remove sources in ["Module sources" setting](../usage/settings#module-sources). Any HTTP(S) URL serving a valid signed source works.

## Local Storage

Modules are stored at `<vault>/.obsidian/plugins/sync-engine/modules/<id>.js`.

Version and metadata are persisted in IndexedDB (`AugmentedModuleMeta`). For details, see [deep dive: extensibility](../deep-dive/extensibility#local-module-storage).

## Auto-Update

When `Auto update modules` is enabled, the plugin checks for updates 10 seconds after `pluginInitialized` (after all enabled modules have loaded), provided at least one module is installed:

1. Fetches all configured source URLs.
2. For each installed module, compares the remote version with the local version.
3. If the remote version is newer, queues a download.
4. Waits until the sync engine is not busy, then downloads and replaces the module file.

The update check is skipped while the device reports being offline, and it is skipped entirely on the first load after a plugin update. On that load, module updates are downloaded before modules load.

Only already-installed modules are auto-updated. New modules must be manually installed via the Module Management UI.

## Publishing a Module

For modules not part of the official monorepo:

1. Build your module into a single `.js` file with `integrity` (SHA-256 hash).
2. Generate an ECDSA P-256 key pair and publish the public key to your users.
3. Host a signed module source JSON file at a stable URL (e.g., `https://my-modules.example.com/modules.json`).
4. Host each module's `.js` file at the URL specified in its `main` field.
5. Any static hosting works: JsDelivr, GitHub Releases, Cloudflare Pages, etc.
6. Users add your source URL and public key in [Module sources](../usage/settings#module-sources).

It is highly recommended to contribute your module to the Sync Engine monorepo if you think your module can benefit more people, see [contributing](../usage/contributing#module-contribution).

### Signing a Module Source

Sign the catalog with the private key whose public key you published. The signed payload is the JSON serialization of `{ modules }`, which is what the plugin reconstructs before verification:

```ts
const { privateKey, publicKey } = await crypto.subtle.generateKey(
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign', 'verify'],
);

const source = { modules };
const signature = await crypto.subtle.sign(
  { hash: 'SHA-256', name: 'ECDSA' },
  privateKey,
  new TextEncoder().encode(JSON.stringify(source)),
);
const signed = { ...source, signature: new Uint8Array(signature).toBase64() };

await Bun.write('modules.json', JSON.stringify(signed, null, 2));
```

Share the exported `publicKey` with your users; they enter it next to your source URL when adding the source.

### Computing `integrity` with `sha256Text`

The `integrity` field in `ModuleMeta` is a 64-character hex SHA-256 hash of the module's source code string. Use the `sha256Text` utility exported from `@hesprs/sync-engine-sdk/dev` to compute it:

```ts
import { sha256Text } from '@hesprs/sync-engine-sdk/dev';

const source = await Bun.file('./dist/my-module.js').text();
const integrity = await sha256Text(source);
// → "a1b2c3d4..." (64 hex characters)
```

```ts
function sha256Text(text: string): Promise<string>;
```

It is a dev export (from `sdk/dev.ts`) because module integrity is computed at build time, not at runtime. This is the identical function that Sync Engine uses internally to verify integrity.
