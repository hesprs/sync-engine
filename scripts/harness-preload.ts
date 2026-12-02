// oxlint-disable import/no-nodejs-modules no-console
// Makes @hesprs/harness resolvable at runtime without declaring it in package.json.
// Symlinks node_modules/@hesprs/harness to the harness package source directory.
// The default path is ~/Documents/Harness/packages/package, overridable via HARNESS_DIR.
// This gives access to both the built dist/ and the hoisted dependencies.
// Other users who clone the repo won't have the harness directory, so this is a fast no-op.
import { mkdir, rm, symlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const destDir = join(root, 'node_modules', '@hesprs', 'harness');

const harnessDir = process.env.HARNESS_DIR ?? join(homedir(), 'Documents', 'Harness');
const harnessPkg = join(harnessDir, 'packages', 'package');

if (await Bun.file(join(harnessPkg, 'dist', 'index.js')).exists()) {
	await rm(destDir, { force: true, recursive: true });
	await mkdir(join(root, 'node_modules', '@hesprs'), { recursive: true });
	await symlink(harnessPkg, destDir, 'dir');
}
