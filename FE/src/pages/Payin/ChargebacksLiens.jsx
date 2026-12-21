import { FiAlertTriangle, FiClock, FiShield } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayinChargebacksLiens } from "../../Api";
import { buildFilterSections } from "../../utils/filterUtils";
import { LeadCell } from "../Merchant/MerchantParts";
import { withStatus } from "./payinFormat";
import { PayinListPage } from "./PayinParts";

const FILTERS = buildFilterSections({
  filterKey: "priority",
  filterOptions: [
    { value: "critical", label: "Critical" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ],
});
const SEARCHABLE_KEYS = ["disputeId", "transactionId", "reason", "status", "priority"];

const LEAD_COLUMN = {
  label: "Dispute",
  render: (row) => <LeadCell title={row.reason || "Dispute"} sub={row.disputeId} Icon={FiShield} />,
};

const COLUMNS = [
  { label: "Transaction", render: (row) => row.transactionId || "—" },
  { label: "Status", render: (row) => <Badge status={row.status || "Open"} /> },
  { label: "Priority", render: (row) => <Badge status={row.priority || "Low"} /> },
  { label: "Notes", render: (row) => row.notes || "—" },
];

function readKpis(rows, total) {
  const open = withStatus(rows, "status", "open", "pending", "investigating");
  const investigating = withStatus(rows, "status", "investigating").length;

  return [
    { label: "Total disputes", value: total.toLocaleString("en-IN"), Icon: FiShield, note: "Chargebacks and liens" },
    { label: "Still open", value: open.length, Icon: FiClock, note: `${investigating || "None"} being investigated` },
    {
      label: "Urgent",
      value: withStatus(open, "priority", "high", "critical").length,
      Icon: FiAlertTriangle,
      note: "Open with high priority",
    },
  ];
}

const readDetails = (row) => [
  { label: "Transaction", value: row.transactionId },
  { label: "Status", value: <Badge status={row.status || "Open"} /> },
  { label: "Priority", value: <Badge status={row.priority || "Low"} /> },
  { label: "Notes", value: row.notes },
];

function ChargebacksLiens() {
  return (
    <PayinListPage
      title="Chargebacks and liens"
      tableTitle="Dispute queue"
      fetchRows={fetchPayinChargebacksLiens}
      readKpis={readKpis}
      idKey="disputeId"
      leadColumn={LEAD_COLUMN}
      columns={COLUMNS}
      readDetails={readDetails}
      empty={{ Icon: FiShield, title: "No disputes", text: "Chargebacks and liens will show here." }}
      searchPlaceholder="Search disputes"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={FILTERS}
    />
  );
}

export default ChargebacksLiens;
