import { parseDimension } from "../i18n";
import { useCallback, useRef, useState } from "react";
import { studioPl as t } from "./labels";
export function NumberField({
  label,
  value,
  onCommit,
  autoFocus = false,
  unit = "mm",
  onClose,
  group,
}: {
  group?: string;
  label: string;
  value: number | undefined;
  onCommit: (value: number) => boolean;
  autoFocus?: boolean;
  unit?: string;
  onClose?: () => void;
}) {
  const [text, setText] = useState(String(value ?? ""));
  const [error, setError] = useState("");
  const handled = useRef(false);
  const focus = useCallback(
    (node: HTMLInputElement | null) => {
      if (node && autoFocus) {
        node.focus();
        node.select();
      }
    },
    [autoFocus],
  );
  const commit = () => {
    if (handled.current) return true;
    const n = parseDimension(text);
    if (text.trim() && n === value) {
      handled.current = true;
      return true;
    }
    if (!text.trim() || !Number.isFinite(n) || !onCommit(n)) {
      setError(t.invalid);
      return false;
    }
    handled.current = true;
    setError("");
    return true;
  };
  return (
    <label
      data-ui-group={group}
      className={`studio-number ${error ? "has-error" : ""}`}
    >
      <span>{label}</span>
      <div>
        <input
          role="spinbutton"
          inputMode="decimal"
          aria-label={label}
          aria-valuenow={value}
          aria-invalid={Boolean(error)}
          value={text}
          ref={focus}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
            handled.current = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (commit()) {
                onClose?.();
                e.currentTarget.blur();
              }
            }
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              handled.current = true;
              setText(String(value ?? ""));
              setError("");
              onClose?.();
              e.currentTarget.blur();
            }
          }}
          onBlur={() => {
            if (!handled.current) {
              setText(String(value ?? ""));
              setError("");
            }
            onClose?.();
          }}
        />
        <span className="studio-unit">{unit}</span>
      </div>
      {error && <small role="alert">{t.invalid}</small>}
    </label>
  );
}
