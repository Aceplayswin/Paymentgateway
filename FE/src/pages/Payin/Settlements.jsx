import { Landmark } from "lucide-react";
import { FiCheckCircle, FiClock } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayinSettlements } from "../../Api";
import { getUserRole } from "../../utils/authStorage";
import { buildFilterSections } from "../../utils/filterUtils";
import { toRupee } from "../Dashboard/dashboardFormat";
import { LeadCell, TwoLines } from "../Merchant/MerchantParts";
import { plural, sumAmounts, withStatus } from "./payinFormat";
import { Money, PayinListPage } from "./PayinParts";

const FILTERS = buildFilterSections({
  filterKey: "settlementStatus",
  filterOptions: [
    { value: "settled", label: "Settled" },
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "failed", label: "Failed" },
  ],
});
const SEARCHABLE_KEYS = ["settlementId", "settlementStatus", "settlementDate", "merchant"];

const COLUMNS = [
  { label: "Gross amount", render: (row) => <span className="dash-amount">{toRupee(row.grossAmount)}</span> },
  { label: "Fees", render: (row) => <TwoLines main={toRupee(row.fees)} sub={`+ ${toRupee(row.gst)} GST`} /> },
  { label: "Net settlement", render: (row) => <Money value={row.netSettlement} /> },
  { label: "Status", render: (row) => <Badge status={row.settlementStatus || "Pending"} /> },
  { label: "Date", render: (row) => <span className="dash-amount">{row.settlementDate || "—"}</span> },
];

function readKpis(rows, total) {
  const settled = withStatus(rows, "settlementStatus", "settled");
  const waiting = withStatus(rows, "settlementStatus", "pending", "processing");
  const failed = withStatus(rows, "settlementStatus", "failed").length;

  return [
    {
      label: "Total settlements",
      value: total.toLocaleString("en-IN"),
      Icon: Landmark,
      note: `${failed || "None"} failed`,
    },
    {
      label: "Settled",
      value: sumAmounts(settled, "netSettlement"),
      Icon: FiCheckCircle,
      note: plural(settled.length, "settlement"),
    },
    {
      label: "On the way",
      value: sumAmounts(waiting, "netSettlement"),
      Icon: FiClock,
      note: plural(waiting.length, "settlement"),
    },
  ];
}

const readDetails = (row) => [
  { label: "Gross amount", value: toRupee(row.grossAmount) },
  { label: "Fees", value: toRupee(row.fees) },
  { label: "GST", value: toRupee(row.gst) },
  { label: "Net settlement", value: toRupee(row.netSettlement) },
  { label: "Date", value: row.settlementDate },
  { label: "Status", value: <Badge status={row.settlementStatus || "Pending"} /> },
];

function Settlements() {
  const isAdmin = getUserRole() === "admin";

  return (
    <PayinListPage
      title="Settlements"
      tableTitle="Settlement records"
      fetchRows={fetchPayinSettlements}
      readKpis={readKpis}
      idKey="settlementId"
      leadColumn={{
        label: "Settlement",
        render: (row) => <LeadCell title={row.settlementId} sub={isAdmin ? row.merchant : ""} Icon={Landmark} />,
      }}
      columns={COLUMNS}
      readDetails={readDetails}
      empty={{ Icon: Landmark, title: "No settlements yet", text: "Money sent to the bank will show here." }}
      searchPlaceholder="Search settlements"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={FILTERS}
    />
  );
}

export default Settlements;
