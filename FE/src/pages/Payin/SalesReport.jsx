import { useCallback, useEffect, useState } from "react";
import { FiBarChart2, FiCalendar, FiCreditCard, FiSunrise } from "react-icons/fi";
import PageFilterHeader from "../../components/PageFilterHeader";
import { fetchReportsSales } from "../../Api";
import { reportFilterSections } from "../../utils/filterPresets";
import { showServerErrorToast } from "../../utils/toast";
import { EmptyState, Panel } from "../Dashboard/DashboardParts";
import { toRupee } from "../Dashboard/dashboardFormat";
import { MerchantPage } from "../Merchant/MerchantParts";
import { LoadError, LoadingBlock, PaymentMix, VolumeChart } from "./PayinCharts";
import { readSales } from "./payinFormat";

function SalesReport() {
  const [cards, setCards] = useState([]);
  const [volume, setVolume] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadSalesReport = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetchReportsSales();
      setCards(response.data?.cards || []);
      setVolume(response.data?.chart?.transactionVolume || []);
    } catch (error) {
      setCards([]);
      setVolume([]);
      setErrorMessage(error.data?.message || "Unable to load the sales report.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSalesReport();
  }, [loadSalesReport]);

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

  let volumeContent = <LoadingBlock />;
  let mixContent = <LoadingBlock />;
  if (errorMessage) {
    volumeContent = <LoadError message={errorMessage} onRetry={loadSalesReport} />;
    mixContent = (
      <EmptyState Icon={FiCreditCard} title="Could not load" text="The payment methods are not available now." />
    );
  } else if (!loading) {
    volumeContent = <VolumeChart volume={volume} />;
    mixContent = <PaymentMix text={sales.mix} />;
  }

  return (
    <MerchantPage title="Sales report" loading={loading} kpis={kpis}>
      <PageFilterHeader filterSections={reportFilterSections}>
        {(filterButton) => (
          <div className="dash-grid payin-panels">
            <Panel
              className="dash-panel--wide"
              title="Payment volume"
              subtitle="Payments per day, last 7 days"
              actions={filterButton}
            >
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

export default SalesReport;
