import { useCallback, useEffect, useState } from "react";
import { FiAlertCircle, FiCheck, FiClock, FiKey, FiLink, FiMinus, FiRefreshCcw, FiShield, FiZap } from "react-icons/fi";
import Badge from "../../components/Badge";
import { listGateways, setGatewayStatus } from "../../services/adminGateway";
import { confirmDeactivateGateway } from "../../utils/sweetAlert";
import { showServerErrorToast, showServerSuccessToast } from "../../utils/toast";
import { EmptyState, Panel } from "../Dashboard/DashboardParts";
import { formatDateTime } from "../Merchant/merchantFormat";
import { MerchantPage } from "../Merchant/MerchantParts";

// Admin gateway control. Acquiring credentials are configured in the server
// environment (.env) — never entered here. The admin only sees which gateways
// are connected and decides which one is active. Merchants and end users never
// learn which processor actually settles their payments; to them it's "Casypay".

const isLive = (gateway) => gateway.environment === "production";

function readMode(gateways) {
  const live = gateways.filter(isLive).length;
  if (!gateways.length) return { value: "–", note: "No active gateway" };
  if (live === gateways.length) return { value: "Live", note: "Real payments" };
  if (!live) return { value: "Test", note: "No real money moves" };
  return { value: "Live and test", note: `${live} of ${gateways.length} live` };
}

function readChecks(gateway) {
  return [
    {
      label: "Keys added",
      done: gateway.connected,
      text: gateway.connected ? "The server has the gateway keys" : "Add the keys to the server",
    },
    {
      label: "Receiving payments",
      done: gateway.connected && gateway.active,
      text: gateway.connected && gateway.active ? "Payments go through this gateway" : "Activate it to take payments",
    },
    {
      label: "Webhook",
      done: gateway.webhookConfigured,
      text: gateway.webhookConfigured ? "Payment updates arrive on their own" : "Add the webhook secret to the server",
    },
    {
      label: "Live mode",
      done: isLive(gateway),
      text: isLive(gateway) ? "Real payments are on" : gateway.connected ? "Test keys are in use" : "Needs live keys",
    },
  ];
}

function GatewayCards({ gateway, locked, busy, onToggle }) {
  const { connected, active, label } = gateway;
  const checks = readChecks(gateway);
  const details = [
    { label: "Key ID", Icon: FiKey, value: gateway.keyId },
    { label: "Mode", Icon: FiShield, value: isLive(gateway) ? "Production (live)" : "Sandbox (test)" },
    {
      label: "Active since",
      Icon: FiClock,
      value: active && gateway.activatedAt ? formatDateTime(gateway.activatedAt) : "",
    },
    { label: "Last changed", Icon: FiRefreshCcw, value: gateway.updatedAt ? formatDateTime(gateway.updatedAt) : "" },
  ];

  let hint = active ? "Payments go through this gateway now." : "Activate this gateway to send payments through it.";
  if (!connected) hint = "The keys are added on the server, not on this page.";
  else if (locked) hint = "At least one gateway must stay active, so this one cannot be turned off.";

  return (
    <div className="dash-grid payin-panels">
      <Panel
        className="dash-panel--wide"
        title={label}
        subtitle={connected ? "Payment gateway" : "Not connected"}
        actions={<Badge status={connected && active ? "Active" : "Disabled"} />}
      >
        <div className="gateway-card">
          {connected ? (
            <dl className="gateway-card__details">
              {details.map(({ label: name, Icon, value }) => (
                <div key={name}>
                  <dt>
                    <span className="dash-links__icon">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    {name}
                  </dt>
                  <dd>{value || "—"}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <EmptyState Icon={FiLink} title="Not connected" text="Add this gateway's keys to the server to use it." />
          )}
          <div className="gateway-card__action">
            <p>{hint}</p>
            <button
              type="button"
              className={`ui-btn ${active ? "ui-btn--secondary" : "ui-btn--primary"}`}
              disabled={!connected || busy || locked}
              onClick={onToggle}
            >
              {busy ? "Working…" : active ? "Deactivate" : "Activate"}
            </button>
          </div>
        </div>
      </Panel>

      <Panel
        className="dash-panel--side"
        title="Setup check"
        subtitle={`${checks.filter((check) => check.done).length} of ${checks.length} done`}
      >
        <ul className="gateway-checks">
          {checks.map((check) => (
            <li key={check.label}>
              <span className={`gateway-checks__icon${check.done ? " gateway-checks__icon--done" : ""}`}>
                {check.done ? <FiCheck size={18} aria-hidden="true" /> : <FiMinus size={18} aria-hidden="true" />}
              </span>
              <span className="merchant-cell__copy">
                <strong>
                  {check.label}
                  <span className="ui-visually-hidden">{check.done ? " (done)" : " (not done)"}</span>
                </strong>
                <small>{check.text}</small>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function AdminGatewayPage() {
  const [gateways, setGateways] = useState([]);
  const [onlyOneConnected, setOnlyOneConnected] = useState(false);
  const [activeCount, setActiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [busyProvider, setBusyProvider] = useState(null);

  const showResult = useCallback((data) => {
    setGateways(data?.gateways || []);
    setOnlyOneConnected(Boolean(data?.onlyOneConnected));
    setActiveCount(data?.activeCount || 0);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await listGateways();
      showResult(res.data);
    } catch (error) {
      setGateways([]);
      setErrorMessage(error.data?.message || "Unable to load the gateways.");
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, [showResult]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (gateway) => {
    const next = gateway.active ? "inactive" : "active";
    if (next === "inactive" && !(await confirmDeactivateGateway(gateway.label))) return;

    setBusyProvider(gateway.gatewayProvider);
    try {
      const res = await setGatewayStatus(gateway.gatewayProvider, next);
      showServerSuccessToast(res.message || `${gateway.label} marked ${next}.`);
      showResult(res.data);
    } catch (error) {
      showServerErrorToast(error);
    } finally {
      setBusyProvider(null);
    }
  };

  // A connected gateway can't be deactivated when it's the only connected one,
  // or when it's the last gateway still active (payments need one acquirer).
  const isLocked = (gateway) => gateway.active && (onlyOneConnected || activeCount <= 1);

  const active = gateways.filter((gateway) => gateway.connected && gateway.active);
  const connected = gateways.filter((gateway) => gateway.connected);
  const withWebhook = connected.filter((gateway) => gateway.webhookConfigured).length;
  const mode = readMode(active);

  const ready = !loading && !errorMessage;
  const kpis = [
    {
      label: "Active gateways",
      value: active.length,
      Icon: FiZap,
      note: active.map((gateway) => gateway.label).join(", ") || "Payments are not possible",
    },
    { label: "Payment mode", value: mode.value, Icon: FiShield, note: mode.note },
    {
      label: "Webhooks",
      value: connected.length ? `${withWebhook} of ${connected.length}` : "–",
      Icon: FiLink,
      note: !connected.length
        ? "No gateway connected"
        : withWebhook === connected.length
          ? "All set up"
          : "Setup not finished",
    },
  ].map((kpi) => (ready ? kpi : { ...kpi, value: "–", note: loading ? "Loading" : "Could not load" }));

  let content;
  if (loading) {
    content = (
      <div className="dash-grid payin-panels" role="status" aria-label="Loading gateways">
        <div className="dash-skeleton dash-skeleton--wide" />
        <div className="dash-skeleton dash-skeleton--side" />
      </div>
    );
  } else if (errorMessage || !gateways.length) {
    content = (
      <div className="dash-card dash-panel">
        {errorMessage ? (
          <EmptyState Icon={FiAlertCircle} title={errorMessage} text="Check your connection and try again.">
            <button type="button" className="ui-btn ui-btn--primary" onClick={load}>
              Try again
            </button>
          </EmptyState>
        ) : (
          <EmptyState Icon={FiLink} title="No gateways" text="Gateways added on the server will show here." />
        )}
      </div>
    );
  } else {
    content = gateways.map((gateway) => (
      <GatewayCards
        key={gateway.gatewayProvider}
        gateway={gateway}
        locked={isLocked(gateway)}
        busy={busyProvider === gateway.gatewayProvider}
        onToggle={() => handleToggle(gateway)}
      />
    ));
  }

  return (
    <MerchantPage title="Gateway" loading={loading} kpis={kpis}>
      {content}
    </MerchantPage>
  );
}

export default AdminGatewayPage;
