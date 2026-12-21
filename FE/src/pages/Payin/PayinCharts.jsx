import { FiActivity, FiAlertCircle, FiCreditCard, FiTrendingUp } from "react-icons/fi";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useTheme } from "../../context/ThemeProvider";
import { getChartTheme } from "../../utils/chartTheme";
import { ChartTooltip, EmptyState } from "../Dashboard/DashboardParts";
import { compactRupee, fullRupee, hasValues, lastSevenDays } from "../Dashboard/dashboardFormat";
import { readMix } from "./payinFormat";

const BLUE = "#2563eb";

function useChartColours() {
  const { isLight } = useTheme();
  const { axis, grid } = getChartTheme(isLight);
  return { grid, axis: { stroke: axis, tickLine: false, axisLine: false, fontSize: 12 } };
}

// The chart takes the height of its card.
function ChartBox({ children }) {
  return (
    <div className="payin-chart">
      <div>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function LoadingBlock() {
  return <div className="dash-skeleton payin-loading" role="status" aria-label="Loading" />;
}

export function LoadError({ message, onRetry }) {
  return (
    <EmptyState Icon={FiAlertCircle} title={message} text="Check your connection and try again.">
      <button type="button" className="ui-btn ui-btn--primary" onClick={onRetry}>
        Try again
      </button>
    </EmptyState>
  );
}

export function VolumeChart({ volume }) {
  const { axis, grid } = useChartColours();
  const days = lastSevenDays(volume);

  if (!hasValues(days, "volume")) {
    return <EmptyState Icon={FiActivity} title="A quiet week" text="No payments in the last 7 days." />;
  }

  return (
    <ChartBox>
      <BarChart data={days} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={grid} />
        <XAxis dataKey="day" {...axis} dy={6} interval={0} />
        <YAxis {...axis} width={40} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(37, 99, 235, 0.08)" }} />
        <Bar dataKey="volume" name="Payments" fill={BLUE} radius={[8, 8, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ChartBox>
  );
}

export function RevenueChart({ months }) {
  const { axis, grid } = useChartColours();

  if (!hasValues(months, "revenue")) {
    return <EmptyState Icon={FiTrendingUp} title="No revenue yet" text="Successful payments will show here." />;
  }

  return (
    <ChartBox>
      <AreaChart data={months} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="payin-revenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BLUE} stopOpacity={0.28} />
            <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={grid} />
        <XAxis dataKey="name" {...axis} padding={{ left: 12, right: 12 }} dy={6} />
        <YAxis {...axis} width={52} tickFormatter={compactRupee} />
        <Tooltip content={<ChartTooltip format={fullRupee} />} cursor={{ stroke: "#93c5fd" }} />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke={BLUE} strokeWidth={2.5} fill="url(#payin-revenue)" />
      </AreaChart>
    </ChartBox>
  );
}

export function PaymentMix({ text }) {
  const mix = readMix(text);

  if (!mix.length) {
    return <EmptyState Icon={FiCreditCard} title="No methods yet" text="UPI and card payments will show here." />;
  }

  return (
    <ul className="dash-methods payin-methods">
      {mix.map((method) => (
        <li key={method.name}>
          {method.name}
          <strong>{method.value}%</strong>
          <span className="dash-methods__track">
            <span style={{ width: `${Math.min(100, method.value)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
