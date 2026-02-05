import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

/**
 * Gauge component
 * props: value (0-100), label, suffix (string)
 */
export default function Gauge({ value = 0, label = "", suffix = "%" }) {
  const numeric = Number(value) || 0;
  const color =
    numeric >= 75 ? "#16a34a" : numeric >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="w-36">
      <CircularProgressbar
        value={numeric}
        text={`${numeric}${suffix}`}
        styles={buildStyles({
          textSize: "16px",
          pathColor: color,
          textColor: "#111827",
          trailColor: "#e5e7eb",
        })}
      />
      {label && <div className="text-sm mt-2 text-center">{label}</div>}
    </div>
  );
}
Play Chennai Puranam Kannada