declare global {
	interface Window {
		syncEngineApiBridge?: typeof import('obsidian');
		syncEngineRuntimeExports?: typeof import('@/sdk/runtime');
	}
	module '*.css';
}
export {};
