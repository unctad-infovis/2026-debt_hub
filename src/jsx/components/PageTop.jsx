import { useEffect, useState } from 'react';

import './PageTop.css';

// One page-wide button, rendered by the hero entry. Every section is a separate embed, so a
// position: fixed button is the only way to span them all; it appears once the hero is scrolled past.
const PageTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    (document.getElementById(`app-root-${__PROJECT_NAME__}-hero`) ?? document.body).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <button aria-label="Back to top" className={`page_top${visible ? ' page_top--visible' : ''}`} onClick={handleClick} tabIndex={visible ? 0 : -1} type="button">
      <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" viewBox="0 0 24 24">
        <polyline points="18 15 12 9 6 15" />
      </svg>
    </button>
  );
};

export default PageTop;
