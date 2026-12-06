import { mathjax } from '@mathjax/src/js/mathjax.js';
import { TeX } from '@mathjax/src/js/input/tex.js';
import { SVG } from '@mathjax/src/js/output/svg.js';
import { liteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from '@mathjax/src/js/handlers/html.js';
import '@mathjax/src/js/util/asyncLoad/esm.js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const document = mathjax.document('', {
  InputJax: new TeX({ packages: ['base'], formatError: (_, error) => { throw error; } }),
  OutputJax: new SVG({ fontCache: 'none' }),
});

export async function renderLatex(formula, color, { x = 0, y = 0, width, height }) {
  const result = await document.convertPromise(formula, { display: true });
  const svg = adaptor.firstChild(result);
  for (const [key, value] of Object.entries({ x, y, width, height })) {
    adaptor.setAttribute(svg, key, String(value));
  }
  adaptor.removeAttribute(svg, 'style');
  return adaptor.outerHTML(svg).replaceAll('currentColor', color);
}
