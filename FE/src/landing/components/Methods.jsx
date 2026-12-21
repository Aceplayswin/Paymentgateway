import { CreditCard, Landmark, Send, Wallet, WalletCards } from "lucide-react";
import PaymentLogo from "./PaymentLogo";
import "../payments.css";

const GROUPS = [
  {
    title: "India",
    text: "Optimized checkout experience for Indian consumers",
    methods: [
      { label: "UPI", logo: "upi" },
      { label: "RuPay", logo: "rupay" },
      { label: "Net Banking", Icon: Landmark },
      { label: "Wallets", Icon: Wallet },
      { label: "Credit Cards", Icon: CreditCard },
      { label: "Debit Cards", Icon: WalletCards },
    ],
  },
  {
    title: "International",
    text: "Multi-currency conversion with zero friction",
    methods: [
      { label: "Visa", logo: "visa" },
      { label: "Mastercard", logo: "mastercard" },
      { label: "Amex", logo: "amex" },
      { label: "Apple Pay", logo: "applepay" },
      { label: "Google Pay", logo: "googlepay" },
      { label: "Bank Transfers", Icon: Send },
    ],
  },
];

export default function Methods() {
  return (
    <section className="section-pad">
      <div className="layout">
        <div className="section-heading centered reveal visible">
          <p className="eyebrow">Payment methods</p>
          <h2>Local depth. International reach.</h2>
        </div>
        <div className="method-grid">
          {GROUPS.map(({ title, text, methods }) => (
            <article className="method-card reveal visible" key={title}>
              <div>
                <h3>{title}</h3>
                <p className="method-desc">{text}</p>
              </div>
              <ul className="method-tiles">
                {methods.map(({ label, logo, Icon }) => (
                  <li key={label}>
                    <span className="method-tiles__mark">
                      {logo ? <PaymentLogo name={logo} /> : <Icon size={28} strokeWidth={1.8} aria-hidden="true" />}
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
              <div className="card-hover-border"></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
