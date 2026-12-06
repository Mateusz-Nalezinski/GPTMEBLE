import { useCallback, useRef, useState } from "react";
import { studioPl as t } from "./labels";
export function NumberField({
  label,
  value,
  onCommit,
  autoFocus = false,
  onClose,
}: {
  label: string;
  value: number;
  onCommit: (value: number) => boolean;
  autoFocus?: boolean;
  onClose?: () => void;
}) {
  const [text, setText] = useState(String(value));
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
    const n = Number(text.trim().replace(",", "."));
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
    <label className={`studio-number ${error ? "has-error" : ""}`}>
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
              setText(String(value));
              setError("");
              onClose?.();
              e.currentTarget.blur();
            }
          }}
          onBlur={() => {
            if (text !== String(value) && !handled.current) commit();
            onClose?.();
          }}
        />
        <span className="studio-unit">mm</span>
      </div>
      {error && <small role="alert">{error}</small>}
    </label>
  );
}
