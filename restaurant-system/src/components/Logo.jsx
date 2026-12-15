import { Link } from "react-router-dom";

// Horizontal "Nonna's Table" logo lockup. Live text plus an inline SVG, so it
// stays sharp at any size.
//
// Props:
//   variant   "light" (default) = olive logo for light backgrounds
//             "dark"            = cream logo for dark backgrounds
//   size      optional CSS font-size for the whole logo, e.g. "52px" or "3rem".
//             Leave out to use the size set in CSS (.logo, default 52px).
//   asLink    true (default) wraps the logo in a link to "/". Pass false when
//             the logo is already inside a link or button.
//   className extra classes for the outer element
//
// <Logo />                      light background
// <Logo variant="dark" />       dark background
// <Logo size="44px" asLink={false} />
function Logo({ variant = "light", size, asLink = true, className = "" }) {
  const classes = `logo logo-${variant} ${className}`.trim();
  const style = size ? { fontSize: size } : undefined;

  const content = (
    <>
      <span className="logo-script">Nonna’s</span>
      <span className="logo-column">
        <span className="logo-table">TABLE</span>
        <span className="logo-rule" />
        <svg className="logo-sprig" viewBox="0 0 120 36" aria-hidden="true">
          <path
            d="M4,24 Q60,8 116,22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g fill="currentColor">
            <ellipse cx="30.4" cy="12.8" rx="9" ry="3.6" transform="rotate(-32 30.4 12.8)" />
            <ellipse cx="23.4" cy="24.8" rx="9" ry="3.6" transform="rotate(32 23.4 24.8)" />
            <ellipse cx="52.8" cy="10" rx="9" ry="3.6" transform="rotate(-32 52.8 10)" />
            <ellipse cx="45.8" cy="22" rx="9" ry="3.6" transform="rotate(32 45.8 22)" />
            <ellipse cx="75.2" cy="9.6" rx="9" ry="3.6" transform="rotate(-32 75.2 9.6)" />
            <ellipse cx="68.2" cy="21.6" rx="9" ry="3.6" transform="rotate(32 68.2 21.6)" />
            <ellipse cx="97.6" cy="11.6" rx="9" ry="3.6" transform="rotate(-32 97.6 11.6)" />
            <ellipse cx="90.6" cy="23.6" rx="9" ry="3.6" transform="rotate(32 90.6 23.6)" />
            <ellipse cx="112" cy="19" rx="9" ry="3.4" transform="rotate(-8 112 19)" />
          </g>
          <circle cx="51" cy="27" r="3.4" fill="var(--logo-accent)" />
          <circle cx="96" cy="28" r="3.4" fill="var(--logo-accent)" />
        </svg>
      </span>
    </>
  );

  if (!asLink) {
    return (
      <span className={classes} style={style}>
        {content}
      </span>
    );
  }

  return (
    <Link
      to="/"
      className={classes}
      style={style}
      aria-label="Nonna’s Table, home"
    >
      {content}
    </Link>
  );
}

export default Logo;
