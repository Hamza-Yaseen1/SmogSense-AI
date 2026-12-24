import { Wind } from "lucide-react";
import { Navigation, ActiveTab } from "./Navigation";

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  lang: "en" | "ur";
  onLangToggle: (lang: "en" | "ur") => void;
}

export function Header({ activeTab, onTabChange, lang, onLangToggle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/50 bg-white/30 backdrop-blur-lg">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-[#0f2942] shadow-sm border border-white">
            <Wind className="h-5 w-5" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#0f2942]">
            SmogSense AI
          </span>
        </div>

        <Navigation activeTab={activeTab} onChange={onTabChange} />

        <div className="flex items-center self-start md:self-auto rounded-full bg-white/40 p-0.5 border border-white/60">
          <button
            type="button"
            onClick={() => onLangToggle("en")}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              lang === "en" ? "bg-[#0f2942] text-white" : "text-[#0f2942]/75"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLangToggle("ur")}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              lang === "ur" ? "bg-[#0f2942] text-white" : "text-[#0f2942]/75"
            }`}
          >
            اردو
          </button>
        </div>
      </div>
    </header>
  );
}