import { ArrowDownLeft, ArrowUpRight, ChartNoAxesColumn, House, ReceiptText, UserRound } from "lucide-react";
import IphoneFrame from "./IphoneFrame";

const MERCHANT_BARS = [40, 85, 60, 95, 50];

const ACTIVITY = [
  { title: "UPI captured", time: "Just now", amount: "+₹24,900", Icon: ArrowDownLeft, tone: "in" },
  { title: "Payout done", time: "1m ago", amount: "₹8.2L", Icon: ArrowUpRight, tone: "out" },
];

const TABS = [
  { label: "Home", Icon: House, active: true },
  { label: "Payments", Icon: ReceiptText },
  { label: "Reports", Icon: ChartNoAxesColumn },
  { label: "Profile", Icon: UserRound },
];

function Ring({ percent, label }) {
  return (
    <div className="iphone__ring">
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="20" pathLength="100" className="iphone__ring-track" />
        <circle
          cx="24"
          cy="24"
          r="20"
          pathLength="100"
          className="iphone__ring-value"
          strokeDasharray={`${percent} 100`}
        />
      </svg>
      <small>{label}</small>
    </div>
  );
}

export default function HeroPhone() {
  return (
    <IphoneFrame
      className="floating-card"
      label="Casypay merchant app on a phone, showing revenue, transactions, settlements and payouts"
    >
      <div className="iphone__app">
        <div className="iphone__title">
          <strong>Merchant Console</strong>
          <span className="iphone__live">Live</span>
        </div>

        <div className="iphone__revenue">
          <span>Total Revenue</span>
          <strong>₹8.42 Cr</strong>
          <em>+18.6%</em>
        </div>

        <div className="iphone__cards">
          <div className="iphone__card">
            <span>Transactions</span>
            <strong>42,918</strong>
            <svg className="iphone__trend" viewBox="0 0 100 32" preserveAspectRatio="none">
              <defs>
                <linearGradient id="iphone-trend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 27C14 14 24 15 36 20S58 4 72 5s14 12 28 4v23H0z" fill="url(#iphone-trend)" />
              <path
                d="M0 27C14 14 24 15 36 20S58 4 72 5s14 12 28 4"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          <div className="iphone__card">
            <span>Settlements</span>
            <strong>₹2.16 Cr</strong>
            <Ring percent={78} label="78% processed" />
          </div>

          <div className="iphone__card">
            <span>Payouts</span>
            <strong>98.8%</strong>
            <Ring percent={98.8} label="Success rate" />
          </div>

          <div className="iphone__card">
            <span>Merchants</span>
            <strong>5,204</strong>
            <div className="iphone__bars">
              {MERCHANT_BARS.map((height) => (
                <i key={height} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
        </div>

        <strong className="iphone__section">Recent activity</strong>
        <div className="iphone__activity">
          {ACTIVITY.map(({ title, time, amount, Icon, tone }) => (
            <div className="iphone__row" key={title}>
              <span className={`iphone__row-icon iphone__row-icon--${tone}`}>
                <Icon size={15} strokeWidth={2.4} />
              </span>
              <span className="iphone__row-text">
                <b>{title}</b>
                <small>{time}</small>
              </span>
              <b>{amount}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="iphone__tabs">
        {TABS.map(({ label, Icon, active }) => (
          <span className={active ? "is-active" : undefined} key={label}>
            <Icon size={18} strokeWidth={active ? 2.4 : 2} />
            {label}
          </span>
        ))}
      </div>
    </IphoneFrame>
  );
}
