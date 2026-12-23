import { useCallback, useEffect, useState } from "react";
import { Landmark, Wallet } from "lucide-react";
import { FiAlertCircle, FiArrowDownLeft, FiArrowUpRight, FiBookOpen, FiClock, FiPieChart } from "react-icons/fi";
import { Link } from "react-router-dom";
import Badge from "../../components/Badge";
import { fetchPayoutBalance, fetchPayoutLedger } from "../../Api";
import { showServerErrorToast } from "../../utils/toast";
import { EmptyState, Panel } from "../Dashboard/DashboardParts";
import { toRupee } from "../Dashboard/dashboardFormat";
import { LeadCell, MerchantPage } from "../Merchant/MerchantParts";
import { readCards } from "../Payin/payinFormat";
import { Money } from "../Payin/PayinParts";

const LATEST_COUNT = 5;

// The API sends money as text such as "INR 1,500.50".
const toNumber = (value) => Number(String(value ?? "").replace(/[^\d.-]/g, "")) || 0;

const PARTS = [
  { title: "Available Balance", label: "Available", note: "Ready to pay out", color: "#2563eb" },
  { title: "Pending Balance", label: "Pending", note: "Waiting to clear", color: "#f59e0b" },
  { title: "Settlement Balance", label: "Settlement", note: "Settled from payins", color: "#93c5fd" },
];

function BalanceSplit({ valueOf }) {
  const parts = PARTS.map((part) => ({ ...part, value: valueOf(part.title), amount: toNumber(valueOf(part.title)) }));
  const total = parts.reduce((sum, part) => sum + part.amount, 0);
  const share = (amount) => (total ? Math.round((amount / total) * 100) : 0);

  return (
    <div className="balance-split">
      <div className="balance-split__bar" role="img" aria-label="Share of each balance">
        {total ? (
          parts.map((part) =>
            part.amount ? (
              <span key={part.label} style={{ flexGrow: part.amount, background: part.color }} />
            ) : null,
          )
        ) : (
          <span className="balance-split__none" />
        )}
      </div>

      <ul className="balance-split__list">
        {parts.map((part) => (
          <li key={part.label}>
            <i style={{ background: part.color }} aria-hidden="true" />
            <span>
              <strong>{part.label}</strong>
              <small>{part.note}</small>
            </span>
            <span className="balance-split__value">
              <strong>{toRupee(part.value) || "₹0"}</strong>
              <small>{share(part.amount)}%</small>
            </span>
          </li>
        ))}
      </ul>

      <div className="balance-split__actions">
        <button type="button" className="ui-btn ui-btn--primary">
          Transfer Funds
        </button>
        <button type="button" className="ui-btn ui-btn--secondary">
          Withdraw
        </button>
      </div>
    </div>
  );
}

function Balance() {
  const [cards, setCards] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadBalance = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [balance, ledger] = await Promise.all([fetchPayoutBalance(), fetchPayoutLedger({ limit: LATEST_COUNT })]);
      setCards(balance.data?.cards || []);
      setLatest(Array.isArray(ledger.data) ? ledger.data.slice(0, LATEST_COUNT) : []);
    } catch (error) {
      setCards([]);
      setLatest([]);
      setErrorMessage(error.data?.message || "Unable to load the payout balance.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  const valueOf = readCards(cards);
  const ready = cards.length > 0;
  const kpis = [
    { label: "Available balance", value: toRupee(valueOf("Available Balance")), Icon: Wallet, note: "Ready to pay out" },
    { label: "Pending balance", value: toRupee(valueOf("Pending Balance")), Icon: FiClock, note: "Waiting to clear" },
    { label: "Settlement balance", value: toRupee(valueOf("Settlement Balance")), Icon: Landmark, note: "Settled from payins" },
  ].map((kpi) => ({
    ...kpi,
    value: kpi.value || "–",
    note: ready ? kpi.note : loading ? "Loading" : "Could not load",
  }));

  const loadingBlock = <div className="dash-skeleton payin-loading" role="status" aria-label="Loading" />;
  let latestContent = loadingBlock;
  let splitContent = loadingBlock;

  if (errorMessage) {
    latestContent = (
      <EmptyState Icon={FiAlertCircle} title={errorMessage} text="Check your connection and try again.">
        <button type="button" className="ui-btn ui-btn--primary" onClick={loadBalance}>
          Try again
        </button>
      </EmptyState>
    );
    splitContent = <EmptyState Icon={FiPieChart} title="Could not load" text="The balance split is not available now." />;
  } else if (!loading) {
    latestContent = latest.length ? (
      <ul className="payin-latest">
        {latest.map((row) => {
          const credit = String(row.type).toLowerCase() === "credit";
          return (
            <li key={row.entryId}>
              <LeadCell
                title={row.referenceId || row.entryId}
                sub={[row.entryId, row.timestamp].filter(Boolean).join(" · ")}
                Icon={credit ? FiArrowDownLeft : FiArrowUpRight}
              />
              <span className="payin-latest__amount">
                <Money value={row.balance} />
                <Badge status={row.type || "Debit"} />
              </span>
            </li>
          );
        })}
      </ul>
    ) : (
      <EmptyState Icon={FiBookOpen} title="No ledger entries yet" text="Credits and debits on the balance will show here." />
    );
    splitContent = <BalanceSplit valueOf={valueOf} />;
  }

  return (
    <MerchantPage title="Payout balance" loading={loading} kpis={kpis}>
      <div className="dash-grid payin-panels">
        <Panel
          className="dash-panel--wide"
          title="Recent ledger entries"
          subtitle="Balance after each credit and debit"
          actions={
            <Link className="dash-view-all" to="/payout/ledger">
              View all
            </Link>
          }
        >
          {latestContent}
        </Panel>
        <Panel className="dash-panel--side" title="Balance split" subtitle="Where the money is now">
          {splitContent}
        </Panel>
      </div>
    </MerchantPage>
  );
}

export default Balance;
