import { useCallback, useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import { FiActivity, FiBarChart2, FiCalendar, FiCreditCard, FiPieChart, FiSunrise, FiTrendingUp, FiUsers } from "react-icons/fi";
import PageFilterHeader from "../../components/PageFilterHeader";
import { fetchReportsSummary } from "../../Api";
import { getUserRole } from "../../utils/authStorage";
import { reportFilterSections } from "../../utils/filterPresets";
import { showServerErrorToast } from "../../utils/toast";
import { EmptyState, LinkList, Panel } from "../Dashboard/DashboardParts";
import { lastMonths, toRupee } from "../Dashboard/dashboardFormat";
import { MerchantPage } from "../Merchant/MerchantParts";
import { LoadError, LoadingBlock, PaymentMix, RevenueChart, VolumeChart } from "./PayinCharts";
import { readSales } from "./payinFormat";

const REPORT_LINKS = [
  { label: "Transactions", note: "Every payment and its status", to: "/payin/transactions", Icon: FiCreditCard },
  { label: "Settlements", note: "Money sent to the bank", to: "/payin/settlements", Icon: Landmark },
  { label: "Sales", note: "Sales and payment methods", to: "/payin/sales-report", Icon: FiTrendingUp },
];
const ADMIN_LINKS = [
  ...REPORT_LINKS,
  { label: "Merchants", note: "Accounts, approval and KYC", to: "/merchant/all", Icon: FiUsers },
];
const MERCHANT_LINKS = [
  ...REPORT_LINKS,
  { label: "Summary", note: "Success rate and latest payments", to: "/payin/summary", Icon: FiPieChart },
];

const NO_DATA = { cards: [], volume: [], months: [] };

function Reports() {
  const [{ cards, volume, months }, setReport] = useState(NO_DATA);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadReportsSummary = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data } = await fetchReportsSummary();
      const revenue = (data?.merchant?.chart?.revenueOverview || []).map((row) => ({
        month: row.name,
        amount: row.revenue,
      }));
      setReport({
        cards: data?.sales?.cards || [],
        volume: data?.sales?.chart?.transactionVolume || [],
        months: lastMonths(revenue),
      });
    } catch (error) {
      setReport(NO_DATA);
      setErrorMessage(error.data?.message || "Unable to load the reports.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReportsSummary();
  }, [loadReportsSummary]);

  const sales = readSales(cards);
  const ready = cards.length > 0;
  const kpis = [
    { label: "Sales today", value: sales.today, Icon: FiSunrise, note: "Successful payments" },
    { label: "Weekly sales", value: sales.week, Icon: FiCalendar, note: "Last 7 days" },
    { label: "Monthly sales", value: sales.month, Icon: FiBarChart2, note: "Last 30 days" },
  ].map((kpi) => ({
    ...kpi,
    value: toRupee(kpi.value) || "–",
    note: ready ? kpi.note : loading ? "Loading" : "Could not load",
  }));

  let revenueContent = <LoadingBlock />;
  let volumeContent = <LoadingBlock />;
  let mixContent = <LoadingBlock />;
  if (errorMessage) {
    revenueContent = <LoadError message={errorMessage} onRetry={loadReportsSummary} />;
    volumeContent = <EmptyState Icon={FiActivity} title="Could not load" text="The payment volume is not available now." />;
    mixContent = (
      <EmptyState Icon={FiCreditCard} title="Could not load" text="The payment methods are not available now." />
    );
  } else if (!loading) {
    revenueContent = <RevenueChart months={months} />;
    volumeContent = <VolumeChart volume={volume} />;
    mixContent = <PaymentMix text={sales.mix} />;
  }

  return (
    <MerchantPage title="Reports" loading={loading} kpis={kpis}>
      <PageFilterHeader filterSections={reportFilterSections}>
        {(filterButton) => (
          <div className="dash-grid payin-panels payin-panels--rows">
            <Panel
              className="dash-panel--wide"
              title="Revenue"
              subtitle="Successful payments per month"
              actions={filterButton}
            >
              {revenueContent}
            </Panel>
            <LinkList
              title="All reports"
              subtitle="Open a report for the details"
              items={getUserRole() === "admin" ? ADMIN_LINKS : MERCHANT_LINKS}
            />
            <Panel className="dash-panel--wide" title="Payment volume" subtitle="Payments per day, last 7 days">
              {volumeContent}
            </Panel>
            <Panel className="dash-panel--side" title="Payment methods" subtitle="Share of successful payments">
              {mixContent}
            </Panel>
          </div>
        )}
      </PageFilterHeader>
    </MerchantPage>
  );
}

export default Reports;
