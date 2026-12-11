// Sätteri hast plugin: every `## ` heading becomes a line that slides up when it scrolls into view
// (base.css "motion", src/lib/motion.ts). <h2>Text</h2> -> <h2 data-rs><span class="ln"><span>Text</span></span></h2>.
// The id and the text are untouched, so anchors and the case-study contents list keep working.
export const headingPlugin = {
  name: 'heading-reveal',
  element: {
    filter: ['h2'],
    visit(node, ctx) {
      const kids = node.children ?? [];
      const first = kids.find((c) => c.type === 'element');
      if (first?.properties?.className?.includes?.('ln')) return; // already wrapped
      ctx.replaceNode(node, {
        ...node,
        properties: { ...node.properties, dataRs: '' },
        children: [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['ln'] },
            children: [{ type: 'element', tagName: 'span', properties: {}, children: kids }],
          },
        ],
      });
    },
  },
};
