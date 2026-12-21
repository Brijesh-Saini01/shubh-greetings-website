import React, { useEffect, useRef, useState } from "react";

function computeParts(targetMs, serverOffsetMs) {
  const nowMs = Date.now() + serverOffsetMs;
  const remaining = Math.max(0, targetMs - nowMs);
  return {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining % 86400000) / 3600000),
    minutes: Math.floor((remaining % 3600000) / 60000),
    seconds: Math.floor((remaining % 60000) / 1000),
    totalMs: remaining,
  };
}

function pad2(num) {
  return String(Math.max(0, num)).padStart(2, "0");
}

export default function CountdownTimer({
  targetTimestampUtc,
  serverNowUtc = null,
  isToday = false,
  todayLabel = "Celebrated Today!",
  onExpire,
}) {
  const expiredFiredRef = useRef(false);
  const serverOffsetMs = serverNowUtc
    ? Date.parse(serverNowUtc) - Date.now()
    : 0;
  const targetMs = targetTimestampUtc ? Date.parse(targetTimestampUtc) : NaN;

  const [parts, setParts] = useState(() =>
    Number.isFinite(targetMs)
      ? computeParts(targetMs, serverOffsetMs)
      : { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 }
  );

  useEffect(() => {
    expiredFiredRef.current = false;
    if (!Number.isFinite(targetMs)) return undefined;

    const tick = () => {
      const next = computeParts(targetMs, serverOffsetMs);
      setParts(next);
      if (next.totalMs === 0 && !expiredFiredRef.current && !isToday) {
        expiredFiredRef.current = true;
        if (typeof onExpire === "function") {
          onExpire();
        }
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs, serverOffsetMs, isToday, onExpire]);

  if (isToday) {
    return (
      <div className="sg-countdown-today" role="status" aria-live="polite">
        <span aria-hidden="true">🎉</span> {todayLabel}
      </div>
    );
  }

  if (!Number.isFinite(targetMs)) {
    return null;
  }

  const units = [
    { label: "Days", value: String(parts.days) },
    { label: "Hours", value: pad2(parts.hours) },
    { label: "Minutes", value: pad2(parts.minutes) },
    { label: "Seconds", value: pad2(parts.seconds) },
  ];

  return (
    <div
      className="sg-countdown-grid"
      role="timer"
      aria-live="off"
      aria-label={`${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds remaining`}
    >
      {units.map((u) => (
        <div key={u.label} className="sg-countdown-box">
          <span className="sg-countdown-value">{u.value}</span>
          <span className="sg-countdown-label">{u.label}</span>
        </div>
      ))}
    </div>
  );
}
