import { useEffect, useState } from "react";
import {
  FiActivity,
  FiAlertTriangle,
  FiArchive,
  FiBell,
  FiCreditCard,
  FiLock,
  FiMail,
  FiMoon,
  FiSettings,
  FiShield,
  FiSun,
  FiUser,
} from "react-icons/fi";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeProvider";
import { getUserDisplayName, getUserEmail, getUserRole } from "../../utils/authStorage";
import { getGeneralSettings, SETTINGS_CHANGED_EVENT } from "../../utils/generalSettingsStorage";
import { getUserProfile } from "../../utils/profileStorage";
import "../../styles/dashboard-home.css";
import "../../styles/settings.css";

const SETTINGS_NAV = [
  {
    to: "/settings",
    label: "General",
    description: "Theme, notifications and account",
    icon: FiSettings,
    end: true,
  },
  {
    to: "/settings/security",
    label: "Security",
    description: "Password, two-factor and sign-ins",
    icon: FiLock,
    end: true,
  },
];

const onOff = (value) => (value ? "On" : "Off");

// The current values, read from the same saved settings the General page changes.
function readSummary(settings, isAdmin, theme) {
  const themeRow = {
    label: "Theme",
    value: theme === "dark" ? "Dark" : "Light",
    icon: theme === "dark" ? FiMoon : FiSun,
  };

  if (isAdmin) {
    const routes = [settings.platformAlerting?.email, settings.platformAlerting?.slack];
    return [
      themeRow,
      { label: "Monitoring", value: onOff(settings.systemMonitoring), icon: FiActivity },
      {
        label: "Alert routes",
        value: `${routes.filter(Boolean).length} of ${routes.length} on`,
        icon: FiBell,
      },
      {
        label: "MFA for admins",
        value: settings.securityPolicy?.mfaEnforcement ? "Required" : "Optional",
        icon: FiShield,
      },
      {
        label: "Log retention",
        value: `${settings.auditLogging?.retentionDays ?? 90} days`,
        icon: FiArchive,
      },
    ];
  }

  const alerts = Object.values(settings.notifications || {});
  return [
    themeRow,
    { label: "Alerts on", value: `${alerts.filter(Boolean).length} of ${alerts.length}`, icon: FiBell },
    { label: "Email alerts", value: onOff(settings.notifications?.emailAlerts), icon: FiMail },
    {
      label: "Transaction alerts",
      value: onOff(settings.notifications?.transactionAlerts),
      icon: FiCreditCard,
    },
    { label: "Risk alerts", value: onOff(settings.notifications?.riskAlerts), icon: FiAlertTriangle },
  ];
}

function SettingsLayout({ children }) {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const role = getUserRole();
  const isAdmin = role === "admin";
  const displayName = getUserDisplayName() || "Account user";
  const avatarUrl = getUserProfile(getUserEmail())?.avatarUrl;
  const [settings, setSettings] = useState(() => getGeneralSettings());

  useEffect(() => {
    const refresh = () => setSettings(getGeneralSettings());
    window.addEventListener(SETTINGS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, refresh);
  }, []);

  const activeSection =
    SETTINGS_NAV.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to),
    ) ?? SETTINGS_NAV[0];

  return (
    <section className="dash-home settings-page">
      <h1 className="ui-visually-hidden">{activeSection.label} settings</h1>

      <div className="settings-page__body">
        <aside className="dash-card settings-sidebar">
          <div className="st-account">
            <span className={`st-account__avatar${avatarUrl ? " has-image" : ""}`} aria-hidden="true">
              {avatarUrl ? <img src={avatarUrl} alt="" /> : displayName.trim().charAt(0).toUpperCase()}
            </span>
            <span className="st-account__copy">
              <strong>{displayName}</strong>
              <span className="st-role">{isAdmin ? "Admin" : "Merchant"}</span>
            </span>
          </div>

          <nav className="settings-nav" aria-label="Settings navigation">
            {SETTINGS_NAV.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `settings-nav__item${isActive ? " is-active" : ""}`
                  }
                  end={item.end}
                >
                  <span className="settings-nav__icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="settings-nav__copy">
                    <strong>{item.label}</strong>
                    <span>{item.description}</span>
                  </span>
                </NavLink>
              );
            })}
          </nav>

          <div className="st-summary">
            <p className="st-summary__title">Your settings</p>
            <dl>
              {readSummary(settings, isAdmin, theme).map(({ label, value, icon: Icon }) => (
                <div key={label}>
                  <dt>
                    <span className="st-summary__icon" aria-hidden="true">
                      <Icon />
                    </span>
                    {label}
                  </dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Link to="/profile" className="ui-btn ui-btn--secondary ui-btn--block st-profile-link">
            <FiUser aria-hidden="true" />
            View profile
          </Link>
        </aside>

        <div className="settings-page__content">{children}</div>
      </div>
    </section>
  );
}

export default SettingsLayout;
