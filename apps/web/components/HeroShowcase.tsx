"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { MessageSquare, CheckSquare, Calendar, FileText, LayoutDashboard } from "lucide-react";
import { HERO_DATA } from "@/constants/landing";

// Data config for mobile touch switcher
const mobileScreens = [
  { id: "dashboard", label: "Dashboard", imageName: "dashboard.webp", icon: LayoutDashboard, tag: "Main Flow" },
  { id: "tasks", label: "Tasks", imageName: "tasks.webp", icon: CheckSquare, tag: "Kanban" },
  { id: "copilot", label: "AI Copilot", imageName: "copilot.webp", icon: MessageSquare, tag: "Assistant" },
  { id: "notes", label: "Notes RAG", imageName: "notes.webp", icon: FileText, tag: "Semantic" },
  { id: "calendar", label: "Calendar", imageName: "calendar.webp", icon: Calendar, tag: "OAuth Sync" },
];

// Common class strings for desktop phone cards
const COMMON_CONTAINER_CLASS = "bg-linear-to-b from-border via-background-element to-border border border-border transition-all duration-300";
const COMMON_INNER_CLASS = "overflow-hidden bg-background aspect-9/19.5 border border-border relative cursor-pointer";

// Data config for 5 desktop phone screenshot cards
const desktopScreens = [
  {
    id: "dashboard",
    label: "Dashboard Agenda",
    imageName: "dashboard.webp",
    icon: LayoutDashboard,
    containerClass: "relative z-30 w-64 sm:w-76 rounded-4xl p-3 shadow-2xl",
    innerClass: "rounded-3xl",
    priority: true,
    sizes: "310px",
    iconColor: "text-primary",
    hasNotch: false,
    initial: { opacity: 0, scale: 0.85 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.8, delay: 0.2 },
  },
  {
    id: "tasks",
    label: "Smart Tasks",
    imageName: "tasks.webp",
    icon: CheckSquare,
    containerClass: "absolute z-20 w-52 sm:w-60 rounded-2xl p-2.5 shadow-xl hover:z-40 hover:rotate-0",
    innerClass: "rounded-xl",
    priority: false,
    sizes: "240px",
    iconColor: "text-accent",
    hasNotch: false,
    initial: { opacity: 0, x: -60, rotate: -15 },
    animate: { opacity: 1, x: -160, rotate: -10, y: [0, -6, 0] },
    transition: {
      x: { duration: 0.8, delay: 0.3 },
      y: { repeat: Infinity, duration: 5, ease: "easeInOut" },
    },
  },
  {
    id: "copilot",
    label: "AI Copilot",
    imageName: "copilot.webp",
    icon: MessageSquare,
    containerClass: "absolute z-20 w-52 sm:w-60 rounded-2xl p-2.5 shadow-xl hover:z-40 hover:rotate-0",
    innerClass: "rounded-xl",
    priority: false,
    sizes: "240px",
    iconColor: "text-ai",
    hasNotch: false,
    initial: { opacity: 0, x: 60, rotate: 15 },
    animate: { opacity: 1, x: 160, rotate: 10, y: [0, 6, 0] },
    transition: {
      x: { duration: 0.8, delay: 0.3 },
      y: { repeat: Infinity, duration: 5.5, ease: "easeInOut" },
    },
  },
  {
    id: "notes",
    label: "Notes RAG",
    imageName: "notes.webp",
    icon: FileText,
    containerClass: "absolute z-10 w-44 sm:w-52 rounded-2xl p-2 shadow-lg hidden lg:block hover:z-40 hover:rotate-0",
    innerClass: "rounded-xl",
    priority: false,
    sizes: "200px",
    iconColor: "text-primary",
    hasNotch: false,
    initial: { opacity: 0, x: -100, y: 100, rotate: -8 },
    animate: { opacity: 1, x: -280, y: 80, rotate: -6 },
    transition: { duration: 0.8, delay: 0.5 },
  },
  {
    id: "calendar",
    label: "Calendar",
    imageName: "calendar.webp",
    icon: Calendar,
    containerClass: "absolute z-10 w-44 sm:w-52 rounded-2xl p-2 shadow-lg hidden lg:block hover:z-40 hover:rotate-0",
    innerClass: "rounded-xl",
    priority: false,
    sizes: "200px",
    iconColor: "text-accent",
    hasNotch: false,
    initial: { opacity: 0, x: 100, y: 100, rotate: 8 },
    animate: { opacity: 1, x: 280, y: 80, rotate: 6 },
    transition: { duration: 0.8, delay: 0.5 },
  },
];

// Data config for 4 floating benefit cards
const floatingCardsData = [
  {
    id: "copilot",
    title: HERO_DATA.floatingCards.copilot.title,
    subtitle: HERO_DATA.floatingCards.copilot.subtitle,
    icon: MessageSquare,
    tag: "AI Agent",
    iconBg: "bg-ai/15 text-ai",
    tagBg: "bg-ai/15 text-ai",
    borderColor: "border-accent/30",
    positionClass: "-top-4 -right-2 sm:-right-8",
    animateY: [0, -8, 0],
    duration: 5,
    delay: 0,
  },
  {
    id: "notes",
    title: HERO_DATA.floatingCards.notes.title,
    subtitle: HERO_DATA.floatingCards.notes.subtitle,
    icon: FileText,
    tag: "Semantic",
    iconBg: "bg-primary-soft text-primary",
    tagBg: "text-primary",
    borderColor: "border-primary/30",
    positionClass: "-top-4 -left-2 sm:-left-8",
    animateY: [0, 8, 0],
    duration: 6,
    delay: 0.5,
  },
  {
    id: "tasks",
    title: HERO_DATA.floatingCards.tasks.title,
    subtitle: HERO_DATA.floatingCards.tasks.subtitle,
    icon: CheckSquare,
    tag: "Smart Tasks",
    iconBg: "bg-accent/15 text-accent",
    tagBg: "text-accent font-bold",
    borderColor: "border-accent/30",
    positionClass: "-bottom-4 -left-2 sm:-left-8",
    animateY: [0, -6, 0],
    duration: 5.5,
    delay: 1,
  },
  {
    id: "calendar",
    title: HERO_DATA.floatingCards.calendar.title,
    subtitle: HERO_DATA.floatingCards.calendar.subtitle,
    icon: Calendar,
    tag: "Live OAuth",
    iconBg: "bg-primary-soft text-primary",
    tagBg: "text-primary font-semibold font-mono",
    borderColor: "border-primary/30",
    positionClass: "-bottom-4 -right-2 sm:-right-8",
    animateY: [0, 6, 0],
    duration: 6.5,
    delay: 1.5,
  },
];

export function HeroShowcase() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const themeFolder = mounted && resolvedTheme === "light" ? "light" : "dark";

  const defaultMobileScreen = mobileScreens[0]!;
  const [activeMobileScreenId, setActiveMobileScreenId] = useState(defaultMobileScreen.id);
  const activeMobileScreen = mobileScreens.find((s) => s.id === activeMobileScreenId) ?? defaultMobileScreen;

  const activeMobileIndex = mobileScreens.findIndex((s) => s.id === activeMobileScreenId);

  const handleSwipeLeft = () => {
    const nextIndex = (activeMobileIndex + 1) % mobileScreens.length;
    const nextScreen = mobileScreens[nextIndex];
    if (nextScreen) {
      setActiveMobileScreenId(nextScreen.id);
    }
  };

  const handleSwipeRight = () => {
    const prevIndex = (activeMobileIndex - 1 + mobileScreens.length) % mobileScreens.length;
    const prevScreen = mobileScreens[prevIndex];
    if (prevScreen) {
      setActiveMobileScreenId(prevScreen.id);
    }
  };

  return (
    <div className="mt-16 sm:mt-20 relative max-w-6xl mx-auto flex flex-col items-center justify-center">

      {/* Soft Primary Color Glow Circle behind phones */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-87.5 sm:w-162.5 h-87.5 sm:h-120 bg-primary/20 blur-[140px] rounded-full pointer-events-none z-0" />

      {/* MOBILE ONLY VIEW: Touch Screen Switcher Tabs */}
      <div className="w-full md:hidden flex flex-col items-center space-y-6 z-20">

        {/* Mobile Screen Selection Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-2 px-2 scrollbar-none">
          {mobileScreens.map((screen) => {
            const isSelected = screen.id === activeMobileScreenId;
            const IconComp = screen.icon;
            return (
              <button
                key={screen.id}
                onClick={() => setActiveMobileScreenId(screen.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 border ${isSelected
                  ? "bg-primary text-white border-primary shadow-md"
                  : "bg-background-element text-text-secondary border-border"
                  }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                <span>{screen.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Active Phone Screen */}
        <motion.div
          key={activeMobileScreen.id}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            const swipeThreshold = 50;
            const velocityThreshold = 200;
            if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
              handleSwipeLeft();
            } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
              handleSwipeRight();
            }
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative w-64 rounded-[38px] p-2.5 bg-linear-to-b from-border via-background-element to-border shadow-2xl border border-border touch-pan-y cursor-grab active:cursor-grabbing select-none"
        >
          <div className="rounded-[30px] overflow-hidden bg-background aspect-9/19.5 border border-border relative">
            {/* <div className="absolute top-0 left-1/2 -translate-x-1/2 h-4 w-28 bg-background z-20 rounded-b-xl" /> */}
            <Image
              src={`/screenshots/${themeFolder}/${activeMobileScreen.imageName}`}
              alt={activeMobileScreen.label}
              fill
              sizes="260px"
              className="object-cover object-top pointer-events-none select-none"
              priority
              draggable={false}
            />
            {/* <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-background-element/90 backdrop-blur-md px-3 py-1 rounded-full border border-border text-[10px] font-bold text-text flex items-center gap-1.5 shadow-md">
              <activeMobileScreen.icon className="w-3 h-3 text-primary" />
              <span>{activeMobileScreen.label} ({activeMobileScreen.tag})</span>
            </div> */}
          </div>
        </motion.div>
      </div>

      {/* DESKTOP VIEW: 5-Phone Collage mapped from desktopScreens array */}
      <div className="hidden md:flex relative w-full items-center justify-center min-h-130 sm:min-h-155">

        {/* SVG Connector Beams & Animated Particles (z-10 behind cards, radially outward) */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible opacity-90 drop-shadow-[0_0_16px_rgba(16,185,129,0.6)]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="aiPulseBeamPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="1" />
              <stop offset="50%" stopColor="var(--color-accent)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--color-ai)" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Radially outward paths extending beyond phone cards */}
          <path d="M 500 240 Q 260 120 40 120" fill="none" stroke="url(#aiPulseBeamPrimary)" strokeWidth="3" strokeDasharray="8 8" className="animate-pulse" />
          <path d="M 500 240 Q 740 120 960 120" fill="none" stroke="url(#aiPulseBeamPrimary)" strokeWidth="3" strokeDasharray="8 8" className="animate-pulse" />
          <path d="M 500 360 Q 240 480 30 560" fill="none" stroke="url(#aiPulseBeamPrimary)" strokeWidth="3" strokeDasharray="8 8" className="animate-pulse" />
          <path d="M 500 360 Q 760 480 970 560" fill="none" stroke="url(#aiPulseBeamPrimary)" strokeWidth="3" strokeDasharray="8 8" className="animate-pulse" />

          {/* Radially outward glowing particle dots at outer endpoints */}
          <circle cx="40" cy="120" r="6" fill="var(--color-primary)" className="animate-ping opacity-80" />
          <circle cx="960" cy="120" r="6" fill="var(--color-accent)" className="animate-ping opacity-80" />
          <circle cx="30" cy="560" r="6" fill="var(--color-primary)" className="animate-ping opacity-80" />
          <circle cx="970" cy="560" r="6" fill="var(--color-accent)" className="animate-ping opacity-80" />
        </svg>

        {/* Render 5 Phone Screenshot Cards from desktopScreens Array combining common + particular classes */}
        {desktopScreens.map((screen) => {
          const IconComp = screen.icon;
          const containerClasses = `${COMMON_CONTAINER_CLASS} ${screen.containerClass}`;
          const innerClasses = `${COMMON_INNER_CLASS} ${screen.innerClass}`;

          return (
            <motion.div
              key={screen.id}
              initial={screen.initial}
              animate={screen.animate}
              transition={screen.transition}
              className={containerClasses}
            >
              <div className={innerClasses}>
                {screen.hasNotch && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-32 bg-background z-20 rounded-b-xl" />
                )}
                <Image
                  src={`/screenshots/${themeFolder}/${screen.imageName}`}
                  alt={screen.label}
                  fill
                  sizes={screen.sizes}
                  className="object-cover object-top"
                  priority={screen.priority}
                />
                {/* <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 bg-background-element/90 backdrop-blur-md px-2.5 py-0.5 sm:py-1 rounded-full border border-border text-[9px] sm:text-[10px] font-bold text-text flex items-center gap-1.5 shadow-md">
                  <IconComp className={`w-3 h-3 ${screen.iconColor}`} />
                  <span>{screen.label}</span>
                </div> */}
              </div>
            </motion.div>
          );
        })}

        {/* Render 4 Floating Benefit Cards from floatingCardsData Array */}
        {floatingCardsData.map((card) => {
          const CardIcon = card.icon;

          return (
            <motion.div
              key={card.id}
              animate={{ y: card.animateY }}
              transition={{ repeat: Infinity, duration: card.duration, ease: "easeInOut", delay: card.delay }}
              className={`absolute ${card.positionClass} z-30 w-60 sm:w-64 p-4 rounded-2xl bg-background-element/95 border ${card.borderColor} shadow-xl backdrop-blur-md space-y-1.5 text-left`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-xl ${card.iconBg} flex items-center justify-center font-bold`}>
                    <CardIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-text">{card.title}</span>
                </div>
                <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${card.tagBg}`}>
                  {card.tag}
                </span>
              </div>
              <p className="text-xs text-text-secondary leading-snug">
                {card.subtitle}
              </p>
            </motion.div>
          );
        })}

      </div>

    </div>
  );
}
