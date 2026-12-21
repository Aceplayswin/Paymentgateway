import {
  Activity,
  BadgeCheck,
  Database,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Network,
  ScanSearch,
} from "lucide-react";
import securityImage from "../../assets/security-card-lock.webp";
import "../security.css";

const CONTROLS = [
  { title: "PCI DSS Compliance", text: "Card data handled to the card industry standard", Icon: BadgeCheck },
  { title: "SSL Encryption", text: "Data is encrypted between browser and server", Icon: LockKeyhole },
  { title: "Tokenization", text: "Card numbers are replaced with safe tokens", Icon: KeyRound },
  { title: "Fraud Detection", text: "Unusual payments are flagged for review", Icon: ScanSearch },
  { title: "Risk Monitoring", text: "Payment patterns are checked as they happen", Icon: Activity },
  { title: "IP Whitelisting", text: "Only addresses you approve can connect", Icon: Network },
  { title: "Secure Authentication", text: "Access is limited to verified users", Icon: Fingerprint },
  { title: "Data Protection", text: "Customer details stay private and controlled", Icon: Database },
];

export default function Security() {
  return (
    <section className="section-pad" id="security">
      <div className="layout">
        <div className="section-heading centered reveal visible">
          <p className="eyebrow">Enterprise security</p>
          <h2>Security at Every Layer</h2>
        </div>
        <div className="security-grid">
          <article className="security-panel reveal visible">
            <img
              src={securityImage}
              alt="A Casypay payment card protected by a steel padlock"
              width="1600"
              height="1080"
              loading="lazy"
              decoding="async"
            />
            <div>
              <h3>Bank-grade controls for payment infrastructure.</h3>
              <p>Risk checks, identity-aware access, tokenized data, and monitored payment flows.</p>
            </div>
          </article>

          <ul className="security-cards">
            {CONTROLS.map(({ title, text, Icon }) => (
              <li key={title}>
                <span className="security-cards__icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="security-cards__text">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
