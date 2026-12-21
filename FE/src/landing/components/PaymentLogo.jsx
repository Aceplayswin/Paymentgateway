/* Payment brand marks. Paths come from Simple Icons (CC0); UPI and RuPay are drawn as wordmarks. */
import { BRAND_PATHS } from "../brandPaths";

export default function PaymentLogo({ name }) {
  if (name === "upi") {
    return (
      <svg className="pay-logo" viewBox="0 0 70 28" aria-hidden="true">
        <text x="0" y="23" fontSize="25" fontWeight="800" fontStyle="italic" fill="currentColor">
          UPI
        </text>
        <path d="M52 4l6 10-10 10z" fill="#f47b20" />
        <path d="M58 4l6 10-10 10z" fill="#0e8a45" />
      </svg>
    );
  }

  if (name === "rupay") {
    return (
      <svg className="pay-logo" viewBox="0 0 98 28" aria-hidden="true">
        <text x="0" y="22" fontSize="24" fontWeight="800" fontStyle="italic" fill="currentColor">
          RuPay
        </text>
        <path d="M82 4l5 10-9 10z" fill="#0e8a45" />
        <path d="M88 4l5 10-9 10z" fill="#f47b20" />
      </svg>
    );
  }

  if (name === "mastercard") {
    return (
      <svg className="pay-logo" viewBox="0 0 46 28" aria-hidden="true">
        <circle cx="15" cy="14" r="13" fill="#eb001b" />
        <circle cx="31" cy="14" r="13" fill="#f79e1b" />
        <path d="M23 3.75a13 13 0 0 1 0 20.5 13 13 0 0 1 0-20.5z" fill="#ff5f00" />
      </svg>
    );
  }

  const { viewBox, path, color } = BRAND_PATHS[name];
  return (
    <svg className="pay-logo" viewBox={viewBox} aria-hidden="true">
      {name === "amex" && <rect x="1" y="1" width="22" height="22" fill="#ffffff" />}
      <path d={path} fill={color} />
    </svg>
  );
}
