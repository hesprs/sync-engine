import UnoCSS from '@unocss/postcss';
import postcssMergeRules from 'postcss-merge-rules';
import { defineConfig } from 'tsdown';
import solid from 'unplugin-solid/rolldown';

const buildingPlugin = process.env.BUILD === 'plugin';

const sharedConfig = defineConfig({
	deps: { neverBundle: ['obsidian'], onlyBundle: false },
	minify: true,
	outExtensions: () => ({ dts: '.spec.d.ts', js: '.js' }),
});

const pluginConfig = defineConfig({
	...sharedConfig,
	clean: process.env.MODE !== 'dev',
	copy: [{ from: '../../manifest.json', to: '../../dist' }],
	css: {
		fileName: 'styles.css',
		minify: true,
		postcss: { plugins: [UnoCSS(), postcssMergeRules()] },
		transformer: 'postcss',
	},
	dts: false,
	entry: { main: 'src/index.ts' },
	format: 'cjs',
	inputOptions: {
		platform: 'browser',
		resolve: {
			aliasFields: [['browser']],
			conditionNames: ['browser'],
			mainFields: ['browser', 'module', 'main'],
		},
	},
	outDir: '../../dist',
	outputOptions: { codeSplitting: false },
	// Fixes SolidJS cannot attach eventListeners to elements existing on another window
	plugins: [solid({ solid: { delegateEvents: false } })],
	target: 'es2024',
});

const sdkEntry = {
	dev: 'src/sdk/dev.ts',
	index: 'src/sdk/index.ts',
	'tsdown-plugin': 'src/sdk/tsdown-plugin.ts',
};

// One invocation, two parallel builds: a declaration-only bundled pass (clean dist)
// and an unbundled JS pass. `dtsOnly` keeps the builds' file sets disjoint, so the
// parallel writes do not race on entry JS files.
const sdkConfig = defineConfig([
	{ ...sharedConfig, clean: true, dts: { dtsOnly: true, generator: 'tsrs' }, entry: sdkEntry },
	{ ...sharedConfig, clean: false, dts: false, entry: sdkEntry, unbundle: true },
]);

export default buildingPlugin ? pluginConfig : sdkConfig;
