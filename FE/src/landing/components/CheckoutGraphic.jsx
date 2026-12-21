import { BadgeCheck, ChevronLeft, Landmark, LockKeyhole, ShieldCheck, Smartphone, Store, Wallet } from "lucide-react";
import { QR_PATH, QR_SIZE } from "../../utils/qrPattern";
import IphoneFrame from "./IphoneFrame";
import PaymentLogo from "./PaymentLogo";

const METHODS = [
  { label: "UPI", mark: <PaymentLogo name="upi" />, active: true },
  {
    label: "Cards",
    mark: (
      <>
        <PaymentLogo name="visa" />
        <PaymentLogo name="mastercard" />
      </>
    ),
  },
  { label: "Net Banking", mark: <Landmark size={18} /> },
  { label: "Wallets", mark: <Wallet size={18} /> },
];

const FLOW = [
  { label: "Customer", value: "Paid ₹2,499", Icon: Smartphone },
  { label: "Casypay", value: "Verified", Icon: ShieldCheck },
  { label: "Your bank", value: "Settled", Icon: Landmark },
];

/* Amounts are illustrative and the QR pattern does not encode a payment. */
export default function CheckoutGraphic() {
  return (
    <div className="checkout-stage">
      <IphoneFrame label="Casypay checkout on a phone: a ₹2,499 order with a UPI QR code, and cards, net banking and wallets as other ways to pay">
        <div className="iphone__app pay-app">
          <div className="pay-app__nav">
            <ChevronLeft size={20} />
            <b>Checkout</b>
            <LockKeyhole size={16} />
          </div>

          <div className="pay-app__order">
            <span className="pay-app__store">
              <Store size={20} />
            </span>
            <span className="pay-app__name">
              <b>
                Your store <BadgeCheck size={14} />
              </b>
              <small>Order #1042</small>
            </span>
            <strong>₹2,499</strong>
          </div>

          <div className="pay-app__qr">
            <span>
              <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} shapeRendering="crispEdges">
                <path d={QR_PATH} fill="#0f2350" />
              </svg>
            </span>
            <small>Scan with any UPI app</small>
          </div>

          <b className="pay-app__label">Pay with</b>
          <div className="pay-app__methods">
            {METHODS.map(({ label, mark, active }) => (
              <div className={active ? "is-active" : undefined} key={label}>
                <span>
                  {mark}
                  <i />
                </span>
                <b>{label}</b>
              </div>
            ))}
          </div>

          <div className="pay-app__button">Pay ₹2,499</div>
        </div>
      </IphoneFrame>

      <ol className="checkout-flow">
        {FLOW.map(({ label, value, Icon }) => (
          <li key={label}>
            <span>
              <Icon size={26} aria-hidden="true" />
            </span>
            <small>{label}</small>
            <b>{value}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
