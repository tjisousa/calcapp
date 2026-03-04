interface DateRange {
  startDate: string;
  endDate: string;
}

interface DateRangeFilterProps {
  onFilter: (range: DateRange) => void;
  startDate: string;
  endDate: string;
}

export default function DateRangeFilter({
  onFilter,
  startDate,
  endDate,
}: DateRangeFilterProps) {
  return (
    <div className="date-range-filter">
      <label htmlFor="filter-start-date">From</label>
      <input
        id="filter-start-date"
        type="date"
        value={startDate}
        onChange={(e) => onFilter({ startDate: e.target.value, endDate })}
      />
      <label htmlFor="filter-end-date">To</label>
      <input
        id="filter-end-date"
        type="date"
        value={endDate}
        onChange={(e) => onFilter({ startDate, endDate: e.target.value })}
      />
      {(startDate || endDate) && (
        <button
          type="button"
          onClick={() => onFilter({ startDate: "", endDate: "" })}
          className="btn"
        >
          Clear
        </button>
      )}
    </div>
  );
}
