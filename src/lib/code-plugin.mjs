// Sätteri hast plugin: wrap every code block in a panel with a header bar (filename + language).
// Filename comes from the fence meta: ```python title="order_state.py"
// Works whether it runs before highlighting (<pre><code class="language-x">) or after (<pre data-language>).
const LANG_NAMES = { cpp: 'c++', 'c++': 'c++', js: 'javascript', ts: 'typescript', py: 'python', sh: 'shell', bash: 'shell' };

function langOf(pre) {
  const dl = pre.properties?.dataLanguage ?? pre.properties?.['data-language'];
  if (typeof dl === 'string') return dl;
  const code = (pre.children ?? []).find((c) => c.type === 'element' && c.tagName === 'code');
  const cls = code?.properties?.className;
  const list = Array.isArray(cls) ? cls : typeof cls === 'string' ? cls.split(' ') : [];
  const hit = list.find((c) => String(c).startsWith('language-'));
  return hit ? String(hit).slice(9) : '';
}

function titleOf(pre) {
  const code = (pre.children ?? []).find((c) => c.type === 'element' && c.tagName === 'code');
  const meta = pre.data?.meta ?? code?.data?.meta ?? pre.properties?.dataMeta ?? code?.properties?.dataMeta ?? '';
  const m = String(meta).match(/title="([^"]+)"/);
  return m ? m[1] : '';
}

export const codePlugin = {
  name: 'code-panel',
  element: {
    filter: ['pre'],
    visit(node, ctx) {
      const parent = ctx.parent(node);
      if (parent?.type === 'element' && parent.properties?.className?.includes?.('code')) return;
      const lang = langOf(node);
      if (lang === 'mermaid' || lang === 'math') return;
      const title = titleOf(node);
      const label = LANG_NAMES[lang] ?? lang;
      const bar = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['code-bar', 'm'] },
        children: [
          { type: 'element', tagName: 'span', properties: { className: ['code-file'] }, children: [{ type: 'text', value: title }] },
          { type: 'element', tagName: 'span', properties: { className: ['code-lang'] }, children: [{ type: 'text', value: label }] },
        ],
      };
      ctx.replaceNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['code'] },
        children: [bar, node],
      });
    },
  },
};
