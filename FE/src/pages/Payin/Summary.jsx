import { useCallback, useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import { FiAlertCircle, FiCreditCard, FiPieChart, FiTrendingUp } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import Badge from "../../components/Badge";
import { fetchPayinSummary, fetchPayinTransactions } from "../../Api";
import { showServerErrorToast } from "../../utils/toast";
import { EmptyState, Panel } from "../Dashboard/DashboardParts";
import { toRupee } from "../Dashboard/dashboardFormat";
import { LeadCell, MerchantPage } from "../Merchant/MerchantParts";
import { readCards } from "./payinFormat";
import { Money } from "./PayinParts";

const GREEN = "#10b981";
const RED = "#ef4444";
const LATEST_COUNT = 5;

function SuccessRate({ rate }) {
  const slices = [
    { name: "Successful", value: rate, color: GREEN },
    { name: "Failed", value: Math.round((100 - rate) * 10) / 10, color: RED },
  ];

  return (
    <div className="dash-gauge">
      <div className="dash-gauge__chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="78%"
              outerRadius="98%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={rate > 0 && rate < 100 ? 3 : 0}
              cornerRadius={8}
              stroke="none"
            >
              {slices.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <p className="dash-gauge__value">
          <strong>{rate}%</strong>
          success rate
        </p>
      </div>
      <ul className="dash-gauge__legend">
        {slices.map((slice) => (
          <li key={slice.name}>
            <i style={{ background: slice.color }} />
            {slice.name}
            <strong>{slice.value}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Summary() {
  const [cards, setCards] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [summary, payments] = await Promise.all([
        fetchPayinSummary(),
        fetchPayinTransactions({ limit: LATEST_COUNT }),
      ]);
      setCards(summary.data?.cards || []);
      setLatest(Array.isArray(payments.data) ? payments.data.slice(0, LATEST_COUNT) : []);
    } catch (error) {
      setCards([]);
      setLatest([]);
      setErrorMessage(error.data?.message || "Unable to load the payin summary.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  // The API adds words to some figures, such as "42,918 Txns" and "Avg Ticket INR 5,540".
  const valueOf = readCards(cards);
  const payments = valueOf("Volume Analytics").replace(/\s*Txns$/, "");
  const settled = valueOf("Settlement Snapshot").replace(/\s*Settled$/, "");
  const average = valueOf("Quick Stats").replace(/^Avg Ticket\s*/, "");
  const rate = Number.parseFloat(valueOf("Payment Success Rate")) || 0;
  const hasPayments = payments !== "" && payments !== "0";

  const ready = cards.length > 0;
  const kpis = [
    { label: "Revenue", value: toRupee(valueOf("Revenue Snapshot")), Icon: FiTrendingUp, note: "Last 30 days" },
    { label: "Settled", value: toRupee(settled), Icon: Landmark, note: "Sent to the bank so far" },
    {
      label: "Payments",
      value: payments,
      Icon: FiCreditCard,
      note: average ? `${toRupee(average)} on average` : "All payments so far",
    },
  ].map((kpi) => ({
    ...kpi,
    value: kpi.value || "–",
    note: ready ? kpi.note : loading ? "Loading" : "Could not load",
  }));

  const loadingBlock = <div className="dash-skeleton payin-loading" role="status" aria-label="Loading" />;
  let latestContent = loadingBlock;
  let rateContent = loadingBlock;

  if (errorMessage) {
    latestContent = (
      <EmptyState Icon={FiAlertCircle} title={errorMessage} text="Check your connection and try again.">
        <button type="button" className="ui-btn ui-btn--primary" onClick={loadSummary}>
          Try again
        </button>
      </EmptyState>
    );
    rateContent = <EmptyState Icon={FiPieChart} title="Could not load" text="The success rate is not available now." />;
  } else if (!loading) {
    latestContent = latest.length ? (
      <ul className="payin-latest">
        {latest.map((row) => (
          <li key={row.transactionId}>
            <LeadCell
              title={row.customer || "Customer"}
              sub={[row.method, row.timestamp].filter(Boolean).join(" · ")}
            />
            <span className="payin-latest__amount">
              <Money value={row.amount} />
              <Badge status={row.status || "Pending"} />
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <EmptyState Icon={FiCreditCard} title="No payments yet" text="Payments from customers will show here." />
    );
    rateContent = hasPayments ? (
      <SuccessRate rate={rate} />
    ) : (
      <EmptyState Icon={FiPieChart} title="No payments yet" text="The success rate will show here." />
    );
  }

  return (
    <MerchantPage title="Payin summary" loading={loading} kpis={kpis}>
      <div className="dash-grid payin-panels">
        <Panel
          className="dash-panel--wide"
          title="Latest payments"
          subtitle="The most recent payments"
          actions={
            <Link className="dash-view-all" to="/payin/transactions">
              View all
            </Link>
          }
        >
          {latestContent}
        </Panel>
        <Panel className="dash-panel--side" title="Payment success" subtitle="All successful and failed payments">
          {rateContent}
        </Panel>
      </div>
    </MerchantPage>
  );
}

export default Summary;
