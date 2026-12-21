import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAdminNotifications } from "../context/AdminNotificationContext";
import { getDashboardPath, getUserRole } from "../utils/authStorage";
import {
  FiActivity,
  FiBookOpen,
  FiBriefcase,
  FiChevronDown,
  FiCode,
  FiCreditCard,
  FiDollarSign,
  FiFileText,
  FiGrid,
  FiHelpCircle,
  FiKey,
  FiList,
  FiLogOut,
  FiRefreshCcw,
  FiShield,
  FiTerminal,
  FiUsers,
  FiWifi,
  FiX,
} from "react-icons/fi";
import BrandLogo from "../components/BrandLogo";

const menuConfig = [
  { label: "Dashboard", icon: FiGrid, path: "/dashboard", roles: ["admin", "merchant"] },
  {
    label: "Merchants",
    icon: FiUsers,
    roles: ["admin"],
    children: [
      { label: "New Request", path: "/merchant/new-request", icon: FiFileText, roles: ["admin"], badgeKey: "merchantRequests" },
      { label: "KYC Requests", path: "/merchant/kyc-requests", icon: FiShield, roles: ["admin"], badgeKey: "kycRequests" },
      { label: "All Merchants", path: "/merchant/all", icon: FiList, roles: ["admin"] },
    ],
  },
  {
    label: "Payin",
    icon: FiCreditCard,
    roles: ["admin", "merchant"],
    children: [
      { label: "Transactions", path: "/payin/transactions", icon: FiList, roles: ["admin", "merchant"] },
      { label: "Summary", path: "/payin/summary", icon: FiActivity, roles: ["admin", "merchant"] },
      { label: "Refund Callback", path: "/payin/refund-callback", icon: FiRefreshCcw, roles: ["admin", "merchant"] },
      { label: "Settlements", path: "/payin/settlements", icon: FiDollarSign, roles: ["admin", "merchant"] },
      { label: "Sales Report", path: "/payin/sales-report", icon: FiBookOpen, roles: ["admin", "merchant"] },
      { label: "Chargebacks & Liens", path: "/payin/chargebacks-liens", icon: FiShield, roles: ["admin", "merchant"] },
      { label: "Complaints", path: "/payin/complaints", icon: FiHelpCircle, roles: ["admin", "merchant"] },
    ],
  },
  {
    label: "Payout",
    icon: FiBriefcase,
    roles: ["admin", "merchant"],
    children: [
      { label: "Transactions", path: "/payout/transactions", icon: FiList, roles: ["admin", "merchant"] },
      { label: "IP Whitelist", path: "/payout/ip-whitelist", icon: FiWifi, roles: ["admin", "merchant"] },
      { label: "Ledger", path: "/payout/ledger", icon: FiBookOpen, roles: ["admin", "merchant"] },
      { label: "Balance", path: "/payout/balance", icon: FiDollarSign, roles: ["admin", "merchant"] },
    ],
  },
  { label: "Gateway", icon: FiKey, path: "/admin/gateway", roles: ["admin"] },
  {
    label: "API & Docs",
    icon: FiTerminal,
    roles: ["merchant"],
    children: [
      { label: "API Keys", path: "/developers/api-keys", icon: FiKey, roles: ["merchant"] },
      { label: "API Documentation", path: "/developers/docs", icon: FiCode, roles: ["merchant"] },
    ],
  },
  { label: "Reports", icon: FiFileText, path: "/payin/reports", roles: ["admin", "merchant"] },
];

function Sidebar({ collapsed, mobileOpen, onCloseMobile, onLogout }) {
  const { pathname } = useLocation();
  // Merchants starts open, and so does the group of the current page.
  const [openSections, setOpenSections] = useState(() =>
    Object.fromEntries(
      menuConfig
        .filter((menu) => menu.children)
        .map((menu) => [menu.label, menu.label === "Merchants" || menu.children.some((child) => child.path === pathname)]),
    ),
  );
  const [tip, setTip] = useState(null);

  const userRole = getUserRole();
  const dashboardPath = getDashboardPath(userRole);
  const { counts } = useAdminNotifications();

  const filteredMenuConfig = useMemo(() => {
    return menuConfig
      .filter((menu) => !menu.roles || menu.roles.includes(userRole))
      .map((menu) => {
        if (menu.children) {
          const children = menu.children.filter((child) => !child.roles || child.roles.includes(userRole));
          return { ...menu, children };
        }
        if (menu.path === "/dashboard") {
          return { ...menu, path: dashboardPath };
        }
        return menu;
      })
      .filter((menu) => !menu.children || menu.children.length > 0);
  }, [userRole, dashboardPath]);

  const classes = useMemo(() => {
    let value = "sidebar-shell";
    if (collapsed) value += " collapsed";
    if (mobileOpen) value += " mobile-open";
    return value;
  }, [collapsed, mobileOpen]);

  const toggleSection = (label) => {
    setTip(null);
    setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  // The narrow sidebar has icons only, so the name appears beside the one in use.
  const showTip = (event) => {
    const row = event.target.closest("[data-tip]");
    if (!collapsed || !row) {
      setTip(null);
      return;
    }
    const box = row.getBoundingClientRect();
    setTip({ text: row.dataset.tip, top: box.top + box.height / 2 });
  };
  const hideTip = () => setTip(null);

  const getNavClass = ({ isActive }) => (isActive ? "menu-link active" : "menu-link");
  const getSubNavClass = ({ isActive }) => (isActive ? "submenu-item active" : "submenu-item");

  return (
    <>
      <div className={`sidebar-backdrop ${mobileOpen ? "open" : ""}`} onClick={onCloseMobile} aria-hidden="true" />
      <aside
        className={classes}
        onMouseOver={showTip}
        onMouseLeave={hideTip}
        onFocus={showTip}
        onBlur={hideTip}
      >

        <div className="sidebar-top">
          <div className="logo-wrap">
            <BrandLogo className="sidebar-logo" />
            <strong className="sidebar-label">Casypay Pro</strong>
          </div>
          <button type="button" className="icon-action sidebar-close" onClick={onCloseMobile} aria-label="Close menu">
            <FiX />
          </button>
        </div>

        <nav className="side-nav" onScroll={hideTip}>
          {filteredMenuConfig.map((menu) => {
            if (menu.children) {
              const isOpen = openSections[menu.label];
              const MenuIcon = menu.icon;
              return (
                <div key={menu.label} className="menu-group">
                  <button
                    type="button"
                    className="menu-parent"
                    onClick={() => toggleSection(menu.label)}
                    aria-expanded={isOpen}
                    data-tip={menu.label}
                  >
                    <MenuIcon />
                    <span className="sidebar-label">{menu.label}</span>
                    <FiChevronDown className="sidebar-chevron" />
                  </button>
                  <div className={`submenu-wrap ${isOpen ? "open" : ""}`}>
                    <div className="submenu">
                      {menu.children.map((child) => {
                        const ChildIcon = child.icon;
                        const badgeCount = child.badgeKey ? counts[child.badgeKey] || 0 : 0;
                        return (
                          <NavLink
                            key={child.path}
                            to={child.path}
                            end
                            className={getSubNavClass}
                            onClick={onCloseMobile}
                            data-tip={child.label}
                          >
                            <ChildIcon />
                            <span className="sidebar-label">{child.label}</span>
                            {badgeCount > 0 ? (
                              <span className="sidebar-notification-badge">{badgeCount > 99 ? "99+" : badgeCount}</span>
                            ) : null}
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            const Icon = menu.icon;
            return (
              <NavLink key={menu.path} to={menu.path} end className={getNavClass} onClick={onCloseMobile} data-tip={menu.label}>
                <Icon />
                <span className="sidebar-label">{menu.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="logout-link" onClick={onLogout} data-tip="Logout">
            <FiLogOut />
            <span className="sidebar-label">Logout</span>
          </button>
        </div>

        {tip && collapsed ? (
          <span className="sidebar-tip" style={{ top: tip.top }} aria-hidden="true">
            {tip.text}
          </span>
        ) : null}
      </aside>
    </>
  );
}

export default Sidebar;
