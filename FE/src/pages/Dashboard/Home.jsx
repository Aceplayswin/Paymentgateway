import { useCallback, useEffect, useState } from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowRight,
  FiBarChart2,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiGlobe,
  FiPieChart,
  FiPocket,
  FiRefreshCcw,
  FiShield,
  FiSmartphone,
  FiSunrise,
  FiTrendingUp,
  FiUserPlus,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import cardsImage from "../../assets/dashboard-cards.webp";
import Badge from "../../components/Badge";
import { useTheme } from "../../context/ThemeProvider";
import { getChartTheme } from "../../utils/chartTheme";
import { fetchDashboardSummary } from "../../Api";
import { fetchSubmittedKycRequests } from "../../services/kyc";
import { fetchPendingMerchantRequests } from "../../services/merchantAdmin";
import { getUserRole } from "../../utils/authStorage";
import { buildFilterSections } from "../../utils/filterUtils";
import { showServerErrorToast } from "../../utils/toast";
import { LeadCell, MerchantTable } from "../Merchant/MerchantParts";
import { DateLines } from "../Payin/PayinParts";
import {
  ChartTooltip,
  DashboardSkeleton,
  EmptyState,
  KpiCard,
  LinkList,
  Panel,
  Trend,
} from "./DashboardParts";
import {
  compactRupee,
  fillMethods,
  fullRupee,
  hasValues,
  lastMonths,
  lastSevenDays,
  readTrend,
  toRupee,
} from "./dashboardFormat";
import "../../styles/dashboard-home.css";

const BLUE = "#2563eb";
const LIGHT_BLUE = "#60a5fa";
const PALE_BLUE = "#93c5fd";
const GREEN = "#10b981";
const RED = "#ef4444";

const STATUS_OPTIONS = [
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
  { value: "pending", label: "Pending" },
  { value: "refunded", label: "Refunded" },
];
const SEARCH_KEYS = ["transactionId", "customer", "merchant", "method", "status"];
// One shared empty list, so the table filters do not reset on every render.
const NO_ROWS = [];

function methodIcon(name) {
  const method = String(name).toLowerCase();
  if (method.includes("upi")) return <FiSmartphone size={16} aria-hidden="true" />;
  if (method.includes("card")) return <FiCreditCard size={16} aria-hidden="true" />;
  if (method.includes("bank")) return <FiGlobe size={16} aria-hidden="true" />;
  return <FiPocket size={16} aria-hidden="true" />;
}

function MethodName({ name }) {
  return (
    <span className="dash-method">
      {methodIcon(name)}
      {name}
    </span>
  );
}

// The first column is the row heading, and the heading of the card on small screens.
const TABLE_COLUMNS = [
  {
    label: "Customer",
    render: (row) => <LeadCell title={row.customer || "Customer"} sub={row.transactionId} />,
  },
  { label: "Merchant", adminOnly: true, render: (row) => row.merchant || "—" },
  { label: "Method", render: (row) => (row.method ? <MethodName name={row.method} /> : "—") },
  { label: "Amount", render: (row) => <strong className="dash-amount">{toRupee(row.amount)}</strong> },
  { label: "Status", render: (row) => <Badge status={row.status || "Pending"} /> },
  { label: "Date", render: (row) => <DateLines value={row.timestamp} /> },
];
const ADMIN_COLUMNS = TABLE_COLUMNS;
const MERCHANT_COLUMNS = TABLE_COLUMNS.filter((column) => !column.adminOnly);
const TABLE_FILTERS = buildFilterSections({ filterKey: "status", filterOptions: STATUS_OPTIONS });
const TABLE_EMPTY = { Icon: FiCreditCard, title: "No transactions yet", text: "Payments from customers will show here." };
const getTransactionKey = (row) => row.transactionId;

// A failed count shows as a dash; it must not hide the rest of the page.
async function countRequests(request, readCount) {
  try {
    return readCount(await request()) ?? "–";
  } catch {
    return "–";
  }
}

async function fetchAttentionCounts() {
  const [merchants, kyc] = await Promise.all([
    countRequests(fetchPendingMerchantRequests, (response) => response.data?.pendingRequests?.length),
    countRequests(fetchSubmittedKycRequests, (response) => response.data?.requests?.length),
  ]);
  return { merchants, kyc };
}

function Home() {
  const isAdmin = getUserRole() === "admin";
  const { isLight } = useTheme();
  const chartTheme = getChartTheme(isLight);
  const [summary, setSummary] = useState(null);
  const [attention, setAttention] = useState({ merchants: "–", kyc: "–" });
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [response, counts] = await Promise.all([
        fetchDashboardSummary(),
        isAdmin ? fetchAttentionCounts() : null,
      ]);
      setSummary(response.data || {});
      if (counts) setAttention(counts);
    } catch (error) {
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const retry = () => {
    setLoading(true);
    loadDashboard();
  };

  const stats = Object.fromEntries((summary?.stats || []).map((item) => [item.title, item]));
  const valueOf = (title) => toRupee(stats[title]?.value ?? "–");
  const charts = summary?.charts || {};
  const months = lastMonths(charts.monthlyRevenue, charts.revenueOverview);
  const days = lastSevenDays(charts.transactionVolume);
  const methods = fillMethods(charts.methodMix);
  const settlements = charts.settlementTrend || [];
  const outcome = charts.successFailure || [];
  const successRate = outcome.find((item) => item.name === "Success")?.value ?? 0;
  const axis = { stroke: chartTheme.axis, tickLine: false, axisLine: false, fontSize: 12 };

  const kpis = [
    {
      label: "Today's collection",
      value: valueOf("Today's Collection"),
      Icon: FiSunrise,
      trend: readTrend(stats["Today's Collection"]),
      note: "vs yesterday",
    },
    {
      label: "Successful payments",
      value: valueOf("Successful Payments"),
      Icon: FiCheckCircle,
      trend: readTrend(stats["Successful Payments"]),
      note: "in 7 days",
    },
    {
      label: "Failed payments",
      value: valueOf("Failed Payments"),
      Icon: FiXCircle,
      trend: readTrend(stats["Failed Payments"], { lowerIsBetter: true }),
      note: "in 7 days",
    },
    isAdmin
      ? {
          label: "Active merchants",
          value: valueOf("Active Merchants"),
          Icon: FiUsers,
          note: "Approved and KYC verified",
        }
      : {
          label: "Settlement success",
          value: valueOf("Settlement Success Rate"),
          Icon: FiShield,
          trend: readTrend(stats["Settlement Success Rate"]),
          note: "vs last month",
        },
  ];

  const openComplaints = stats["Open Complaints"]?.value ?? "–";
  const links = isAdmin
    ? [
        {
          label: "Merchant requests",
          note: "Waiting for approval",
          value: attention.merchants,
          to: "/merchant/new-request",
          Icon: FiUserPlus,
          highlight: Number(attention.merchants) > 0,
        },
        {
          label: "KYC reviews",
          note: "Documents to check",
          value: attention.kyc,
          to: "/merchant/kyc-requests",
          Icon: FiShield,
          highlight: Number(attention.kyc) > 0,
        },
        {
          label: "Open complaints",
          note: "Raised by customers",
          value: openComplaints,
          to: "/payin/complaints",
          Icon: FiAlertCircle,
          highlight: Number(openComplaints) > 0,
        },
      ]
    : [
        {
          label: "Available balance",
          note: "Ready for payouts",
          value: valueOf("Available Balance"),
          to: "/payout/balance",
          Icon: FiPocket,
        },
        {
          label: "Pending settlements",
          note: "On the way to you",
          value: valueOf("Pending Settlements"),
          to: "/payin/settlements",
          Icon: FiClock,
        },
        {
          label: "Refunds",
          note: "Returned to customers",
          value: valueOf("Refund Requests"),
          to: "/payin/refund-callback",
          Icon: FiRefreshCcw,
        },
      ];

  return (
    <section className="dash-home" aria-busy={loading}>
      <h1 className="ui-visually-hidden">{isAdmin ? "Platform overview" : "Business overview"}</h1>

      {!summary && loading ? <DashboardSkeleton /> : null}

      {!summary && !loading ? (
        <div className="dash-card">
          <EmptyState
            Icon={FiAlertCircle}
            title="The dashboard could not be loaded"
            text="Check your connection and try again."
          >
            <button type="button" className="ui-btn ui-btn--primary" onClick={retry}>
              Try again
            </button>
          </EmptyState>
        </div>
      ) : null}

      {summary ? (
        <>
          <div className="dash-grid">
            <section className="dash-hero">
              <div className="dash-hero__copy">
                <h2 className="dash-hero__label">
                  {isAdmin ? "Platform revenue" : "Revenue"}, last 30 days
                </h2>
                <p className="dash-hero__value">{valueOf("Monthly Revenue")}</p>
                <Trend trend={readTrend(stats["Monthly Revenue"])} note="vs previous 30 days" />
                <div className="dash-hero__actions">
                  <Link className="ui-btn dash-hero__btn" to="/payin/transactions">
                    Transactions
                    <FiArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <Link className="ui-btn dash-hero__btn dash-hero__btn--line" to="/payin/sales-report">
                    Sales report
                  </Link>
                </div>
              </div>
              <img className="dash-hero__image" src={cardsImage} alt="" width="1200" height="860" />
            </section>

            <LinkList
              title={isAdmin ? "Needs your attention" : "Your money"}
              subtitle={isAdmin ? "Work waiting for an admin" : "Balance, settlements and refunds"}
              items={links}
            />

            {kpis.map((kpi) => (
              <KpiCard key={kpi.label} {...kpi} />
            ))}

            <Panel
              className="dash-panel--wide"
              title="Revenue and settlements"
              subtitle="Last 6 months"
              legend={[
                { label: "Revenue", color: BLUE },
                { label: "Settlements", color: LIGHT_BLUE, dashed: true },
              ]}
            >
              {hasValues(months, "revenue", "settlements") ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={months} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="dash-revenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={BLUE} stopOpacity={0.28} />
                        <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke={chartTheme.grid} />
                    <XAxis dataKey="name" {...axis} padding={{ left: 12, right: 12 }} dy={6} />
                    <YAxis {...axis} width={52} tickFormatter={compactRupee} />
                    <Tooltip content={<ChartTooltip format={fullRupee} />} cursor={{ stroke: PALE_BLUE }} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke={BLUE}
                      strokeWidth={2.5}
                      fill="url(#dash-revenue)"
                    />
                    <Area
                      type="monotone"
                      dataKey="settlements"
                      name="Settlements"
                      stroke={LIGHT_BLUE}
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      fill="transparent"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState Icon={FiTrendingUp} title="No revenue yet" text="Successful payments will show here." />
              )}
            </Panel>

            <Panel className="dash-panel--side" title="Payment success" subtitle="All successful and failed payments">
              {hasValues(outcome, "value") ? (
                <div className="dash-gauge">
                  <div className="dash-gauge__chart">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={outcome}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={74}
                          outerRadius={94}
                          startAngle={90}
                          endAngle={-270}
                          paddingAngle={successRate > 0 && successRate < 100 ? 3 : 0}
                          cornerRadius={8}
                          stroke="none"
                        >
                          {outcome.map((item) => (
                            <Cell key={item.name} fill={item.name === "Success" ? GREEN : RED} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <p className="dash-gauge__value">
                      <strong>{successRate}%</strong>
                      success rate
                    </p>
                  </div>
                  <ul className="dash-gauge__legend">
                    <li>
                      <i style={{ background: GREEN }} />
                      Successful
                      <strong>{valueOf("Successful Payments")}</strong>
                    </li>
                    <li>
                      <i style={{ background: RED }} />
                      Failed
                      <strong>{valueOf("Failed Payments")}</strong>
                    </li>
                  </ul>
                </div>
              ) : (
                <EmptyState Icon={FiPieChart} title="No payments yet" text="Your success rate will show here." />
              )}
            </Panel>

            <Panel className="dash-panel--third" title="Payment volume" subtitle="Payments per day, last 7 days">
              {hasValues(days, "volume") ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={days} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                    <CartesianGrid vertical={false} stroke={chartTheme.grid} />
                    <XAxis dataKey="day" {...axis} dy={6} />
                    <YAxis {...axis} width={34} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(37, 99, 235, 0.08)" }} />
                    <Bar dataKey="volume" name="Payments" fill={BLUE} radius={[6, 6, 0, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState Icon={FiActivity} title="A quiet week" text="No payments in the last 7 days." />
              )}
            </Panel>

            <Panel className="dash-panel--third" title="Payment methods" subtitle="Share of successful payments">
              {hasValues(methods, "value") ? (
                <ul className="dash-methods">
                  {methods.map((method) => (
                    <li key={method.name}>
                      <MethodName name={method.name} />
                      <strong>{method.value}%</strong>
                      <span className="dash-methods__track">
                        <span style={{ width: `${Math.min(100, method.value)}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState Icon={FiCreditCard} title="No methods yet" text="UPI, cards and wallets will show here." />
              )}
            </Panel>

            <Panel
              className="dash-panel--third"
              title="Settlements"
              subtitle="Last 4 weeks"
              legend={[
                { label: "Settled", color: BLUE },
                { label: "Delayed", color: PALE_BLUE },
              ]}
            >
              {hasValues(settlements, "settled", "delayed") ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={settlements} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                    <CartesianGrid vertical={false} stroke={chartTheme.grid} />
                    <XAxis dataKey="name" {...axis} dy={6} />
                    <YAxis {...axis} width={34} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(37, 99, 235, 0.08)" }} />
                    <Bar dataKey="settled" name="Settled" fill={BLUE} radius={[6, 6, 0, 0]} maxBarSize={22} />
                    <Bar dataKey="delayed" name="Delayed" fill={PALE_BLUE} radius={[6, 6, 0, 0]} maxBarSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState Icon={FiBarChart2} title="No settlements yet" text="Weekly settlements will show here." />
              )}
            </Panel>
          </div>

          {/* Same table as the list pages: rows become cards when the columns no longer fit */}
          <div className="merchant-page">
            <MerchantTable
              title="Recent transactions"
              rows={summary.recentTransactions || NO_ROWS}
              columns={isAdmin ? ADMIN_COLUMNS : MERCHANT_COLUMNS}
              getRowKey={getTransactionKey}
              loading={false}
              errorMessage=""
              empty={TABLE_EMPTY}
              searchPlaceholder="Search transactions"
              searchableKeys={SEARCH_KEYS}
              filterSections={TABLE_FILTERS}
              pageSize={5}
              actions={
                <Link className="dash-view-all" to="/payin/transactions">
                  View all
                  <FiArrowRight size={16} aria-hidden="true" />
                </Link>
              }
            />
          </div>
        </>
      ) : null}
    </section>
  );
}

export default Home;
