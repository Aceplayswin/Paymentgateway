import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeProvider";
import BrandLogo from "../BrandLogo";
import promoImage from "../../assets/auth-phone-cards.webp";
import "../../styles/auth.css";

const HEADINGS = {
  "/login": {
    title: "Login to Casypay",
    lead: "Use your business email and password.",
  },
  "/register": {
    title: "Sign up for Casypay",
    lead: "Create an account for your business.",
  },
};

// One layout route for both pages: the header, panel and card stay in place, only the form changes.
function AuthSplitLayout() {
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { title, lead } = HEADINGS[pathname.replace(/\/+$/, "").toLowerCase()] ?? HEADINGS["/login"];
  const isRegisterPage = title === HEADINGS["/register"].title;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="auth-split">
      <header className="auth-split__bar">
        <Link className="auth-split__brand" to="/" aria-label="Casypay home">
          <BrandLogo className="auth-split__logo" />
          Casypay
        </Link>
        <div className="auth-split__actions">
          <button
            type="button"
            className="ui-round-btn"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
          >
            {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <Link className="ui-btn ui-btn--secondary" to={isRegisterPage ? "/login" : "/register"}>
            {isRegisterPage ? "Login" : "Sign Up"}
          </Link>
        </div>
      </header>

      <div className="auth-split__body">
        <aside className="auth-promo" aria-label="About Casypay">
          <div className="auth-promo__copy">
            <h2 className="auth-promo__title">One platform for payments &amp; payouts</h2>
            <p className="auth-promo__text">
              Accept UPI and card payments, send payouts and track every settlement.
            </p>
          </div>
          <img
            className="auth-promo__image"
            src={promoImage}
            alt="Casypay merchant app on a phone, with Casypay debit and credit cards and gold rupee coins"
            width="1600"
            height="1080"
          />
        </aside>

        <main className="auth-card-panel">
          <div className="auth-split__heading">
            <h1 className="auth-split__title">{title}</h1>
            <p className="auth-split__lead">{lead}</p>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AuthSplitLayout;
