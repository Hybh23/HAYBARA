/** يوحّد المسارات باش "/services" و"/services/" يتعاملوا كيف بعض */
export function isUnder(pathname: string, href: string) {
  const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
  const h = norm(href);
  const p = norm(pathname);
  return p === h || (h !== "/" && p.startsWith(h + "/"));
}
