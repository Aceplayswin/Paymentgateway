import { useCallback, useEffect, useState } from "react";
import { FiUserCheck, FiUsers, FiUserX } from "react-icons/fi";
import Badge from "../../components/Badge";
import { merchantDirectoryFilterSections } from "../../utils/filterPresets";
import { fetchAllMerchants } from "../../services/merchantAdmin";
import { showServerErrorToast } from "../../utils/toast";
import { formatDate } from "./merchantFormat";
import { MerchantCell, MerchantPage, MerchantTable, TwoLines } from "./MerchantParts";

const ALL_MERCHANTS_SEARCHABLE_KEYS = [
  "merchantCode",
  "firstName",
  "lastName",
  "username",
  "email",
  "phoneNumber",
  "approvalStatus",
];

function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const KYC_LABELS = { verified: "Verified", submitted: "Under review", rejected: "Rejected" };

function ReviewCell({ merchant }) {
  if (merchant.approvalStatus === "approved") {
    return <TwoLines main={formatDate(merchant.approvedAt)} sub="Approved" />;
  }
  if (merchant.approvalStatus === "rejected") {
    return <TwoLines main={formatDate(merchant.rejectedAt)} sub={merchant.rejectionReason || "Rejected"} />;
  }
  return "Waiting";
}

const COLUMNS = [
  { label: "Merchant", render: (row) => <MerchantCell merchant={row} /> },
  { label: "Account", render: (row) => <TwoLines main={row.merchantCode} sub={row.username} /> },
  { label: "Phone", render: (row) => row.phoneNumber || "—" },
  { label: "Approval", render: (row) => <Badge status={capitalise(row.approvalStatus || "pending")} /> },
  { label: "KYC", render: (row) => <Badge status={KYC_LABELS[row.userKycStatus] || "Not started"} /> },
  { label: "Registered", render: (row) => <span className="merchant-lines">{formatDate(row.createdAt)}</span> },
  { label: "Reviewed", render: (row) => <ReviewCell merchant={row} /> },
];

function AllMerchants() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadMerchants = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetchAllMerchants();
      const d = response.data || {};
      const all = [
        ...(d.approvedMerchants?.merchants || []),
        ...(d.pendingRequests?.requests || []),
        ...(d.rejectedMerchants?.merchants || []),
      ];
      setRows(all);
    } catch (error) {
      setRows([]);
      setErrorMessage(error.data?.message || "Unable to load merchants.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMerchants();
  }, [loadMerchants]);

  const ready = rows.length > 0 || (!loading && !errorMessage);
  const count = (status) => rows.filter((row) => (row.approvalStatus || "pending") === status).length;
  const verified = rows.filter((row) => row.userKycStatus === "verified").length;
  const pending = count("pending");

  return (
    <MerchantPage
      title="All merchants"
      loading={loading}
      kpis={[
        {
          label: "Registered merchants",
          value: ready ? rows.length : "–",
          Icon: FiUsers,
          note: ready ? `${pending || "None"} waiting for approval` : loading ? "Loading merchants" : "Could not load",
        },
        { label: "Approved", value: ready ? count("approved") : "–", Icon: FiUserCheck, note: ready ? `${verified} with KYC verified` : "" },
        { label: "Rejected", value: ready ? count("rejected") : "–", Icon: FiUserX, note: "Accounts not accepted" },
      ]}
    >
      <MerchantTable
        title="Merchant directory"
        rows={rows}
        columns={COLUMNS}
        loading={loading}
        errorMessage={errorMessage}
        onRetry={loadMerchants}
        empty={{ Icon: FiUsers, title: "No merchants yet", text: "New merchants will show here after they sign up." }}
        searchPlaceholder="Search merchants"
        searchableKeys={ALL_MERCHANTS_SEARCHABLE_KEYS}
        filterSections={merchantDirectoryFilterSections}
        pageSize={10}
      />
    </MerchantPage>
  );
}

export default AllMerchants;
