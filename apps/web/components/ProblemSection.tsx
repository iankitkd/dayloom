"use client";

import { FileX, CalendarOff, BotOff, CheckCircle2, Layers, Sparkles } from "lucide-react";
import { PROBLEM_DATA } from "@/constants/landing";
import { SectionHeader } from "./SectionHeader";

const problemIconMap = [FileX, CalendarOff, BotOff];

export function ProblemSection() {
  return (
    <section id="problem" className="py-24 bg-background border-t border-border relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Problem Header */}
        <SectionHeader
          badge={PROBLEM_DATA.badge}
          badgeIcon={Layers}
          badgeColorClass="bg-accent/15 text-accent border-accent/20"
          title={PROBLEM_DATA.title}
          description={PROBLEM_DATA.subtitle}
        />

        {/* 3 Problem Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {PROBLEM_DATA.problems.map((prob, idx) => {
            const IconComp = problemIconMap[idx] || FileX;

            return (
              <div
                key={idx}
                className="p-8 rounded-3xl bg-background-element border border-border/80 shadow-xs hover:border-accent/40 transition-all duration-300 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center font-bold">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-text">{prob.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {prob.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-border/50 text-xs font-semibold text-accent flex items-center gap-1">
                  <span>Context switching penalty</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Unified Solution Banner Card */}
        <div className="relative rounded-3xl p-8 sm:p-12 bg-linear-to-br from-primary-soft/50 via-background-element to-ai/10 border border-primary/30 shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">

            <div className="lg:col-span-7 space-y-4 text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-white font-semibold text-xs shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-ai" />
                <span>{PROBLEM_DATA.solutionBadge}</span>
              </div>
              <h3 className="text-2xl sm:text-4xl font-extrabold text-text tracking-tight">
                {PROBLEM_DATA.solutionTitle}
              </h3>
              <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
                {PROBLEM_DATA.solutionSubtitle}
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              {PROBLEM_DATA.solutionBullets.map((bullet, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-background-element border border-primary/20 flex items-center gap-3 shadow-xs">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-sm font-bold text-text">{bullet}</span>
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
