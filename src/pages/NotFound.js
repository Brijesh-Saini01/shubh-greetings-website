import React from "react";
import { Link } from "react-router-dom";
import { FaGift, FaHome } from "react-icons/fa";
import { usePreferences } from "../context/PreferencesContext";

export default function NotFound() {
  const { t } = usePreferences();

  return (
    <div className="container notfound-wrap">
      <p className="notfound-code">404</p>
      <h1 style={{ margin: "0 0 0.75rem", fontSize: "1.8rem" }}>
        {t("notFoundTitle")}
      </h1>
      <p style={{ color: "var(--text-secondary)", margin: "0 0 2rem" }}>
        {t("notFoundBody")}
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          justifyContent: "center",
        }}
      >
        <Link to="/" className="btn btn-primary">
          <FaHome aria-hidden="true" />
          <span>{t("goHome")}</span>
        </Link>
        <Link to="/wishing" className="btn btn-outline">
          <FaGift aria-hidden="true" />
          <span>{t("createAWish")}</span>
        </Link>
      </div>
    </div>
  );
}
