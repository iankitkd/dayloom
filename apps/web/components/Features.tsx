"use client";

import { Sparkles, Search, Kanban, CalendarCheck, FileText, Zap, ArrowRight, LucideIcon } from "lucide-react";
import { FEATURES_DATA } from "@/constants/landing";
import { SectionHeader } from "./SectionHeader";

const iconMap: Record<string, LucideIcon> = {
  Sparkles,
  Search,
  Kanban,
  CalendarCheck,
  FileText,
  Zap,
};

export function Features() {
  return (
    <section id="features" className="py-24 bg-background-element border-t border-border relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <SectionHeader
          badge="Built for Effortless Focus"
          badgeIcon={Sparkles}
          badgeColorClass="bg-primary-soft text-primary border-primary/20"
          title="Everything you need to master your day."
          description="Dayloom unifies daily scheduling, AI assistance, habit tracking, and brain dumps into one fluid experience."
        />

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES_DATA.map((feature, idx) => {
            const IconComponent = iconMap[feature.iconName] || Sparkles;
            const isAiCard = feature.id === "copilot" || feature.id === "semantic-search";
            const isAccentCard = idx % 2 === 1 && !isAiCard;

            return (
              <div
                key={feature.id}
                className="group relative p-8 rounded-3xl bg-background border border-border/80 hover:border-primary/40 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Icon & Badge */}
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-200 ${isAiCard
                          ? "bg-ai/15 text-ai"
                          : isAccentCard
                            ? "bg-accent/15 text-accent"
                            : "bg-primary-soft text-primary"
                        }`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-background-element text-text-secondary border border-border">
                      {feature.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-text group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* User Gain Pill at Bottom */}
                <div className="pt-6 mt-6 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-primary">
                  <span className="text-text-secondary font-normal">{feature.userGain}</span>
                  {/* <div className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Learn more</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div> */}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
