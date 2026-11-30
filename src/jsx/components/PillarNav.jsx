import scrollToSelector from '../helpers/ScrollTo.js';
import useTargetExists from '../helpers/UseTargetExists.js';
import './PillarNav.css';

const NavLink = ({ label, target_selector, up }) => {
  const exists = useTargetExists(target_selector);

  return (
    exists && (
      <li>
        <button className="pillar_nav_link" onClick={() => scrollToSelector(target_selector)} type="button">
          {up && <span aria-hidden="true">↑ </span>}
          {label}
        </button>
      </li>
    )
  );
};

// Cross-links to the other pillar sections and back to the overview, shown at the end of each section.
const PillarNav = ({ pillar_id, pillars }) => {
  if (!pillars) {
    return null;
  }
  const others = pillars.items.filter(item => item.id !== pillar_id);

  return (
    <nav aria-label="Related sections" className="pillar_nav">
      <ul className="pillar_nav_list">
        {others.map(item => (
          <NavLink key={item.id} label={item.label} target_selector={item.target_selector} />
        ))}
        <NavLink label={pillars.overview.label} target_selector={pillars.overview.target_selector} up />
      </ul>
    </nav>
  );
};

export default PillarNav;
