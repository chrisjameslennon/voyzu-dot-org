"use client";

import { useState } from "react";
import { Typeahead } from "@voyzu/components";

const CITIES = ["Auckland", "Wellington", "Christchurch", "Hamilton", "Dunedin"]
  .map(city => ({ value: city, label: city }));

export function TypeaheadPreview({ initialValue = "", hasError = false, disabled = false }: {
  initialValue?: string;
  hasError?: boolean;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <div style={{ width: "100%", maxWidth: "20rem", display: "grid", gap: "0.5rem" }}>
      <Typeahead
        value={value}
        onChange={setValue}
        options={CITIES}
        placeholder="Select or enter a city…"
        ariaLabel="City"
        clearable
        hasError={hasError && !value.trim()}
        disabled={disabled}
      />
      {hasError && !value.trim() && (
        <p style={{ fontSize: "0.75rem", color: "var(--voyzu-color-danger-base)", margin: 0 }}>Enter a city.</p>
      )}
      <p style={{ fontSize: "0.75rem", color: "var(--voyzu-color-text-secondary)", margin: 0 }}>
        Value: <strong>{value || "(empty)"}</strong>
      </p>
    </div>
  );
}
