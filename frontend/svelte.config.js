import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { runespectPreprocess } from '@runespect/vite-plugin';

const config = {
	preprocess: [vitePreprocess(), runespectPreprocess()],
	kit: { adapter: adapter() },
	vitePlugin: {
		inspector: {
			toggleKeyCombo: 'alt-x',
			showToggleButton: 'active',
			toggleButtonPos: 'bottom-right'
		}
	},
	extensions: ['.svelte']
};

export default config;
