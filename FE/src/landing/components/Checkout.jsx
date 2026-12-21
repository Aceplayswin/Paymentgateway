import { Link } from "react-router-dom";
import { BadgeCheck, Landmark, MousePointerClick } from "lucide-react";
import { getDashboardPath, isAuthenticated } from "../../utils/authStorage";
import CheckoutGraphic from "./CheckoutGraphic";

const STEPS = [
  { title: "Customer picks a method", text: "UPI, cards, net banking or wallets on one page.", Icon: MousePointerClick },
  { title: "The bank confirms it", text: "You see the payment status right away.", Icon: BadgeCheck },
  { title: "Money reaches your bank", text: "Follow every settlement from your dashboard.", Icon: Landmark },
];

export default function Checkout() {
  const loggedIn = isAuthenticated();

  return (
    <section className="section-pad muted-section" id="checkout">
      <div className="layout coverage-grid checkout-grid">
        <CheckoutGraphic />
        <div className="coverage-copy reveal visible">
          <div className="section-heading">
            <p className="eyebrow">Checkout</p>
            <h2>One checkout for every way to pay</h2>
            <p>Your customers scan, tap or pick their bank. You follow each payment from checkout to settlement.</p>
          </div>
          <ol className="checkout-steps">
            {STEPS.map(({ title, text, Icon }) => (
              <li key={title}>
                <span className="checkout-steps__icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="checkout-steps__text">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link className="btn btn-primary checkout-cta" to={loggedIn ? getDashboardPath() : "/register"}>
            {loggedIn ? "Go to Dashboard" : "Create Account"}
          </Link>
        </div>
      </div>
    </section>
  );
}
