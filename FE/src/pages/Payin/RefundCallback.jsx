import { FiAlertCircle, FiCornerUpLeft, FiRefreshCcw } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchRefundCallbacks } from "../../Api";
import { buildFilterSections } from "../../utils/filterUtils";
import { toRupee } from "../Dashboard/dashboardFormat";
import { LeadCell } from "../Merchant/MerchantParts";
import { plural, sumAmounts, withStatus } from "./payinFormat";
import { DateLines, Money, PayinListPage } from "./PayinParts";

const FILTERS = buildFilterSections({
  filterKey: "status",
  filterOptions: [
    { value: "success", label: "Success" },
    { value: "failed", label: "Failed" },
    { value: "pending", label: "Pending" },
  ],
});
const SEARCHABLE_KEYS = ["refundId", "callbackId", "transactionId", "status"];

const LEAD_COLUMN = {
  label: "Refund",
  render: (row) => <LeadCell title={row.refundId} sub={row.callbackId} Icon={FiRefreshCcw} />,
};

const COLUMNS = [
  { label: "Transaction", render: (row) => row.transactionId || "—" },
  { label: "Amount", render: (row) => <Money value={row.amount} /> },
  { label: "Status", render: (row) => <Badge status={row.status || "Pending"} /> },
  { label: "Date", render: (row) => <DateLines value={row.timestamp} /> },
];

function readKpis(rows, total) {
  const refunded = withStatus(rows, "status", "success");
  const failed = withStatus(rows, "status", "failed").length;
  const pending = withStatus(rows, "status", "pending").length;

  return [
    { label: "Refund callbacks", value: total.toLocaleString("en-IN"), Icon: FiRefreshCcw, note: "All refunds so far" },
    {
      label: "Refunded",
      value: sumAmounts(refunded, "amount"),
      Icon: FiCornerUpLeft,
      note: plural(refunded.length, "completed refund"),
    },
    {
      label: "Need attention",
      value: failed + pending,
      Icon: FiAlertCircle,
      note: failed + pending ? `${failed} failed, ${pending} pending` : "None failed or pending",
    },
  ];
}

const readDetails = (row) => [
  { label: "Transaction", value: row.transactionId },
  { label: "Amount", value: toRupee(row.amount) },
  { label: "Date", value: row.timestamp },
  { label: "Status", value: <Badge status={row.status || "Pending"} /> },
];

function RefundCallback() {
  return (
    <PayinListPage
      title="Refund callbacks"
      tableTitle="Refund callback log"
      fetchRows={fetchRefundCallbacks}
      readKpis={readKpis}
      idKey="refundId"
      leadColumn={LEAD_COLUMN}
      columns={COLUMNS}
      readDetails={readDetails}
      empty={{ Icon: FiRefreshCcw, title: "No refunds yet", text: "Refund callbacks will show here." }}
      searchPlaceholder="Search refunds"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={FILTERS}
    />
  );
}

export default RefundCallback;
