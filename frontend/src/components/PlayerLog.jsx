import "./PlayerLog.css";
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import LogFilters from "./LogFilters.jsx";
import LogEntry from "./LogEntry.jsx";
import Pagination from "./Pagination.jsx";
import useBodySport from "../useBodySport.js";
import usePageTitle from "../usePageTitle.js";
import { SPORTS, RESULTS } from "../logOptions.js";

const dayStart = (d) => new Date(`${d}T00:00`).toISOString();
const dayEnd = (d) => new Date(`${d}T23:59:59.999`).toISOString();
const isDay = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(`${d}T00:00`));
const toParams = (filters, page) =>
  Object.fromEntries(
    Object.entries({ ...filters, page: page > 1 ? String(page) : "" }).filter(
      ([, v]) => v,
    ),
  );

function PlayerLog() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [reloads, setReloads] = useState(0);
  const [notice, setNotice] = useState(() => ({
    text: location.state?.message ?? "",
    focus: false,
  }));
  const noticeRef = useRef(null);
  const [list, setList] = useState({
    key: null,
    items: [],
    totalPages: 0,
    errors: [],
  });

  const get = (k, ok) => {
    const v = params.get(k) ?? "";
    return ok(v) ? v : "";
  };
  const filters = {
    sport: get("sport", (v) => SPORTS.includes(v)),
    result: get("result", (v) => RESULTS.includes(v)),
    from: get("from", isDay),
    to: get("to", isDay),
  };
  const rawPage = params.get("page") ?? "";
  const page = /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) : 1;
  const query = new URLSearchParams(
    Object.entries({
      sport: filters.sport,
      result: filters.result,
      from: filters.from && dayStart(filters.from),
      to: filters.to && dayEnd(filters.to),
      page: String(page),
    }).filter(([, v]) => v),
  ).toString();
  const reqKey = `${query}#${reloads}`;
  const incoming = location.state?.message;
  useBodySport(filters.sport);
  usePageTitle("Player Log");

  useEffect(() => {
    if (incoming) navigate({ search: location.search }, { replace: true });
  }, [incoming, location.search, navigate]);

  useEffect(() => {
    if (notice.focus) noticeRef.current?.focus();
  }, [notice]);

  useEffect(() => {
    let ignore = false;
    const fail = (errors) =>
      setList({ key: reqKey, items: [], totalPages: 0, errors });
    async function load() {
      try {
        const res = await fetch(`/api/playerLogs?${query}`);
        const data = await res.json().catch(() => ({}));
        if (ignore) return;
        if (!res.ok)
          return fail(
            data.errors ?? [data.error ?? "Couldn't load your log. Try again."],
          );
        if (!data.items.length && page > 1)
          return setParams(
            (prev) => {
              prev.set("page", String(page - 1));
              return prev;
            },
            { replace: true },
          );
        setList({
          key: reqKey,
          items: data.items,
          totalPages: data.totalPages,
          errors: [],
        });
      } catch {
        if (!ignore) fail(["Couldn't reach the server. Try again."]);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [reqKey, query, page, setParams]);

  const loading = list.key !== reqKey;
  const { items, totalPages, errors } = list;
  const filtered = Object.values(filters).some(Boolean);
  const clearNotice = () => setNotice({ text: "", focus: false });

  function changeFilters(next) {
    setParams(toParams(next, 1), { replace: true });
    clearNotice();
  }

  function changePage(p) {
    setParams(toParams(filters, p));
    clearNotice();
    window.scrollTo(0, 0);
  }

  function deleted() {
    setNotice({ text: "Entry deleted.", focus: true });
    setReloads((n) => n + 1);
  }

  return (
    <div className="player-log">
      <h1>Player Log</h1>
      <p>Every game you log is private to you.</p>
      <div role="status">
        {notice.text && (
          <p className="notice" tabIndex={-1} ref={noticeRef}>
            {notice.text}
          </p>
        )}
      </div>
      <p className="player-log-links">
        <Link
          to="/log/new"
          state={{ back: location.search }}
          className="btn-primary"
        >
          Add an entry
        </Link>
        <Link to="/log/stats">See my stats</Link>
      </p>

      <LogFilters filters={filters} onChange={changeFilters} />

      {loading && <p role="status">Loading…</p>}
      {errors.length > 0 && (
        <div className="alert" role="alert">
          <ul>
            {errors.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      {!loading && !errors.length && !items.length && (
        <p>
          {filtered
            ? "No entries match these filters."
            : "No entries yet. Log your first game."}
        </p>
      )}
      {items.length > 0 && (
        <ul className="player-log-list" aria-busy={loading}>
          {items.map((e) => (
            <li key={e._id}>
              <LogEntry entry={e} onDelete={deleted} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={changePage}
      />
    </div>
  );
}

PlayerLog.propTypes = {};

export default PlayerLog;
