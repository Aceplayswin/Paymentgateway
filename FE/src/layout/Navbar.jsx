import { useEffect, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { FiMenu, FiSearch, FiX } from "react-icons/fi";
import NotificationBell from "../components/NotificationBell";
import ThemeToggle from "../components/ThemeToggle";
import ProfileMenu from "../components/ProfileMenu";
import { getUserDisplayName } from "../utils/authStorage";
import { PROFILE_CHANGED_EVENT } from "../utils/profileStorage";

function Navbar({ isMobile, sidebarOpen, onToggleSidebar, merchantName, darkMode, onToggleTheme, onLogout }) {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [userName, setUserName] = useState(() => getUserDisplayName() || merchantName);

  useEffect(() => {
    const refreshName = () => {
      setUserName(getUserDisplayName() || merchantName);
    };

    window.addEventListener(PROFILE_CHANGED_EVENT, refreshName);
    return () => window.removeEventListener(PROFILE_CHANGED_EVENT, refreshName);
  }, [merchantName]);

  const SidebarIcon = isMobile ? FiMenu : sidebarOpen ? PanelLeftClose : PanelLeftOpen;

  return (
    <header className={`top-navbar ${isSearchExpanded ? "search-expanded" : ""}`}>
      {isSearchExpanded ? (
        <div className="nav-search-full">
          <FiSearch />
          <form autoComplete="off" onSubmit={(event) => event.preventDefault()} role="search">
            <input
              type="search"
              name="dashboard-search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
              placeholder="Search transactions, reports, merchants"
              className="search-input-full"
            />
          </form>
          <button
            type="button"
            className="icon-action close-search"
            onClick={() => setIsSearchExpanded(false)}
            aria-label="Close search"
          >
            <FiX />
          </button>
        </div>
      ) : (
        <>
          <div className="nav-left">
            <button
              type="button"
              className="icon-action"
              onClick={onToggleSidebar}
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={sidebarOpen}
              title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              <SidebarIcon size={18} />
            </button>
            <div className="nav-search desktop-search">
              <FiSearch />
              <form autoComplete="off" onSubmit={(event) => event.preventDefault()} role="search">
                <input
                  type="search"
                  name="dashboard-search"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="Search transactions, reports, merchants"
                />
              </form>
            </div>
            <button
              type="button"
              className="icon-action mobile-search-trigger"
              onClick={() => setIsSearchExpanded(true)}
              aria-label="Open search"
            >
              <FiSearch />
            </button>
          </div>

          <div className="nav-right">
            <NotificationBell />
            <ThemeToggle darkMode={darkMode} onToggle={onToggleTheme} />
            <ProfileMenu merchantName={userName} onLogout={onLogout} />
          </div>
        </>
      )}
    </header>
  );
}

export default Navbar;
