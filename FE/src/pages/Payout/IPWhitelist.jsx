import { FiCheckCircle, FiGlobe, FiPlus, FiSlash } from "react-icons/fi";
import Badge from "../../components/Badge";
import { fetchPayoutIpWhitelist } from "../../Api";
import { buildFilterSections } from "../../utils/filterUtils";
import { LeadCell } from "../Merchant/MerchantParts";
import { withStatus } from "../Payin/payinFormat";
import { PayinListPage } from "../Payin/PayinParts";

// Built once: a new list on every render would reset the filters.
const FILTERS = buildFilterSections({
  filterKey: "status",
  filterOptions: [
    { value: "enabled", label: "Enabled" },
    { value: "disabled", label: "Disabled" },
  ],
});
const SEARCHABLE_KEYS = ["ip", "status", "addedDate"];

// The same three buttons as before; they do not do anything yet.
const ACTIONS = (
  <>
    <button type="button" className="outline-btn">
      <FiPlus aria-hidden="true" />
      Add IP
    </button>
    <button type="button" className="outline-btn">
      Delete IP
    </button>
    <button type="button" className="outline-btn">
      Enable / Disable
    </button>
  </>
);

const LEAD_COLUMN = {
  label: "IP address",
  render: (row) => <LeadCell title={row.ip || "IP address"} sub="Payout API access" Icon={FiGlobe} />,
};

function readKpis(rows, total) {
  return [
    { label: "Allowed IPs", value: total.toLocaleString("en-IN"), Icon: FiGlobe, note: "All addresses on the list" },
    {
      label: "Enabled",
      value: withStatus(rows, "status", "enabled").length,
      Icon: FiCheckCircle,
      note: "Can send payout requests",
    },
    {
      label: "Disabled",
      value: withStatus(rows, "status", "disabled").length,
      Icon: FiSlash,
      note: "Requests are refused",
    },
  ];
}

function IPWhitelist() {
  return (
    <PayinListPage
      title="IP whitelist"
      tableTitle="Allowed IP addresses"
      fetchRows={fetchPayoutIpWhitelist}
      readKpis={readKpis}
      idKey="ip"
      leadColumn={LEAD_COLUMN}
      columns={[
        { label: "Status", render: (row) => <Badge status={row.status || "Disabled"} /> },
        { label: "Added", render: (row) => row.addedDate || "—" },
      ]}
      readDetails={(row) => [
        { label: "Status", value: <Badge status={row.status || "Disabled"} /> },
        { label: "Added", value: row.addedDate },
      ]}
      empty={{ Icon: FiGlobe, title: "No IP addresses yet", text: "Addresses allowed to call the payout API will show here." }}
      searchPlaceholder="Search IP addresses"
      searchableKeys={SEARCHABLE_KEYS}
      filterSections={FILTERS}
      actions={ACTIONS}
    />
  );
}

export default IPWhitelist;
