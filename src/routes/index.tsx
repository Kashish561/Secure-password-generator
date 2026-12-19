import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  MAX_LENGTH,
  MIN_LENGTH,
  SET_KEYS,
  generatePassword,
  getStrength,
  type CharSetKey,
  type PasswordOptions,
} from "@/lib/password";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Password Generator — strong, random passwords in one click" },
      {
        name: "description",
        content:
          "Create strong, random passwords instantly. Choose the length and characters, check the strength and copy with one click. Nothing leaves your device.",
      },
      { property: "og:title", content: "Password Generator — strong, random passwords in one click" },
      {
        property: "og:description",
        content: "Create strong, random passwords instantly. Nothing leaves your device.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const OPTION_LABELS: Record<CharSetKey, { title: string; sample: string }> = {
  uppercase: { title: "Uppercase letters", sample: "A–Z" },
  lowercase: { title: "Lowercase letters", sample: "a–z" },
  numbers: { title: "Numbers", sample: "0–9" },
  symbols: { title: "Symbols", sample: "!@#$" },
};

const DEFAULTS: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeSimilar: false,
};

const STRENGTH_COLOR = ["bg-destructive", "bg-warning", "bg-primary", "bg-primary"] as const;

function Index() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULTS);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Generated in the browser only, and again whenever a setting changes.
  useEffect(() => {
    setPassword(generatePassword(options));
    setCopied(false);
  }, [options]);

  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const regenerate = useCallback(() => {
    setPassword(generatePassword(options));
    setCopied(false);
  }, [options]);

  const copy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const activeCount = SET_KEYS.filter((key) => options[key]).length;
  const strength = getStrength(options);
  const strengthColor = STRENGTH_COLOR[strength.level - 1] ?? "bg-primary";

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-12 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-xl">
        <header className="mb-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">
            Random · Private · Instant
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Password Generator</h1>
          <p className="mt-3 text-muted-foreground">
            Strong passwords made right on your device. Nothing is saved or sent anywhere.
          </p>
        </header>

        <section className="rounded-2xl border bg-card p-5 shadow-2xl shadow-black/40 sm:p-7">
          <div className="rounded-xl border bg-background p-4">
            <p
              data-testid="password"
              aria-live="polite"
              aria-label="Generated password"
              className="min-h-16 break-all font-mono text-xl leading-relaxed tracking-wide sm:text-2xl"
            >
              {password.split("").map((char, i) => (
                <span
                  key={i}
                  className={cn(
                    /[0-9]/.test(char) && "text-primary",
                    /[^A-Za-z0-9]/.test(char) && "text-warning",
                  )}
                >
                  {char}
                </span>
              ))}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button onClick={copy} size="lg" className="font-semibold">
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied!" : "Copy"}
              </Button>
              <Button onClick={regenerate} size="lg" variant="secondary" className="font-semibold">
                <RefreshCw />
                New password
              </Button>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Strength</span>
              <span data-testid="strength" className="font-semibold">
                {strength.label}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={cn(
                    "h-1.5 rounded-full transition-colors",
                    step <= strength.level ? strengthColor : "bg-muted",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center justify-between">
              <Label htmlFor="length">Length</Label>
              <span data-testid="length" className="font-mono text-2xl font-bold text-primary">
                {options.length}
              </span>
            </div>
            <Slider
              id="length"
              aria-label="Password length"
              className="mt-3"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              step={1}
              value={[options.length]}
              onValueChange={(value) => {
                const next = value[0];
                if (next !== undefined) setOptions((prev) => ({ ...prev, length: next }));
              }}
            />
            <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
              <span>{MIN_LENGTH}</span>
              <span>{MAX_LENGTH}</span>
            </div>
          </div>

          <div className="mt-6 divide-y rounded-xl border">
            {SET_KEYS.map((key) => {
              const info = OPTION_LABELS[key];
              const isLast = options[key] && activeCount === 1;
              return (
                <div key={key} className="flex items-center justify-between gap-4 px-4 py-3">
                  <Label htmlFor={key} className="flex min-w-0 flex-1 items-center gap-3">
                    <span>{info.title}</span>
                    <span className="font-mono text-xs text-muted-foreground">{info.sample}</span>
                  </Label>
                  <Switch
                    id={key}
                    checked={options[key]}
                    disabled={isLast}
                    onCheckedChange={(checked) =>
                      setOptions((prev) => ({ ...prev, [key]: checked }))
                    }
                  />
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <Label htmlFor="excludeSimilar" className="flex min-w-0 flex-1 items-center gap-3">
                <span>Skip look-alike characters</span>
                <span className="font-mono text-xs text-muted-foreground">0 O 1 l I</span>
              </Label>
              <Switch
                id="excludeSimilar"
                checked={options.excludeSimilar}
                onCheckedChange={(checked) =>
                  setOptions((prev) => ({ ...prev, excludeSimilar: checked }))
                }
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
