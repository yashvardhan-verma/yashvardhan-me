// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { figurePlugin } from './src/lib/figure-plugin.mjs';
import { codePlugin } from './src/lib/code-plugin.mjs';
import { headingPlugin } from './src/lib/heading-plugin.mjs';

export default defineConfig({
  site: 'https://yashvardhan.me',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: satteri({ hastPlugins: [figurePlugin, codePlugin, headingPlugin] }),
    shikiConfig: {
      // Both themes are emitted as CSS variables; styles/prose.css picks one per theme class.
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
    },
  },
});
