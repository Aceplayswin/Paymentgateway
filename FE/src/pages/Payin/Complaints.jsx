import { FiAlertTriangle, FiClock, FiMessageSquare } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayinComplaints } from "../../Api";
import { getUserRole } from "../../utils/authStorage";
import { buildFilterSections } from "../../utils/filterUtils";
import { LeadCell } from "../Merchant/MerchantParts";
import { withStatus } from "./payinFormat";
import { PayinListPage } from "./PayinParts";

const FILTERS = buildFilterSections({
  filterKey: "status",
  filterOptions: [
    { value: "open", label: "Open" },
    { value: "investigating", label: "Investigating" },
    { value: "closed", label: "Closed" },
  ],
});
const SEARCHABLE_KEYS = ["complaintId", "merchant", "issueType", "priority", "status"];

const LEAD_COLUMN = {
  label: "Complaint",
  render: (row) => <LeadCell title={row.issueType || "Complaint"} sub={row.complaintId} Icon={FiMessageSquare} />,
};

function readKpis(rows, total) {
  const open = withStatus(rows, "status", "open", "investigating");
  const investigating = withStatus(rows, "status", "investigating").length;
  const closed = withStatus(rows, "status", "closed").length;

  return [
    {
      label: "Total complaints",
      value: total.toLocaleString("en-IN"),
      Icon: FiMessageSquare,
      note: `${closed || "None"} closed`,
    },
    { label: "Still open", value: open.length, Icon: FiClock, note: `${investigating || "None"} being investigated` },
    {
      label: "Urgent",
      value: withStatus(open, "priority", "high", "critical").length,
      Icon: FiAlertTriangle,
      note: "Open with high priority",
    },
  ];
}

function Complaints() {
  const isAdmin = getUserRole() === "admin";

  return (
    <PayinListPage
      title="Complaints"
      tableTitle="Complaint tracker"
      fetchRows={fetchPayinComplaints}
      readKpis={readKpis}
      idKey="complaintId"
      leadColumn={LEAD_COLUMN}
      columns={[
        ...(isAdmin ? [{ label: "Merchant", render: (row) => row.merchant || "—" }] : []),
        { label: "Priority", render: (row) => <Badge status={row.priority || "Low"} /> },
        { label: "Status", render: (row) => <Badge status={row.status || "Open"} /> },
        { label: "Timeline", render: (row) => row.timeline || "—" },
      ]}
      readDetails={(row) => [
        ...(isAdmin ? [{ label: "Merchant", value: row.merchant }] : []),
        { label: "Transaction", value: row.transactionId },
        { label: "Priority", value: <Badge status={row.priority || "Low"} /> },
        { label: "Status", value: <Badge status={row.status || "Open"} /> },
        { label: "Timeline", value: row.timeline },
      ]}
      empty={{ Icon: FiMessageSquare, title: "No complaints", text: "Customer complaints will show here." }}
      searchPlaceholder="Search complaints"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={FILTERS}
    />
  );
}

export default Complaints;
