import React, {useEffect, useRef, type ComponentProps} from 'react';
import Layout from '@theme-original/Navbar/MobileSidebar/Layout';
import type LayoutType from '@theme/Navbar/MobileSidebar/Layout';
import {useNavbarMobileSidebar} from '@docusaurus/theme-common/internal';
import {holdPage} from '@site/src/client/holdPage';

/** The phone menu: focus moves into it, stays there while it covers the page, and goes back to its button on close. */
export default function MobileSidebarLayout(props: ComponentProps<typeof LayoutType>): React.JSX.Element {
  const {shown, toggle} = useNavbarMobileSidebar();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const drawer = box.current?.querySelector('.navbar-sidebar');
    if (!shown || !drawer) return undefined;
    const release = holdPage(drawer, '.navbar-sidebar__backdrop');
    const opened = performance.now();
    // The drawer turns visible as its slide starts, and nothing hidden can take focus.
    const enter = (): void => {
      drawer.querySelector<HTMLElement>('.navbar-sidebar__close')?.focus();
      if (!drawer.contains(document.activeElement) && performance.now() - opened < 1000) frame = requestAnimationFrame(enter);
    };
    let frame = requestAnimationFrame(enter);
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') toggle();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      release();
      if (document.activeElement === document.body || drawer.contains(document.activeElement)) {
        document.querySelector<HTMLElement>('.navbar__toggle')?.focus();
      }
    };
  }, [shown, toggle]);

  return <div ref={box} className="phone-menu"><Layout {...props}/></div>;
}
