import "./NotFound.css";
import { Link } from "react-router-dom";
import usePageTitle from "../usePageTitle.js";

function NotFound() {
  usePageTitle("Page not found");

  return (
    <div className="not-found">
      <h1>Page not found</h1>
      <p>That page doesn&apos;t exist or has moved.</p>
      <p>
        <Link to="/">Go to Home</Link>
      </p>
    </div>
  );
}

NotFound.propTypes = {};

export default NotFound;
