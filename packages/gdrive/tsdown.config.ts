import syncEngineModule from '@hesprs/sync-engine-sdk/tsdown-plugin';
import moduleCatalog from '@repo/shared/module-catalog';
import { obfuscate } from '@repo/shared/obfuscation';
import { defineConfig } from 'tsdown';

const clientId = process.env.GDRIVE_CLIENT_ID;
const clientSecret = process.env.GDRIVE_CLIENT_SECRET;

if (!clientId || !clientSecret)
	throw new Error('GDRIVE_CLIENT_ID and GDRIVE_CLIENT_SECRET must be set to compile GDrive.');

export default defineConfig({
	clean: process.env.MODE !== 'dev',
	css: { minify: true },
	define: {
		'process.env.CLIENT_ID': JSON.stringify(obfuscate(clientId)),
		'process.env.CLIENT_SECRET': JSON.stringify(obfuscate(clientSecret)),
	},
	dts: false,
	entry: { gdrive: 'src/index.ts' },
	minify: true,
	outExtensions: () => ({ js: '.js' }),
	outputOptions: { codeSplitting: false },
	platform: 'browser',
	plugins: [syncEngineModule(moduleCatalog)],
	target: ['es2022', 'chrome98'],
});
