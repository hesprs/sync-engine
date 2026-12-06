import syncEngineModule from '@hesprs/sync-engine-sdk/tsdown-plugin';
import moduleCatalog from '@repo/shared/module-catalog';
import { defineConfig } from 'tsdown';

export default defineConfig({
	clean: process.env.MODE !== 'dev',
	dts: false,
	entry: {
		'cli-commands': 'src/cli-commands.ts',
		'rclone-s3-timestamp': 'src/rclone-s3-timestamp.ts',
	},
	minify: true,
	outExtensions: () => ({ js: '.js' }),
	platform: 'browser',
	plugins: [syncEngineModule(moduleCatalog)],
	target: ['es2022', 'chrome98'],
});
