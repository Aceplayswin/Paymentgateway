import { FiCheckCircle, FiCreditCard, FiXCircle } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayinTransactions } from "../../Api";
import { getUserRole } from "../../utils/authStorage";
import { getTransactionFilterSections } from "../../utils/filterPresets";
import { toRupee } from "../Dashboard/dashboardFormat";
import { LeadCell } from "../Merchant/MerchantParts";
import { plural, sumAmounts, withStatus } from "./payinFormat";
import { DateLines, Money, PayinListPage } from "./PayinParts";

// Built once: a new list on every render would reset the filters.
const ADMIN_FILTERS = getTransactionFilterSections(true);
const MERCHANT_FILTERS = getTransactionFilterSections(false);
const SEARCHABLE_KEYS = ["transactionId", "orderId", "customer", "merchant", "method", "status"];

const LEAD_COLUMN = {
  label: "Customer",
  render: (row) => <LeadCell title={row.customer || "Customer"} sub={row.transactionId} />,
};

function readKpis(rows, total) {
  const paid = withStatus(rows, "status", "success");
  const pending = withStatus(rows, "status", "pending").length;

  return [
    { label: "Total payments", value: total.toLocaleString("en-IN"), Icon: FiCreditCard, note: "All payments so far" },
    {
      label: "Collected",
      value: sumAmounts(paid, "amount"),
      Icon: FiCheckCircle,
      note: plural(paid.length, "successful payment"),
    },
    {
      label: "Failed payments",
      value: withStatus(rows, "status", "failed").length,
      Icon: FiXCircle,
      note: `${pending || "None"} pending`,
    },
  ];
}

function Transactions() {
  const isAdmin = getUserRole() === "admin";

  return (
    <PayinListPage
      title="Payin transactions"
      tableTitle={isAdmin ? "Platform payments" : "Payments"}
      fetchRows={fetchPayinTransactions}
      readKpis={readKpis}
      idKey="transactionId"
      leadColumn={LEAD_COLUMN}
      columns={[
        { label: "Order", render: (row) => row.orderId || "—" },
        ...(isAdmin ? [{ label: "Merchant", render: (row) => row.merchant || "—" }] : []),
        { label: "Amount", render: (row) => <Money value={row.amount} /> },
        { label: "Method", render: (row) => row.method || "—" },
        { label: "Status", render: (row) => <Badge status={row.status || "Pending"} /> },
        { label: "Date", render: (row) => <DateLines value={row.timestamp} /> },
      ]}
      readDetails={(row) => [
        { label: "Order", value: row.orderId },
        ...(isAdmin ? [{ label: "Merchant", value: row.merchant }] : []),
        { label: "Amount", value: toRupee(row.amount) },
        { label: "Method", value: row.method },
        { label: "Date", value: row.timestamp },
        { label: "Status", value: <Badge status={row.status || "Pending"} /> },
      ]}
      empty={{ Icon: FiCreditCard, title: "No payments yet", text: "Payments from customers will show here." }}
      searchPlaceholder="Search payments"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={isAdmin ? ADMIN_FILTERS : MERCHANT_FILTERS}
    />
  );
}

export default Transactions;
