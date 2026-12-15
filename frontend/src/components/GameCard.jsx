import "./GameCard.css";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PropTypes from "prop-types";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const when = (d) =>
  new Date(d).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function GameCard({ game, isHost, loggedIn, onDelete, onUpdate }) {
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const {
    _id,
    sport,
    court,
    neighborhood,
    date,
    skillLevel,
    spotsNeeded,
    playersCount,
    joined,
    hostName,
    notes,
  } = game;
  const title = `${cap(sport)} at ${court}`;
  const left = Math.max(spotsNeeded - playersCount, 0);
  const badge =
    left === 0
      ? "Full"
      : `${left} of ${spotsNeeded} ${spotsNeeded === 1 ? "spot" : "spots"} left`;

  async function remove() {
    if (!window.confirm("Delete this game?")) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/games/${_id}`, { method: "DELETE" });
      if (res.ok) return onDelete();
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong. Try again.");
    } catch {
      setError("Couldn't reach the server. Try again.");
    }
    setBusy(false);
  }

  async function rsvp() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/games/${_id}/join`, {
        method: joined ? "DELETE" : "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) onUpdate(data);
      else setError(data.error ?? "Something went wrong. Try again.");
    } catch {
      setError("Couldn't reach the server. Try again.");
    }
    setBusy(false);
  }

  const rsvpButton = (
    <button
      type="button"
      className={joined ? "btn-secondary" : "btn-primary"}
      onClick={rsvp}
      disabled={busy}
      aria-label={`${joined ? "Leave" : "Join"} ${title}`}
    >
      {busy ? (joined ? "Leaving…" : "Joining…") : joined ? "Leave" : "Join"}
    </button>
  );

  let action;
  if (isHost)
    action = (
      <>
        <Link
          to={`/games/${_id}/edit`}
          state={{ back: location.search }}
          className="btn-secondary"
          aria-label={`Edit ${title}`}
        >
          Edit
        </Link>
        <button
          type="button"
          className="btn-danger"
          onClick={remove}
          disabled={busy}
          aria-label={`Delete ${title}`}
        >
          {busy ? "Deleting…" : "Delete"}
        </button>
      </>
    );
  else if (joined) action = rsvpButton;
  else if (left === 0) action = <p className="game-card-full">Full</p>;
  else if (!loggedIn)
    action = (
      <Link to="/login" state={{ from: location }} className="game-card-login">
        Log in to join
      </Link>
    );
  else action = rsvpButton;

  return (
    <article className="game-card">
      <h2>{title}</h2>
      <p className="game-card-place">{neighborhood}</p>
      <p>
        <time dateTime={date}>{when(date)}</time>
      </p>
      <p className="game-card-skill">
        {cap(skillLevel)}
        <span className="game-card-badge">{badge}</span>
      </p>
      <p className="game-card-host">Hosted by {hostName}</p>
      {notes && <p className="game-card-notes">{notes}</p>}
      <div className="game-card-actions">{action}</div>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}

GameCard.propTypes = {
  game: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    sport: PropTypes.string.isRequired,
    court: PropTypes.string.isRequired,
    neighborhood: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    skillLevel: PropTypes.string.isRequired,
    spotsNeeded: PropTypes.number.isRequired,
    playersCount: PropTypes.number.isRequired,
    joined: PropTypes.bool.isRequired,
    hostName: PropTypes.string.isRequired,
    notes: PropTypes.string,
  }).isRequired,
  isHost: PropTypes.bool.isRequired,
  loggedIn: PropTypes.bool.isRequired,
  onDelete: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
};

export default GameCard;
