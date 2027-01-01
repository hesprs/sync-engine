// oxlint-disable import/no-nodejs-modules
import man from '../manifest.json';
import pkg from '../packages/plugin/package.json';
import versions from '../versions.json';
import { resolve } from 'node:path';

const { version, minAppVersion } = man;
const p = (path: string) => resolve(import.meta.dirname, path);

(versions as Record<string, string>)[version] = minAppVersion;
pkg.version = version;

await Promise.all([
	Bun.write(p('versions.json'), JSON.stringify(versions, undefined, '\t')),
	Bun.write(p('packages/plugin/package.json'), JSON.stringify(pkg, undefined, '\t')),
]);

Bun.spawnSync({ cmd: ['bun', 'fmt', 'versions.json', 'packages/plugin/package.json'] });
