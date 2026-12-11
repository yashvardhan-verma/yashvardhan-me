// Scroll reveals and count-ups (design/System.dc.html "one ease"). The inline script in Base.astro adds
// .m-on to <html> before paint when motion is allowed; CSS in base.css hides [data-r] and the .ln/.bar parts of
// [data-rs] until this script marks them .in. Each element animates once. Under prefers-reduced-motion nothing
// here runs and everything is visible from the start.

const root = document.documentElement;

/** Counts every number in the element's first text node up from 0 over 900ms, ending on the exact text. */
function countUp(el: Element) {
  const node = el.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const final = node.nodeValue ?? '';
  const nums = final.match(/\d+(\.\d+)?/g);
  if (!nums) return;
  const ease = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / 900);
    let i = 0;
    node.nodeValue = final.replace(/\d+(\.\d+)?/g, (m) => {
      const decimals = (m.split('.')[1] ?? '').length;
      return (parseFloat(nums[i++]) * ease(p)).toFixed(decimals);
    });
    if (p < 1) requestAnimationFrame(step);
    else node.nodeValue = final;
  };
  requestAnimationFrame(step);
}

if (root.classList.contains('m-on')) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        if (e.target.hasAttribute('data-count')) countUp(e.target);
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  document.querySelectorAll('[data-r],[data-rs],[data-count]').forEach((el) => io.observe(el));
}
