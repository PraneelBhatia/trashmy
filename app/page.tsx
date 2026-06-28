"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UrlInput } from "@/components/url-input";
import { SupportTip } from "@/components/support-tip";
import { PersonasIntro } from "@/components/personas/personas-intro";
import { API_URL } from "@/lib/config";

type AuditMode = "fast" | "standard" | "deep";

const MODES: { id: AuditMode; label: string }[] = [
  { id: "fast", label: "Fast (6)" },
  { id: "standard", label: "Standard (12)" },
  { id: "deep", label: "Deep (30)" },
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<AuditMode>("standard");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleSubmit = useCallback(
    async (normalizedUrl: string) => {
      setError("");
      setIsLoading(true);

      try {
        const res = await fetch(`${API_URL}/v1/tests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: normalizedUrl, mode }),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data?.error?.message || "Something went wrong.");
          setIsLoading(false);
          return;
        }

        const data = await res.json();
        router.push(`/test/${data.test_id}?url=${encodeURIComponent(normalizedUrl)}`);
      } catch {
        setError("Cannot reach the server. Is the backend running?");
        setIsLoading(false);
      }
    },
    [mode, router],
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-5 border-b border-black">
        <span className="text-sm font-mono font-medium tracking-tight">trashmy.tech</span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight mb-2">
            Test your website
          </h1>
          <p className="text-sm text-neutral-600 mb-4 leading-relaxed">
            AI personas browse your site and report what breaks. About one minute.
          </p>

          <PersonasIntro compact className="mb-8" />

          <UrlInput
            ref={inputRef}
            value={url}
            onChange={setUrl}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />

          <div className="flex flex-wrap gap-2 mt-4">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 text-xs font-mono border ${
                  mode === m.id
                    ? "bg-black text-white border-black"
                    : "bg-white text-black border-neutral-300"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {error ? (
            <p className="mt-4 text-xs font-mono text-neutral-800">{error}</p>
          ) : null}

          <SupportTip className="mt-8" variant="homepage" />

          <p className="mt-6 text-xs font-mono">
            <Link href="/test/demo" className="underline text-neutral-600 hover:text-black">
              View sample report
            </Link>
          </p>
        </div>
      </main>

      <footer className="px-6 py-4 border-t border-black text-xs text-neutral-500 font-mono">
        Accessibility, UX, security, performance
      </footer>
    </div>
  );
}
