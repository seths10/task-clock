"use client";

import * as React from "react";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import {
  getMonthFromIndex,
  getDayFromIndex,
  getWeekdayFromIndex,
} from "@/lib/utils";
import { Moon, Sun } from "lucide-react";

export default function Navbar() {
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [mounted, setMounted] = React.useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const weekday = currentTime.getDay();
  const day = currentTime.getDate() - 1;
  const month = currentTime.getMonth();

  // The viewer's local time, with their time zone name (e.g. "02:30 PM GMT")
  // so it's clear which zone the clock and tasks are shown in.
  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // The page is pre-rendered at build time, so the server's date and time are
  // stale by the time it loads. Rendering them before mount caused a React
  // hydration error and briefly showed the build date. The navbar is
  // absolutely positioned, so rendering nothing first doesn't shift layout.
  if (!mounted) {
    return null;
  }

  return (
    // On phones the date gets its own centred row under the time and theme
    // button. From md up it is one row, with the date centred on the page.
    <div className="bg-transparent absolute top-0 left-0 right-0 flex flex-wrap items-center justify-between gap-y-3 px-5 pt-5 md:pt-8">
      <div className="flex h-3.5 items-center gap-3">
        <p className="text-lg whitespace-nowrap dark:text-white text-dark">
          {formattedTime}
        </p>
        <Separator
          className="dark:bg-[#ffffff1c] bg-slate-400"
          orientation="vertical"
        />
        <p className="dark:text-[#ffffff80] text-dark">
          {new Date().getFullYear()}
        </p>
      </div>

      <div className="order-last w-full flex justify-center gap-1.5 text-sm uppercase dark:text-[#ffffff80] text-dark md:order-none md:w-auto md:absolute md:left-1/2 md:-translate-x-1/2">
        <p>{getWeekdayFromIndex(weekday)}</p>
        <span className="dark:text-white text-dark font-semibold">
          {getDayFromIndex(day)}
        </span>{" "}
        <span className="dark:text-white text-dark font-semibold">
          {getMonthFromIndex(month)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          aria-label="theme button"
          className="rounded-lg p-2 duration-300"
          onClick={() => {
            setTheme(resolvedTheme === "dark" ? "light" : "dark");
          }}
          type="button"
        >
          {resolvedTheme === "dark" && (
            <Sun aria-hidden="true" className="h-5 w-5" />
          )}
          {resolvedTheme === "light" && (
            <Moon aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
}
