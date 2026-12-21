import { useCallback, useEffect, useState } from "react";
import { FiAlertCircle, FiClock, FiUserCheck, FiUserPlus } from "react-icons/fi";
import Badge from "../../components/Badge";
import { useAdminNotifications } from "../../context/AdminNotificationContext";
import {
  approveMerchant,
  fetchPendingMerchantRequests,
  rejectMerchant,
} from "../../services/merchantAdmin";
import { newRequestFilterSections } from "../../utils/filterPresets";
import { approveMerchantAccount } from "../../utils/onboardingStorage";
import {
  clearDismissedNotification,
  dismissAdminNotification,
  NOTIFICATION_TYPES,
} from "../../utils/notificationStorage";
import {
  closeSweetAlert,
  confirmApproveMerchant,
  confirmRejectMerchant,
  showActionLoading,
  showActionSuccess,
} from "../../utils/sweetAlert";
import { showServerErrorToast } from "../../utils/toast";
import { formatDate, formatDateTime, formatName, formatStatus, summariseQueue, timeAgo } from "./merchantFormat";
import { DetailsDialog, MerchantCell, MerchantPage, MerchantTable, RowActions, TwoLines } from "./MerchantParts";

const NEW_REQUEST_SEARCHABLE_KEYS = ["merchantCode", "firstName", "lastName", "username", "email", "phoneNumber"];

const getRequestDate = (row) => row.approvalRequestedAt || row.createdAt;

function NewRequest() {
  const { refresh: refreshNotifications } = useAdminNotifications();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetchPendingMerchantRequests();
      setRows(response.data?.pendingRequests || []);
    } catch (error) {
      setRows([]);
      setErrorMessage(error.data?.message || "Unable to load merchant requests.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const closeDetails = useCallback(() => setSelectedMerchant(null), []);

  const handleApprove = async (row) => {
    if (actionLoading) {
      return;
    }

    const merchantName = formatName(row);
    const confirmed = await confirmApproveMerchant(merchantName);

    if (!confirmed) {
      return;
    }

    setActionLoading(true);
    showActionLoading("Approving merchant...");

    try {
      const response = await approveMerchant(row.merchantId);
      approveMerchantAccount(row.email);
      dismissAdminNotification(`${NOTIFICATION_TYPES.MERCHANT_REQUEST}-${row.email}`);
      closeSweetAlert();
      await showActionSuccess("Merchant Approved", response.message || "Merchant approved successfully.");
      await loadRequests();
      refreshNotifications();
    } catch (error) {
      closeSweetAlert();
      showServerErrorToast(error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (row) => {
    if (actionLoading) {
      return;
    }

    const merchantName = formatName(row);
    const { confirmed, reason } = await confirmRejectMerchant(merchantName);

    if (!confirmed) {
      return;
    }

    setActionLoading(true);
    showActionLoading("Rejecting merchant...");

    try {
      const response = await rejectMerchant(row.merchantId, reason);
      const notificationId = `${NOTIFICATION_TYPES.MERCHANT_REQUEST}-${row.email}`;
      dismissAdminNotification(notificationId);
      clearDismissedNotification(notificationId);
      closeSweetAlert();
      await showActionSuccess("Merchant Rejected", response.message || "Merchant rejected successfully.");
      await loadRequests();
      refreshNotifications();
    } catch (error) {
      closeSweetAlert();
      showServerErrorToast(error);
    } finally {
      setActionLoading(false);
    }
  };

  const queue = summariseQueue(rows, getRequestDate);
  const ready = rows.length > 0 || (!loading && !errorMessage);

  const columns = [
    { label: "Merchant", render: (row) => <MerchantCell merchant={row} /> },
    { label: "Account", render: (row) => <TwoLines main={row.merchantCode} sub={row.username} /> },
    { label: "Phone", render: (row) => row.phoneNumber || "—" },
    {
      label: "Requested",
      render: (row) => <TwoLines main={formatDate(getRequestDate(row))} sub={timeAgo(getRequestDate(row))} />,
    },
    { label: "Status", render: (row) => <Badge status={formatStatus(row.approvalStatus)} /> },
    {
      label: "Actions",
      render: (row) => (
        <RowActions
          name={formatName(row)}
          onView={() => setSelectedMerchant(row)}
          onApprove={() => handleApprove(row)}
          onReject={() => handleReject(row)}
          disabled={actionLoading}
        />
      ),
    },
  ];

  return (
    <MerchantPage
      title="New requests"
      loading={loading}
      kpis={[
        {
          label: "Waiting for approval",
          value: ready ? queue.total : "–",
          Icon: FiClock,
          note: ready ? queue.oldestText : loading ? "Loading requests" : "Could not load",
        },
        { label: "New this week", value: ready ? queue.recent : "–", Icon: FiUserPlus, note: "Requested in the last 7 days" },
        { label: "Waiting too long", value: ready ? queue.late : "–", Icon: FiAlertCircle, note: "3 days or more" },
      ]}
    >
      <MerchantTable
        title="Pending requests"
        rows={rows}
        columns={columns}
        loading={loading}
        errorMessage={errorMessage}
        onRetry={loadRequests}
        empty={{ Icon: FiUserCheck, title: "All done", text: "No merchant is waiting for approval." }}
        searchPlaceholder="Search requests"
        searchableKeys={NEW_REQUEST_SEARCHABLE_KEYS}
        filterSections={newRequestFilterSections}
      />

      {selectedMerchant ? (
        <DetailsDialog
          label="Merchant details"
          header={<MerchantCell merchant={selectedMerchant} />}
          onClose={closeDetails}
          items={[
            { label: "Merchant code", value: selectedMerchant.merchantCode },
            { label: "Username", value: selectedMerchant.username },
            { label: "Phone", value: selectedMerchant.phoneNumber },
            { label: "Requested", value: formatDateTime(getRequestDate(selectedMerchant)) },
            { label: "Status", value: <Badge status={formatStatus(selectedMerchant.approvalStatus)} /> },
          ]}
        />
      ) : null}
    </MerchantPage>
  );
}

export default NewRequest;
