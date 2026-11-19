import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const STORAGE_KEY = "proton-cookie-consent";

export type CookiePreferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  decidedAt: string;
};

export const getCookiePreferences = (): CookiePreferences | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CookiePreferences) : null;
  } catch {
    return null;
  }
};

const CATEGORIES = [
  {
    key: "necessary" as const,
    title: "Strictly necessary",
    description: "Required for the site to work, such as remembering this choice and keeping forms secure. Always on.",
  },
  {
    key: "analytics" as const,
    title: "Analytics",
    description: "Help us understand how visitors use the site (pages viewed, time on page) so we can improve it.",
  },
  {
    key: "marketing" as const,
    title: "Marketing",
    description: "Used to measure our campaigns and show relevant Proton Security content on other platforms.",
  },
];

const CookieConsent = () => {
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (!import.meta.env.DEV && getCookiePreferences()) return;
    const t = setTimeout(() => setOpen(true), 4500);
    return () => clearTimeout(t);
  }, []);

  const save = (prefs: { analytics: boolean; marketing: boolean }) => {
    const value: CookiePreferences = { necessary: true, ...prefs, decidedAt: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Storage blocked (private mode): just close for this visit.
    }
    window.dispatchEvent(new CustomEvent("cookie-consent-change", { detail: value }));
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed right-0 bottom-0 z-[60] p-4 pointer-events-none w-full sm:w-auto">
      <div
        role="dialog"
        aria-labelledby="cookie-title"
        className="cookie-pop pointer-events-auto w-full sm:w-[360px] rounded-xl bg-white shadow-xl border border-gray-200 p-4"
      >
        <div className="flex items-start gap-3">
          <div className="hidden sm:flex w-8 h-8 flex-shrink-0 rounded-lg bg-primary items-center justify-center">
            <Cookie size={16} className="text-highlight" />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <h2 id="cookie-title" className="text-sm font-bold text-primary">
                We value your privacy
              </h2>
              <button
                onClick={() => save({ analytics: false, marketing: false })}
                aria-label="Close and reject optional cookies"
                className="text-gray-400 hover:text-primary transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-600 leading-relaxed">
              We use cookies to run the site and improve your experience. See our{" "}
              <Link to="/policy" className="text-primary font-semibold underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>

            {showSettings && (
              <div className="mt-3 space-y-2">
                {CATEGORIES.map((c) => {
                  const checked = c.key === "necessary" ? true : c.key === "analytics" ? analytics : marketing;
                  return (
                    <div key={c.key} className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 p-2.5">
                      <div>
                        <div className="font-semibold text-primary text-xs">{c.title}</div>
                        <div className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">{c.description}</div>
                      </div>
                      <Switch
                        checked={checked}
                        disabled={c.key === "necessary"}
                        onCheckedChange={(v) => (c.key === "analytics" ? setAnalytics(v) : setMarketing(v))}
                        aria-label={c.title}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => save({ analytics: true, marketing: true })}
                className="flex-1 rounded-md text-xs bg-primary text-white font-semibold px-3 py-2 hover:bg-primary/90 transition-colors"
              >
                Accept all
              </button>
              <button
                onClick={() => save({ analytics: false, marketing: false })}
                className="flex-1 rounded-md text-xs border border-primary text-primary font-semibold px-3 py-2 hover:bg-primary/5 transition-colors"
              >
                Reject all
              </button>
              {showSettings ? (
                <button
                  onClick={() => save({ analytics, marketing })}
                  className="flex-1 rounded-md text-xs bg-highlight text-primary font-semibold px-3 py-2 hover:bg-highlight/90 transition-colors"
                >
                  Save choices
                </button>
              ) : (
                <button
                  onClick={() => setShowSettings(true)}
                  className="flex-1 rounded-md text-xs text-primary font-semibold px-3 py-2 hover:bg-gray-100 transition-colors"
                >
                  Cookie settings
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
