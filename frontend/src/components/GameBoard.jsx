import "./GameBoard.css";
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useUser } from "../context/UserContext.jsx";
import GameFilters from "./GameFilters.jsx";
import GameCard from "./GameCard.jsx";
import Pagination from "./Pagination.jsx";
import useBodySport from "../useBodySport.js";
import usePageTitle from "../usePageTitle.js";

const KEYS = ["sport", "neighborhood", "court", "skill", "from", "to", "mine"];
const toParams = (filters, page) =>
  Object.fromEntries(
    Object.entries({ ...filters, page: page > 1 ? String(page) : "" }).filter(
      ([, v]) => v,
    ),
  );

function GameBoard() {
  const { user } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [options, setOptions] = useState(null);
  const [optionsFailed, setOptionsFailed] = useState(false);
  const [reloads, setReloads] = useState(0);
  const [notice, setNotice] = useState(() => ({
    text: location.state?.message ?? "",
    focus: false,
  }));
  const noticeRef = useRef(null);
  const [result, setResult] = useState({
    key: null,
    items: [],
    totalPages: 0,
    errors: [],
  });

  const filters = Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? ""]));
  const rawPage = params.get("page") ?? "";
  const page = /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) : 1;
  const query = new URLSearchParams(
    Object.entries({
      ...filters,
      mine: user ? filters.mine : "",
      page: String(page),
    }).filter(([, v]) => v),
  ).toString();
  const reqKey = `${query}#${reloads}`;
  const incoming = location.state?.message;
  useBodySport(filters.sport);
  usePageTitle("Game Board");

  useEffect(() => {
    if (incoming) navigate({ search: location.search }, { replace: true });
  }, [incoming, location.search, navigate]);

  useEffect(() => {
    if (notice.focus) noticeRef.current?.focus();
  }, [notice]);

  useEffect(() => {
    let ignore = false;
    fetch("/api/games/options")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((o) => !ignore && setOptions(o))
      .catch(() => !ignore && setOptionsFailed(true));
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    const fail = (errors) =>
      setResult({ key: reqKey, items: [], totalPages: 0, errors });
    async function load() {
      try {
        const res = await fetch(`/api/games?${query}`);
        const data = await res.json().catch(() => ({}));
        if (ignore) return;
        if (!res.ok)
          return fail(
            data.errors ?? [data.error ?? "Couldn't load games. Try again."],
          );
        if (!data.items.length && page > 1)
          return setParams(
            (prev) => {
              prev.set("page", String(page - 1));
              return prev;
            },
            { replace: true },
          );
        setResult({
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

  const loading = result.key !== reqKey;
  const { items, totalPages, errors } = result;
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
    setNotice({ text: "Game deleted.", focus: true });
    setReloads((n) => n + 1);
  }

  return (
    <div className="game-board">
      <h1>Game Board</h1>
      <p>Find a pickup game near you, or post your own.</p>
      <div role="status">
        {notice.text && (
          <p className="notice" tabIndex={-1} ref={noticeRef}>
            {notice.text}
            {user && filters.mine !== "1" && (
              <>
                {" "}
                <Link to="/games?mine=1" onClick={clearNotice}>
                  Show my games
                </Link>
              </>
            )}
          </p>
        )}
      </div>
      <p className="game-board-links">
        <Link
          to="/games/new"
          state={{ back: location.search }}
          className="game-board-post"
        >
          Post a game
        </Link>
        <Link to="/games/insights">Popular times</Link>
      </p>

      {options && (
        <GameFilters
          filters={filters}
          options={options}
          showMine={!!user}
          onChange={changeFilters}
        />
      )}
      {optionsFailed && (
        <p className="alert" role="alert">
          Couldn&apos;t load the filters. Try again.
        </p>
      )}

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
        <p>No upcoming games match these filters.</p>
      )}
      {items.length > 0 && (
        <ul className="game-board-list" aria-busy={loading}>
          {items.map((g) => (
            <li key={g._id}>
              <GameCard
                game={g}
                isHost={user?._id === g.hostId}
                loggedIn={!!user}
                onDelete={deleted}
                onUpdate={(next) =>
                  setResult((r) => ({
                    ...r,
                    items: r.items.map((x) => (x._id === next._id ? next : x)),
                  }))
                }
              />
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

GameBoard.propTypes = {};

export default GameBoard;
