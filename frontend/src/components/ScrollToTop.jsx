import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Reset the window scroll on every route change so each page opens at the top.
// Links that target an in-page anchor (/#section) are left alone so they can scroll there.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}
