import "../hero-phone.css";

function StatusIcons() {
  return (
    <svg className="iphone__status-icons" viewBox="0 0 66 12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="0.8" />
      <rect x="4.6" y="5.6" width="3" height="6.4" rx="0.8" />
      <rect x="9.2" y="3" width="3" height="9" rx="0.8" />
      <rect x="13.8" y="0.4" width="3" height="11.6" rx="0.8" />
      <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <path d="M22.6 4.2a8.6 8.6 0 0 1 11.8 0" />
        <path d="M25 7.1a5 5 0 0 1 7 0" />
      </g>
      <circle cx="28.5" cy="10.1" r="1.6" />
      <rect x="40.5" y="0.5" width="21.5" height="11" rx="3.4" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      <rect x="42.2" y="2.2" width="18.1" height="7.6" rx="2" />
      <path d="M63.4 4v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2z" fillOpacity="0.5" />
    </svg>
  );
}

/* The iPhone body with its status bar. Pass the app screen as children. */
export default function IphoneFrame({ label, className = "", children }) {
  return (
    <div className={`iphone ${className}`.trim()} role="img" aria-label={label}>
      <span className="iphone__button iphone__button--action" />
      <span className="iphone__button iphone__button--volume-up" />
      <span className="iphone__button iphone__button--volume-down" />
      <span className="iphone__button iphone__button--power" />

      <div className="iphone__frame">
        <div className="iphone__screen" aria-hidden="true">
          <div className="iphone__status">
            <span className="iphone__time">9:41</span>
            <span className="iphone__island">
              <i />
            </span>
            <StatusIcons />
          </div>
          {children}
          <span className="iphone__home-bar" />
        </div>
      </div>
    </div>
  );
}
