import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiAlertCircle, FiCheck, FiEye, FiX } from "react-icons/fi";
import Pagination from "../../components/Pagination";
import TableToolbar from "../../components/TableToolbar";
import { EmptyState, KpiCard } from "../Dashboard/DashboardParts";
import { formatName } from "./merchantFormat";
import "../../styles/dashboard-home.css";
import "../../styles/merchant-pages.css";

// Shared frame of the list pages: three number cards, then the table.
export function MerchantPage({ title, loading, kpis, children }) {
  return (
    <section className="dash-home merchant-page" aria-busy={loading}>
      <h1 className="ui-visually-hidden">{title}</h1>

      <div className="dash-grid">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      {children}
    </section>
  );
}

// First cell of a row, and the heading of the row card on small screens.
// Shows the icon, or the first letter when there is no icon.
export function LeadCell({ title, sub, Icon }) {
  return (
    <span className="merchant-cell">
      <span className="merchant-cell__avatar" aria-hidden="true">
        {Icon ? <Icon size={18} /> : String(title).charAt(0).toUpperCase()}
      </span>
      <span className="merchant-cell__copy">
        <strong>{title}</strong>
        {sub ? <small>{sub}</small> : null}
      </span>
    </span>
  );
}

export function MerchantCell({ merchant }) {
  return <LeadCell title={formatName(merchant)} sub={merchant.email} />;
}

export function TwoLines({ main, sub }) {
  return (
    <span className="merchant-lines">
      <span>{main}</span>
      {sub ? <small>{sub}</small> : null}
    </span>
  );
}

export function ViewButton({ name, onView }) {
  return (
    <button type="button" className="merchant-btn" aria-label={`View details of ${name}`} onClick={onView}>
      <FiEye size={16} aria-hidden="true" />
      View
    </button>
  );
}

// Details window. "items" is a list of { label, value }.
export function DetailsDialog({ label, header, items, onClose }) {
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return createPortal(
    <div className="admin-detail-modal" role="dialog" aria-modal="true" aria-label={label}>
      <div className="admin-detail-modal__card merchant-details">
        <header className="merchant-details__head">
          {header}
          <button type="button" className="ui-icon-btn" onClick={onClose} aria-label="Close details" autoFocus>
            <FiX size={20} aria-hidden="true" />
          </button>
        </header>
        <dl className="merchant-details__list">
          {items.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value || "—"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>,
    document.querySelector(".dashboard-shell") || document.body,
  );
}

export function RowActions({ name, onView, onApprove, onReject, disabled }) {
  return (
    <div className="merchant-row-actions">
      <ViewButton name={name} onView={onView} />
      <button
        type="button"
        className="merchant-btn merchant-btn--approve"
        aria-label={`Approve ${name}`}
        onClick={onApprove}
        disabled={disabled}
      >
        <FiCheck size={16} aria-hidden="true" />
        Approve
      </button>
      <button
        type="button"
        className="merchant-btn merchant-btn--reject"
        aria-label={`Reject ${name}`}
        onClick={onReject}
        disabled={disabled}
      >
        <FiX size={16} aria-hidden="true" />
        Reject
      </button>
    </div>
  );
}

const getMerchantKey = (row) => `${row.merchantId}-${row.email}`;
const NO_RESULT = { source: null, rows: [] };

export function MerchantTable({
  title,
  rows,
  columns,
  loading,
  errorMessage,
  onRetry,
  empty,
  searchPlaceholder,
  searchableKeys,
  filterSections,
  pageSize = 8,
  getRowKey = getMerchantKey,
  total = 0,
  actions = null,
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(NO_RESULT);

  const handleFilteredRowsChange = useCallback(
    (nextRows) => {
      setResult({ source: rows, rows: nextRows });
      setPage(1);
    },
    [rows],
  );

  // The toolbar filters after each load. Until then the skeleton stays, so nothing flashes.
  const waiting = (loading && !rows.length) || (!errorMessage && result.source !== rows);
  const visibleRows = result.rows;
  const totalPages = Math.max(1, Math.ceil(visibleRows.length / pageSize));
  const pagedRows = visibleRows.slice((page - 1) * pageSize, page * pageSize);

  let content;
  if (waiting) {
    content = (
      <div className="merchant-loading" role="status" aria-label="Loading">
        {[0, 1, 2, 3].map((row) => (
          <span key={row} className="dash-skeleton" />
        ))}
      </div>
    );
  } else if (errorMessage) {
    content = (
      <EmptyState Icon={FiAlertCircle} title={errorMessage} text="Check your connection and try again.">
        <button type="button" className="ui-btn ui-btn--primary" onClick={onRetry}>
          Try again
        </button>
      </EmptyState>
    );
  } else if (!visibleRows.length) {
    content = rows.length ? (
      <EmptyState Icon={empty.Icon} title="Nothing matches" text="Try another search or clear the filters." />
    ) : (
      <EmptyState {...empty} />
    );
  } else {
    content = (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.label}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((row) => (
              <tr key={getRowKey(row)}>
                {columns.map((column) => (
                  <td key={column.label} data-label={column.label}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const count = `${visibleRows.length} ${visibleRows.length === 1 ? "record" : "records"}`;
  // "total" is how many records exist. It is only shown when the page holds fewer than that.
  const countText =
    total > rows.length && visibleRows.length === rows.length
      ? `Latest ${rows.length} of ${total.toLocaleString("en-IN")} records`
      : count;

  return (
    <TableToolbar
      title={title}
      subtitle={waiting || errorMessage ? "" : countText}
      searchValue={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
      searchPlaceholder={searchPlaceholder}
      filterSections={filterSections}
      rows={rows}
      searchableKeys={searchableKeys}
      onFilteredRowsChange={handleFilteredRowsChange}
      actions={actions}
    >
      {content}
      {!waiting && !errorMessage ? (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      ) : null}
    </TableToolbar>
  );
}
