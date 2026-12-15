import "./GameFilters.css";
import PropTypes from "prop-types";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pad = (n) => String(n).padStart(2, "0");
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const fits = (c, f) =>
  (!f.sport || c.sports.includes(f.sport)) &&
  (!f.neighborhood || c.neighborhood === f.neighborhood);

function GameFilters({ filters, options, showMine, onChange }) {
  const hoods = [...new Set(options.courts.map((c) => c.neighborhood))];
  const courts = options.courts.filter((c) => fits(c, filters));
  const courtHoods = [...new Set(courts.map((c) => c.neighborhood))];

  function change(e) {
    const { name, value, type, checked } = e.target;
    const next = {
      ...filters,
      [name]: type === "checkbox" ? (checked ? "1" : "") : value,
    };
    const c = options.courts.find((x) => x.court === next.court);
    if (c && !fits(c, next)) next.court = "";
    if (next.from && next.to && next.to < next.from) next.to = "";
    onChange(next);
  }

  const clear = () =>
    onChange(Object.fromEntries(Object.keys(filters).map((k) => [k, ""])));

  const select = (name, label, list, show) => (
    <div className="game-filters-field">
      <label htmlFor={`filter-${name}`}>{label}</label>
      <select
        id={`filter-${name}`}
        name={name}
        value={filters[name]}
        onChange={change}
      >
        <option value="">All</option>
        {list.map((v) => (
          <option key={v} value={v}>
            {show(v)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <form
      className="game-filters"
      role="search"
      aria-label="Filter games"
      onSubmit={(e) => e.preventDefault()}
    >
      {select("sport", "Sport", options.sports, cap)}
      {select("neighborhood", "Neighborhood", hoods, (n) => n)}
      <div className="game-filters-field">
        <label htmlFor="filter-court">Court</label>
        <select
          id="filter-court"
          name="court"
          value={filters.court}
          onChange={change}
        >
          <option value="">All</option>
          {courtHoods.map((n) => (
            <optgroup key={n} label={n}>
              {courts
                .filter((c) => c.neighborhood === n)
                .map((c) => (
                  <option key={c.court} value={c.court}>
                    {c.court}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>
      {select("skill", "Skill level", options.skills, cap)}
      <div className="game-filters-field">
        <label htmlFor="filter-from">From</label>
        <input
          id="filter-from"
          name="from"
          type="date"
          min={today()}
          value={filters.from}
          onChange={change}
        />
      </div>
      <div className="game-filters-field">
        <label htmlFor="filter-to">To</label>
        <input
          id="filter-to"
          name="to"
          type="date"
          min={filters.from || today()}
          value={filters.to}
          onChange={change}
        />
      </div>
      {showMine && (
        <div className="game-filters-check">
          <input
            id="filter-mine"
            name="mine"
            type="checkbox"
            checked={filters.mine === "1"}
            onChange={change}
          />
          <label htmlFor="filter-mine">My games (hosting or joined)</label>
        </div>
      )}
      <button type="button" className="btn-secondary" onClick={clear}>
        Clear
      </button>
    </form>
  );
}

GameFilters.propTypes = {
  filters: PropTypes.shape({
    sport: PropTypes.string.isRequired,
    neighborhood: PropTypes.string.isRequired,
    court: PropTypes.string.isRequired,
    skill: PropTypes.string.isRequired,
    from: PropTypes.string.isRequired,
    to: PropTypes.string.isRequired,
    mine: PropTypes.string.isRequired,
  }).isRequired,
  options: PropTypes.shape({
    sports: PropTypes.arrayOf(PropTypes.string).isRequired,
    skills: PropTypes.arrayOf(PropTypes.string).isRequired,
    courts: PropTypes.arrayOf(
      PropTypes.shape({
        court: PropTypes.string.isRequired,
        neighborhood: PropTypes.string.isRequired,
        sports: PropTypes.arrayOf(PropTypes.string).isRequired,
      }),
    ).isRequired,
  }).isRequired,
  showMine: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default GameFilters;
