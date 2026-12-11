// Sätteri hast plugin: a paragraph holding only an image becomes a Figure.
//   ![alt](./photo.jpg "Caption")  ->  <figure class="figure"><img …><figcaption>Caption</figcaption></figure>
// Matches the markup of src/components/Figure.astro so both render identically.
export const figurePlugin = {
  name: 'figure',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const kids = (node.children ?? []).filter(
        (c) => !(c.type === 'text' && c.value.trim() === ''),
      );
      if (kids.length !== 1 || kids[0].type !== 'element' || kids[0].tagName !== 'img') return;
      const img = kids[0];
      const caption = typeof img.properties?.title === 'string' ? img.properties.title : '';
      const children = [img];
      if (caption) {
        children.push({
          type: 'element',
          tagName: 'figcaption',
          properties: {},
          children: [{ type: 'text', value: caption }],
        });
      }
      ctx.replaceNode(node, {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['figure', 'figure--text'], dataR: '' },
        children,
      });
    },
  },
};
