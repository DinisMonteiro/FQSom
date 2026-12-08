import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { defineConfig } from 'vite';
import { App } from './src/App';

export default defineConfig({
  plugins: [{
    name: 'som-initial-content',
    apply: 'build',
    transformIndexHtml(html) {
      // Serve the same lesson immediately, including when a browser blocks the module.
      return html.replace('<!-- initial-content -->', () => renderToString(createElement(App)));
    },
  }],
});
