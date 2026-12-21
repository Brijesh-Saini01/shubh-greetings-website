import React from "react";

export default function PageLoader() {
  return (
    <div
      className="container page-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
    >
      <div className="sg-skeleton loader-hero" />
      <div className="loader-grid">
        <div className="sg-skeleton loader-card" />
        <div className="sg-skeleton loader-card" />
        <div className="sg-skeleton loader-card" />
        <div className="sg-skeleton loader-card" />
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
