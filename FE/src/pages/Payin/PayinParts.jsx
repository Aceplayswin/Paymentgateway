import { useCallback, useEffect, useState } from "react";
import { FiDownload } from "react-icons/fi";
import { showServerErrorToast } from "../../utils/toast";
import { toRupee } from "../Dashboard/dashboardFormat";
import { DetailsDialog, MerchantPage, MerchantTable, TwoLines, ViewButton } from "../Merchant/MerchantParts";
import { splitDateTime } from "./payinFormat";

// The most rows the API returns in one call.
const ROW_LIMIT = 100;

const EXPORT_BUTTON = (
  <button type="button" className="outline-btn">
    <FiDownload aria-hidden="true" />
    Export
  </button>
);

export function Money({ value }) {
  return <strong className="dash-amount">{toRupee(value)}</strong>;
}

export function DateLines({ value }) {
  const { date, time } = splitDateTime(value);
  return <TwoLines main={date} sub={time} />;
}

/* One layout for the five payin lists: three number cards, then the table.
   "readKpis" gets the loaded rows and the number of records that exist.
   "leadColumn" is the first cell of a row and the heading of its details window.
   "actions" are the buttons in the table bar; Export when left out. */
export function PayinListPage({
  title,
  tableTitle,
  fetchRows,
  readKpis,
  idKey,
  leadColumn,
  columns,
  readDetails,
  empty,
  searchPlaceholder,
  searchableKeys,
  filterSections,
  actions = EXPORT_BUTTON,
}) {
  const [{ rows, total }, setList] = useState({ rows: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedRow, setSelectedRow] = useState(null);

  const loadRows = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetchRows({ limit: ROW_LIMIT });
      const list = Array.isArray(response.data) ? response.data : [];
      setList({ rows: list, total: response.pagination?.total ?? list.length });
    } catch (error) {
      setList({ rows: [], total: 0 });
      setErrorMessage(error.data?.message || `Unable to load ${title.toLowerCase()}.`);
      showServerErrorToast(error);
    } finally {
      setLoading(false);
    }
  }, [fetchRows, title]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const closeDetails = useCallback(() => setSelectedRow(null), []);

  const ready = rows.length > 0 || (!loading && !errorMessage);
  const partial = total > rows.length;

  // The first card counts every record. The others only know the loaded rows, so they say so.
  const kpis = readKpis(rows, total).map((kpi, index) => {
    if (!ready) {
      return { ...kpi, value: "–", note: loading ? "Loading" : "Could not load" };
    }
    if (partial) {
      return { ...kpi, note: index ? `In the latest ${rows.length}` : `Latest ${rows.length} shown below` };
    }
    return kpi;
  });

  return (
    <MerchantPage title={title} loading={loading} kpis={kpis}>
      <MerchantTable
        title={tableTitle}
        rows={rows}
        total={total}
        columns={[
          leadColumn,
          ...columns,
          {
            label: "Actions",
            render: (row) => <ViewButton name={row[idKey]} onView={() => setSelectedRow(row)} />,
          },
        ]}
        getRowKey={(row) => row[idKey]}
        loading={loading}
        errorMessage={errorMessage}
        onRetry={loadRows}
        empty={empty}
        searchPlaceholder={searchPlaceholder}
        searchableKeys={searchableKeys}
        filterSections={filterSections}
        actions={actions}
      />

      {selectedRow ? (
        <DetailsDialog
          label={`${title} details`}
          header={leadColumn.render(selectedRow)}
          items={readDetails(selectedRow)}
          onClose={closeDetails}
        />
      ) : null}
    </MerchantPage>
  );
}
