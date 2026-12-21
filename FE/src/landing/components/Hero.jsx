import React from "react";
import { Link } from "react-router-dom";
import HeroPhone from "./HeroPhone";
import { getDashboardPath, isAuthenticated } from "../../utils/authStorage";

export default function Hero() {
  const loggedIn = isAuthenticated();
  const dashboardPath = loggedIn ? getDashboardPath() : null;

  return (
    <section className="hero" id="home">
      <div className="hero-backdrop" aria-hidden="true">
        {/* Animated ambient glowing blobs */}
        <div className="glowing-blob blob-1"></div>
        <div className="glowing-blob blob-2"></div>
      </div>

      <div className="hero-grid layout">
        <div className="hero-copy reveal visible">
          <h1>
            One Platform for <span className="text-accent">Payments, Payouts</span> &amp; Global Growth
          </h1>
          <p className="hero-subtitle">
            Accept payments, automate payouts, manage settlements, and scale across India and international markets
            with secure, enterprise-grade infrastructure.
          </p>
          <div className="hero-actions">
            {loggedIn ? (
              <Link className="btn btn-primary btn-large" to={dashboardPath}>Go to Dashboard</Link>
            ) : (
              <>
                <Link className="btn btn-primary btn-large" to="/register">Get Started Free</Link>
                <Link className="btn btn-secondary btn-large" to="/login">Login Dashboard</Link>
              </>
            )}
          </div>
          <div className="trust-badges trust-badges--hero" aria-label="Trust badges">
            <span>PCI DSS Compliant</span>
            <span>SSL Secured</span>
            <span>Fraud Protection</span>
            <span>Real-Time Monitoring</span>
            <span>99.99% Uptime</span>
          </div>
          <div className="hero-stats" aria-label="Platform highlights">
            <article>
              <strong>100K+</strong>
              <span>Daily transactions</span>
            </article>
            <article>
              <strong>50+</strong>
              <span>Countries supported</span>
            </article>
            <article>
              <strong>&lt;2s</strong>
              <span>Avg. checkout time</span>
            </article>
          </div>
        </div>

        <div className="hero-visual reveal visible">
          {/* Subtle floating glow rings */}
          <div className="dashboard-orbit orbit-one"></div>
          <div className="dashboard-orbit orbit-two"></div>
          
          <HeroPhone />
        </div>
      </div>
    </section>
  );
}
