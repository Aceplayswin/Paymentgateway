import { FiCheckCircle, FiSend, FiXCircle } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayoutTransactions } from "../../Api";
import { getUserRole } from "../../utils/authStorage";
import { buildFilterSections } from "../../utils/filterUtils";
import { LeadCell } from "../Merchant/MerchantParts";
import { plural, sumAmounts, withStatus } from "../Payin/payinFormat";
import { toRupee } from "../Dashboard/dashboardFormat";
import { DateLines, Money, PayinListPage } from "../Payin/PayinParts";

const STATUS_OPTIONS = [
  { value: "processed", label: "Processed" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "failed", label: "Failed" },
];

// Built once: a new list on every render would reset the filters.
const MERCHANT_FILTERS = buildFilterSections({ filterKey: "status", filterOptions: STATUS_OPTIONS });
const ADMIN_FILTERS = buildFilterSections({
  filterKey: "status",
  filterOptions: STATUS_OPTIONS,
  extraSections: [
    {
      id: "merchant",
      label: "Merchant",
      type: "select-text",
      field: "merchant",
      operators: [
        { value: "contains", label: "Contains" },
        { value: "equals", label: "Equals" },
      ],
      placeholder: "Type merchant",
    },
  ],
});
const SEARCHABLE_KEYS = ["payoutId", "beneficiaryName", "bankDetails", "status", "merchant"];

const LEAD_COLUMN = {
  label: "Beneficiary",
  render: (row) => <LeadCell title={row.beneficiaryName || "Beneficiary"} sub={row.payoutId} />,
};


function readKpis(rows, total) {
  const processed = withStatus(rows, "status", "processed");
  const waiting = withStatus(rows, "status", "pending", "processing").length;

  return [
    { label: "Total payouts", value: total.toLocaleString("en-IN"), Icon: FiSend, note: "All payouts so far" },
    {
      label: "Paid out",
      value: sumAmounts(processed, "amount"),
      Icon: FiCheckCircle,
      note: plural(processed.length, "processed payout"),
    },
    {
      label: "Failed payouts",
      value: withStatus(rows, "status", "failed").length,
      Icon: FiXCircle,
      note: `${waiting || "None"} pending`,
    },
  ];
}

function Transactions() {
  const isAdmin = getUserRole() === "admin";

  return (
    <PayinListPage
      title="Payout transactions"
      tableTitle={isAdmin ? "Platform payouts" : "Payouts"}
      fetchRows={fetchPayoutTransactions}
      readKpis={readKpis}
      idKey="payoutId"
      leadColumn={LEAD_COLUMN}
      columns={[
        ...(isAdmin ? [{ label: "Merchant", render: (row) => row.merchant || "—" }] : []),
        { label: "Bank details", render: (row) => row.bankDetails || "—" },
        { label: "Amount", render: (row) => <Money value={row.amount} /> },
        { label: "Status", render: (row) => <Badge status={row.status || "Pending"} /> },
        { label: "Date", render: (row) => <DateLines value={row.timestamp} /> },
      ]}
      readDetails={(row) => [
        ...(isAdmin ? [{ label: "Merchant", value: row.merchant }] : []),
        { label: "Bank details", value: row.bankDetails },
        { label: "Amount", value: toRupee(row.amount) },
        { label: "Date", value: row.timestamp },
        { label: "Status", value: <Badge status={row.status || "Pending"} /> },
      ]}
      empty={{ Icon: FiSend, title: "No payouts yet", text: "Payouts sent to beneficiaries will show here." }}
      searchPlaceholder="Search payouts"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={isAdmin ? ADMIN_FILTERS : MERCHANT_FILTERS}
    />
  );
}

export default Transactions;
