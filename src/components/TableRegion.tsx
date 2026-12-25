import React, {useEffect, useRef} from 'react';

/**
 * A guide's table in a box of its own, so a wide one moves sideways without the page. While it can move, the box is a
 * region named by the heading above it and takes keyboard focus; a table that fits adds no stop for the Tab key.
 */
export function TableRegion(props: React.ComponentProps<'table'>): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const region = box.current;
    if (!region) return undefined;
    const update = (): void => {
      const name = region.scrollWidth > region.clientWidth ? headingBefore(region) : '';
      if (!name) {
        for (const attribute of ['role', 'aria-label', 'tabindex']) region.removeAttribute(attribute);
        return;
      }
      region.setAttribute('role', 'region');
      region.setAttribute('aria-label', name);
      region.tabIndex = 0;
    };
    // The table is watched too: a late font or a larger text size widens it while the box stays as it was.
    const observer = new ResizeObserver(update);
    observer.observe(region);
    if (region.firstElementChild) observer.observe(region.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return <div ref={box} className="table-region"><table {...props}/></div>;
}

/** The words of the nearest heading above a block of a guide, without the heading's own permalink. */
function headingBefore(block: Element): string {
  for (let node = block.previousElementSibling; node; node = node.previousElementSibling) {
    const heading = node.matches('h1,h2,h3,h4') ? node : node.querySelector('h1');
    if (heading) return [...heading.childNodes].filter(part => !(part instanceof HTMLAnchorElement)).map(part => part.textContent).join('').trim();
  }
  return '';
}
