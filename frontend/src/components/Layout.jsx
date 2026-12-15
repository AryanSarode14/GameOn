import "./Layout.css";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import NavBar from "./NavBar.jsx";
import Footer from "./Footer.jsx";

function Layout({ children }) {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    mainRef.current.focus();
  }, [pathname]);

  return (
    <div className="layout">
      <a href="#main" className="btn-primary skip-link">
        Skip to main content
      </a>
      <NavBar />
      <main id="main" tabIndex={-1} ref={mainRef}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

Layout.propTypes = { children: PropTypes.node.isRequired };

export default Layout;
