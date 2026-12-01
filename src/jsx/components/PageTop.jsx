import BackToTop from '@unctad-infovis/general-tools/components/BackToTop.jsx';

import './PageTop.css';

// general-tools' BackToTop looks its target up inside window.appRef. Here every section is a separate
// embed, so the whole document is the lookup scope and the target is the hero on the page.
const PageTop = () => {
  window.appRef = { current: document };
  return <BackToTop selector="#hero" />;
};

export default PageTop;
