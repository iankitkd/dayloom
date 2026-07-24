"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { FAQ_DATA } from "@/constants/landing";
import { SectionHeader } from "./SectionHeader";

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleIndex = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-24 bg-background border-t border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <SectionHeader
          badge="Got Questions?"
          badgeIcon={HelpCircle}
          badgeColorClass="bg-primary-soft text-primary border-primary/20"
          title="Frequently Asked Questions"
          description="Learn more about Dayloom's AI features, calendar sync, and Android APK installation."
        />

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {FAQ_DATA.map((item, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div
                key={idx}
                className="rounded-2xl bg-background-element border border-border/80 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleIndex(idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 font-semibold text-base sm:text-lg text-text hover:text-primary transition-colors focus:outline-hidden cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <ChevronDown className={`w-5 h-5 text-text-secondary transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180 text-primary" : ""}`} />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-sm sm:text-base text-text-secondary leading-relaxed border-t border-border/40 pt-4 animate-in fade-in-50 duration-200">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
