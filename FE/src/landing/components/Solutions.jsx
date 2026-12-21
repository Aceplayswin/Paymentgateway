import { ArrowLeftRight, Coins, Landmark, UserCheck } from "lucide-react";
import WorldMap from "./WorldMap";

const CAPABILITIES = [
  { label: "Multi-Currency Support", Icon: Coins },
  { label: "Cross-Border Payments", Icon: ArrowLeftRight },
  { label: "Global Settlements", Icon: Landmark },
  { label: "International Merchant Onboarding", Icon: UserCheck },
];

export default function Solutions() {
  return (
    <section className="section-pad muted-section" id="solutions">
      <div className="layout coverage-grid">
        <div className="coverage-copy reveal visible">
          <div className="section-heading">
            <p className="eyebrow">Global coverage</p>
            <h2>Accept Payments Across Borders</h2>
            <p>
              Launch in India and expand internationally with multi-currency collection, global settlements, and
              compliant merchant onboarding.
            </p>
          </div>
          <div className="coverage-list">
            {CAPABILITIES.map(({ label, Icon }) => (
              <span key={label}>
                <Icon size={22} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>
        </div>
        <WorldMap />
      </div>
    </section>
  );
}
