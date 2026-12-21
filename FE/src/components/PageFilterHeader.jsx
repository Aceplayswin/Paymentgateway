import { useMemo, useState } from "react";
import { FiFilter } from "react-icons/fi";
import FilterLayout from "./FilterLayout";
import FilterPanel from "./FilterPanel";
import { countActiveFilters, createEmptyFilters } from "../utils/filterUtils";

// Filter panel for a page. The page has no title row, so it receives the Filter button
// as an argument and puts it in one of its cards.
function PageFilterHeader({ title, filterSections = [], onApplyFilters, children }) {
  const emptyFilters = useMemo(() => createEmptyFilters(filterSections), [filterSections]);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [draftFilters, setDraftFilters] = useState(emptyFilters);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [panelVisible, setPanelVisible] = useState(false);

  const activeFilterCount = useMemo(
    () => countActiveFilters(appliedFilters, filterSections),
    [appliedFilters, filterSections],
  );

  const openFilterPanel = () => {
    setDraftFilters(appliedFilters);
    setFilterPanelOpen(true);
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    onApplyFilters?.(draftFilters);
    setFilterPanelOpen(false);
  };

  const handleClearFilters = () => {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    onApplyFilters?.(emptyFilters);
  };

  if (!filterSections.length) {
    return (
      <>
        {title ? <h1 className="ui-visually-hidden">{title}</h1> : null}
        {children(null)}
      </>
    );
  }

  const filterButton = (
    <button type="button" className="filter-btn filter-btn--header" onClick={openFilterPanel}>
      <FiFilter />
      Filter
      {activeFilterCount ? <span className="filter-btn__count">{activeFilterCount}</span> : null}
    </button>
  );

  return (
    <FilterLayout
      panelVisible={panelVisible}
      panel={
        <FilterPanel
          docked
          open={filterPanelOpen}
          onClose={() => setFilterPanelOpen(false)}
          onVisibilityChange={setPanelVisible}
          sections={filterSections}
          draftFilters={draftFilters}
          onDraftChange={setDraftFilters}
          onApply={handleApplyFilters}
          onClearAll={handleClearFilters}
        />
      }
    >
      {title ? <h1 className="ui-visually-hidden">{title}</h1> : null}
      <div className="page-stack">{children(filterButton)}</div>
    </FilterLayout>
  );
}

export default PageFilterHeader;
