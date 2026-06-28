"use client";

import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from "react";

function validateUrl(raw: string): { valid: boolean; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, error: "" };

  if (trimmed.includes(",") || trimmed.includes(";")) {
    return { valid: false, error: "One URL at a time." };
  }

  let testUrl = trimmed;
  if (!testUrl.startsWith("http://") && !testUrl.startsWith("https://")) {
    testUrl = "https://" + testUrl;
  }

  try {
    const parsed = new URL(testUrl);
    if (!parsed.hostname.includes(".")) {
      return { valid: false, error: "Enter a valid URL." };
    }
  } catch {
    return { valid: false, error: "Enter a valid URL." };
  }

  return { valid: true, error: "" };
}

export interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (url: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const UrlInput = forwardRef<HTMLInputElement, UrlInputProps>(function UrlInput(
  { value, onChange, onSubmit, isLoading, disabled = false },
  ref,
) {
  const innerRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);

  useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

  const validation = useMemo(() => validateUrl(value), [value]);
  const showError = touched && !validation.valid && validation.error;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (isLoading || disabled) return;

      const trimmed = value.trim();
      setTouched(true);
      if (!trimmed || !validateUrl(trimmed).valid) {
        innerRef.current?.focus();
        return;
      }

      let finalUrl = trimmed;
      if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
        finalUrl = "https://" + finalUrl;
      }
      onSubmit(finalUrl);
    },
    [value, isLoading, disabled, onSubmit],
  );

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex border border-black">
        <input
          ref={innerRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="https://yoursite.com"
          disabled={disabled || isLoading}
          className="flex-1 h-12 px-4 bg-white text-sm outline-none placeholder:text-neutral-400 font-mono"
          aria-label="Website URL"
          autoComplete="url"
          spellCheck={false}
        />
        <button
          type="submit"
          disabled={isLoading || disabled}
          className="h-12 px-6 text-sm font-medium bg-black text-white disabled:opacity-40 border-l border-black"
        >
          {isLoading ? "Running..." : "Test"}
        </button>
      </form>
      {showError ? (
        <p className="mt-2 text-xs text-neutral-600 font-mono">{validation.error}</p>
      ) : null}
    </div>
  );
});
