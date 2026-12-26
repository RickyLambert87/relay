"use client";

import { MoonIcon, SparklesIcon, SunIcon } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Button } from "@/components/ui/button";

type MotionPreference = "on" | "off";

interface MotionContextValue {
  motion: MotionPreference;
  toggleMotion: () => void;
}

const MotionContext = createContext<MotionContextValue>({
  motion: "on",
  toggleMotion: () => {},
});

const MOTION_STORAGE_KEY = "relay-decorative-motion";

export function ThemeAndMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [motion, setMotion] = useState<MotionPreference>("on");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
      if (stored === "off" || stored === "on") {
        setMotion(stored);
        document.documentElement.setAttribute("data-motion", stored);
        return;
      }
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const initial: MotionPreference = prefersReduced ? "off" : "on";
      setMotion(initial);
      document.documentElement.setAttribute("data-motion", initial);
    } catch {
      document.documentElement.setAttribute("data-motion", "on");
    }
  }, []);

  const toggleMotion = useCallback(() => {
    setMotion((prev) => {
      const next: MotionPreference = prev === "on" ? "off" : "on";
      document.documentElement.setAttribute("data-motion", next);
      try {
        window.localStorage.setItem(MOTION_STORAGE_KEY, next);
      } catch {
        // Ignore storage write restrictions
      }
      return next;
    });
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <MotionContext.Provider value={{ motion, toggleMotion }}>
        {children}
      </MotionContext.Provider>
    </ThemeProvider>
  );
}

export function useMotionPreference() {
  return useContext(MotionContext);
}

export function ThemeMotionControls() {
  const { resolvedTheme, setTheme } = useTheme();
  const { motion, toggleMotion } = useMotionPreference();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = !mounted || resolvedTheme === "dark";

  return (
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={toggleMotion}
        aria-pressed={motion === "on"}
        className="h-8 gap-1.5 rounded-full px-3 text-xs"
        title="Toggle decorative motion"
      >
        <SparklesIcon className="size-3.5" />
        <span className="hidden sm:inline">Motion:</span>
        <span className="font-semibold">{motion === "on" ? "On" : "Off"}</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="h-8 gap-1.5 rounded-full px-3 text-xs"
      >
        {isDark ? (
          <>
            <SunIcon className="size-3.5 text-primary" />
            <span className="hidden sm:inline">Light</span>
          </>
        ) : (
          <>
            <MoonIcon className="size-3.5 text-primary" />
            <span className="hidden sm:inline">Dark</span>
          </>
        )}
      </Button>
    </div>
  );
}
