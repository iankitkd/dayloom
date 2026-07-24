"use client";

import { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  badge?: string;
  badgeIcon?: LucideIcon;
  badgeColorClass?: string;
  title: string;
  description: string;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeader({
  badge,
  badgeIcon: BadgeIcon,
  badgeColorClass = "bg-primary-soft text-primary border-primary/20",
  title,
  description,
  align = "center",
  className = "",
}: SectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div className={`${isCentered ? "text-center max-w-3xl mx-auto" : "text-left max-w-3xl"} space-y-4 mb-16 ${className}`} >
      {badge && (
        <div
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold text-xs border ${badgeColorClass}`}
        >
          {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5" />}
          <span>{badge}</span>
        </div>
      )}

      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text tracking-tight leading-tight">
        {title}
      </h2>

      <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
        {description}
      </p>
    </div>
  );
}
