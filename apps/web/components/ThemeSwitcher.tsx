"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

const themeOptions = [
  { key: "light", label: "Light mode", icon: Sun, title: "Light Mode" },
  { key: "dark", label: "Dark mode", icon: Moon, title: "Dark Mode" },
  { key: "system", label: "System theme", icon: Monitor, title: "System Preference" },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-24 h-9 rounded-full bg-background-element border border-border animate-pulse" />;
  }

  return (
    <div className="flex items-center p-1 rounded-full bg-background-element border border-border text-text shadow-xs">
      {themeOptions.map(({ key, label, icon: Icon, title }) => {
        const isActive = theme === key;

        return (
          <button
            key={key}
            onClick={() => setTheme(key)}
            aria-label={label}
            title={title}
            className={`p-1.5 rounded-full transition-all duration-200 cursor-pointer ${
              isActive
                ? "bg-primary text-white shadow-xs"
                : "text-text-secondary hover:text-text hover:bg-primary-soft/30"
            }`}
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}
    </div>
  );
}
