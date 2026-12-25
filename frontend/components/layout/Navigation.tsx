"use client";

export type ActiveTab = "home" | "planner" | "alert" | "about";

interface NavigationProps {
  activeTab: ActiveTab;
  onChange: (tab: ActiveTab) => void;
}

const tabs: { id: ActiveTab; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "planner", label: "Smog Planner" },
  { id: "alert", label: "Alert Card" },
  { id: "about", label: "About & Sources" },
];

export function Navigation({ activeTab, onChange }: NavigationProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="flex flex-wrap items-center gap-1 rounded-full bg-white/30 p-1 backdrop-blur-md border border-white/50"
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition ${
              active
                ? "bg-white/85 text-[#0f2942] shadow-sm"
                : "text-[#0f2942]/75 hover:bg-white/40 hover:text-[#0f2942]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}