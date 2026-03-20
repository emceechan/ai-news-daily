"use client";

import { useState } from "react";

interface LanguageToggleProps {
  language: "en" | "zh";
  onToggle: (lang: "en" | "zh") => void;
}

export default function LanguageToggle({
  language,
  onToggle,
}: LanguageToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-accent rounded-lg p-1">
      <button
        onClick={() => onToggle("en")}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          language === "en"
            ? "bg-card-bg text-foreground shadow-sm"
            : "text-muted hover:text-foreground"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => onToggle("zh")}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          language === "zh"
            ? "bg-card-bg text-foreground shadow-sm"
            : "text-muted hover:text-foreground"
        }`}
      >
        繁中
      </button>
    </div>
  );
}

export function useLanguage() {
  const [language, setLanguage] = useState<"en" | "zh">("en");
  return { language, setLanguage };
}
