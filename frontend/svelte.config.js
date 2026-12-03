import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { runespectPreprocess } from '@runespect/vite-plugin';

const config = {
	preprocess: [vitePreprocess(), runespectPreprocess()],
	kit: { adapter: adapter() },
	extensions: ['.svelte']
};

export default config;
