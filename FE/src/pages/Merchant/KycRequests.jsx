import { useCallback, useEffect, useState } from "react";
import { FiAlertCircle, FiFileText, FiShield } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Badge from "../../components/Badge";
import { fetchSubmittedKycRequests, approveMerchantKyc, rejectMerchantKyc } from "../../services/kyc";
import {
  clearDismissedNotification,
  dismissAdminNotification,
  NOTIFICATION_TYPES,
} from "../../utils/notificationStorage";
import {
  closeSweetAlert,
  confirmApproveKyc,
  confirmRejectKyc,
  showActionLoading,
  showActionSuccess,
} from "../../utils/sweetAlert";
import { showServerErrorToast, showServerSuccessToast } from "../../utils/toast";
import { useAdminNotifications } from "../../context/AdminNotificationContext";
import { formatDate, formatName, summariseQueue, timeAgo } from "./merchantFormat";
import { MerchantCell, MerchantPage, MerchantTable, RowActions, TwoLines } from "./MerchantParts";

const KYC_SEARCHABLE_KEYS = ["merchantName", "merchantCode", "email", "phoneNumber", "businessType"];
const getSubmittedDate = (row) => row.submittedAt;

function KycRequests() {
  const navigate = useNavigate();
  const { refresh: refreshNotifications } = useAdminNotifications();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadRows = useCallback(async () => {
    try {
      const response = await fetchSubmittedKycRequests();
      setRows(response?.data?.requests || []);
      setErrorMessage("");
    } catch (error) {
      setRows([]);
      setErrorMessage(error.data?.message || "Unable to load KYC requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRows();
    const handleRefresh = () => loadRows();
    window.addEventListener("storage", handleRefresh);
    window.addEventListener("paygate-notifications-changed", handleRefresh);
    return () => {
      window.removeEventListener("storage", handleRefresh);
      window.removeEventListener("paygate-notifications-changed", handleRefresh);
    };
  }, [loadRows]);

  const handleApprove = async (record) => {
    if (actionLoading) {
      return;
    }

    const merchantName = formatName(record);
    const confirmed = await confirmApproveKyc(merchantName);
    if (!confirmed) {
      return;
    }

    setActionLoading(true);
    showActionLoading("Approving KYC...");

    try {
      await approveMerchantKyc(record.merchantId);
      dismissAdminNotification(`${NOTIFICATION_TYPES.KYC_SUBMITTED}-${record.email}`);
      closeSweetAlert();
      await showActionSuccess("KYC Approved", `${merchantName} is now Fully verified.`);
      showServerSuccessToast("KYC approved successfully.");
      await loadRows();
      refreshNotifications();
    } catch (error) {
      closeSweetAlert();
      showServerErrorToast(error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (record) => {
    if (actionLoading) {
      return;
    }

    const merchantName = formatName(record);
    const { confirmed, reason } = await confirmRejectKyc(merchantName);
    if (!confirmed) {
      return;
    }

    setActionLoading(true);
    showActionLoading("Rejecting KYC...");

    try {
      await rejectMerchantKyc(record.merchantId, reason);
      const notificationId = `${NOTIFICATION_TYPES.KYC_SUBMITTED}-${record.email}`;
      dismissAdminNotification(notificationId);
      clearDismissedNotification(notificationId);
      closeSweetAlert();
      await showActionSuccess("KYC Rejected", `${merchantName} has been asked to resubmit KYC.`);
      await loadRows();
      refreshNotifications();
    } catch (error) {
      closeSweetAlert();
      showServerErrorToast(error);
    } finally {
      setActionLoading(false);
    }
  };

  const refresh = () => {
    setLoading(true);
    loadRows();
  };

  const queue = summariseQueue(rows, getSubmittedDate);
  const ready = rows.length > 0 || (!loading && !errorMessage);

  const columns = [
    { label: "Merchant", render: (row) => <MerchantCell merchant={row} /> },
    { label: "Phone", render: (row) => row.phoneNumber || "—" },
    {
      label: "Business type",
      render: (row) => row.businessType || row.kycData?.business?.businessType || "—",
    },
    {
      label: "Submitted",
      render: (row) => <TwoLines main={formatDate(row.submittedAt)} sub={timeAgo(row.submittedAt)} />,
    },
    { label: "Status", render: () => <Badge status="Pending" /> },
    {
      label: "Actions",
      render: (row) => (
        <RowActions
          name={formatName(row)}
          onView={() => navigate(`/merchant/kyc-review/${encodeURIComponent(row.merchantId)}`)}
          onApprove={() => handleApprove(row)}
          onReject={() => handleReject(row)}
          disabled={actionLoading}
        />
      ),
    },
  ];

  return (
    <MerchantPage
      title="KYC requests"
      loading={loading}
      kpis={[
        {
          label: "KYC waiting for review",
          value: ready ? queue.total : "–",
          Icon: FiShield,
          note: ready ? queue.oldestText : loading ? "Loading submissions" : "Could not load",
        },
        { label: "New this week", value: ready ? queue.recent : "–", Icon: FiFileText, note: "Submitted in the last 7 days" },
        { label: "Waiting too long", value: ready ? queue.late : "–", Icon: FiAlertCircle, note: "3 days or more" },
      ]}
    >
      <MerchantTable
        title="Pending KYC"
        rows={rows}
        columns={columns}
        loading={loading}
        errorMessage={errorMessage}
        onRetry={refresh}
        empty={{ Icon: FiShield, title: "All done", text: "No KYC is waiting for review." }}
        searchPlaceholder="Search KYC requests"
        searchableKeys={KYC_SEARCHABLE_KEYS}
      />
    </MerchantPage>
  );
}

export default KycRequests;
