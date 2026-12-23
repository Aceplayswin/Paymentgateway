import { FiArrowDownLeft, FiArrowUpRight, FiBookOpen, FiDownload } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayoutLedger } from "../../Api";
import { getUserRole } from "../../utils/authStorage";
import { buildFilterSections } from "../../utils/filterUtils";
import { toRupee } from "../Dashboard/dashboardFormat";
import { LeadCell } from "../Merchant/MerchantParts";
import { withStatus } from "../Payin/payinFormat";
import { DateLines, Money, PayinListPage } from "../Payin/PayinParts";

// Built once: a new list on every render would reset the filters.
const FILTERS = buildFilterSections({
  filterKey: "type",
  filterOptions: [
    { value: "credit", label: "Credit" },
    { value: "debit", label: "Debit" },
  ],
});
const SEARCHABLE_KEYS = ["entryId", "type", "referenceId", "timestamp", "merchant"];

const DOWNLOAD_BUTTON = (
  <button type="button" className="outline-btn">
    <FiDownload aria-hidden="true" />
    Download Ledger
  </button>
);

const isCredit = (row) => String(row.type).toLowerCase() === "credit";

const LEAD_COLUMN = {
  label: "Entry",
  render: (row) => (
    <LeadCell
      title={row.entryId || "Ledger entry"}
      sub={isCredit(row) ? "Money in" : "Money out"}
      Icon={isCredit(row) ? FiArrowDownLeft : FiArrowUpRight}
    />
  ),
};

function readKpis(rows, total) {
  const credits = withStatus(rows, "type", "credit").length;
  const debits = withStatus(rows, "type", "debit").length;

  return [
    { label: "Ledger entries", value: total.toLocaleString("en-IN"), Icon: FiBookOpen, note: "All entries so far" },
    { label: "Credits", value: credits, Icon: FiArrowDownLeft, note: "Money added to the balance" },
    { label: "Debits", value: debits, Icon: FiArrowUpRight, note: "Money taken from the balance" },
  ];
}

function Ledger() {
  const isAdmin = getUserRole() === "admin";

  return (
    <PayinListPage
      title="Ledger"
      tableTitle="Ledger entries"
      fetchRows={fetchPayoutLedger}
      readKpis={readKpis}
      idKey="entryId"
      leadColumn={LEAD_COLUMN}
      columns={[
        ...(isAdmin ? [{ label: "Merchant", render: (row) => row.merchant || "—" }] : []),
        { label: "Type", render: (row) => <Badge status={row.type || "Debit"} /> },
        { label: "Balance", render: (row) => <Money value={row.balance} /> },
        { label: "Reference", render: (row) => row.referenceId || "—" },
        { label: "Date", render: (row) => <DateLines value={row.timestamp} /> },
      ]}
      readDetails={(row) => [
        ...(isAdmin ? [{ label: "Merchant", value: row.merchant }] : []),
        { label: "Type", value: <Badge status={row.type || "Debit"} /> },
        { label: "Balance after", value: toRupee(row.balance) },
        { label: "Reference", value: row.referenceId },
        { label: "Date", value: row.timestamp },
      ]}
      empty={{ Icon: FiBookOpen, title: "No ledger entries yet", text: "Credits and debits on the payout balance will show here." }}
      searchPlaceholder="Search entries"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={FILTERS}
      actions={DOWNLOAD_BUTTON}
    />
  );
}

export default Ledger;
