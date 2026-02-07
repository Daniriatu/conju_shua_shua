import React, { useEffect, useRef, useState } from "react";
import { TenseConfig, Level, Regularity } from "../types";
import { TYPES_CONFIG } from "../constants";

interface TenseSelectionProps {
  level: Level;
  onSelect: (tense: TenseConfig, regularity?: Regularity) => void;
  onBack: () => void;
}

export const TenseSelection: React.FC<TenseSelectionProps> = ({
  level,
  onSelect,
  onBack,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<string>("present");
  const [selectedTenseForRegularity, setSelectedTenseForRegularity] =
    useState<TenseConfig | null>(null);

  const visibleTenses = React.useMemo(() => {
    let orderedTags: string[] = [];

    if (level === "A1") {
      orderedTags = [
        "Pretérito perfecto",
        "Participio",
        "Presente",
        "Gerundio",
      ];
    } else if (level === "A2") {
      // User requested: Indefinido, Imperfecto, Imperativo, Futuro
      orderedTags = ["Indefinido", "Imperfecto", "Imperativo", "Futuro"];
    } else if (level === "B1") {
      // User requested: Subjunctive Present, Past Perfect Indicative, Simple Conditional, Negative Imperative
      orderedTags = [
        "Pluscuamperfecto",
        "Subjuntivo",
        "Condicional",
        "Imperativo Negativo",
      ];
    } else if (level === "B2") {
      // User requested: Subjunctive Imperfect, Subjunctive Present Perfect, Subjunctive Past Perfect, Compound Conditional, Future Perfect
      orderedTags = [
        "Subjuntivo Imperfecto",
        "Subjuntivo Perfecto",
        "Subjuntivo Pluscuamperfecto",
        "Condicional Compuesto",
        "Futuro Perfecto",
      ];
    } else {
      orderedTags = TYPES_CONFIG.map((t) => t.tag);
    }

    return orderedTags
      .map((tag) => TYPES_CONFIG.find((t) => t.tag === tag))
      .filter((t): t is TenseConfig => !!t);
  }, [level]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observerOptions = {
      root: container,
      threshold: 0.6,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Update Header
          const category = (entry.target as HTMLElement).dataset.category;
          if (category) setActiveCategory(category);

          // Highlight Card
          container
            .querySelectorAll(".tense-card")
            .forEach((c) => c.classList.remove("active-card"));
          entry.target.classList.add("active-card");
        }
      });
    }, observerOptions);

    const cards = container.querySelectorAll(".tense-card");
    cards.forEach((card) => observer.observe(card));

    // Scroll to Present (or first item) on mount
    setTimeout(() => {
      const presentIndex = visibleTenses.findIndex(
        (t) => t.category === "present",
      );
      const targetIndex = presentIndex >= 0 ? presentIndex : 0;
      if (cards[targetIndex]) {
        cards[targetIndex].scrollIntoView({
          behavior: "auto",
          inline: "center",
        });
      }
    }, 0);

    return () => observer.disconnect();
  }, [visibleTenses]);

  const handleTenseClick = (tense: TenseConfig) => {
    // Check if tense needs regularity selection
    const needsRegularity = [
      "Presente",
      "Indefinido",
      "Futuro",
      "Subjuntivo",
      "Imperativo",
    ].includes(tense.tag);

    if (needsRegularity) {
      setSelectedTenseForRegularity(tense);
    } else {
      onSelect(tense, "all");
    }
  };

  return (
    <div className="w-full h-full flex flex-col relative">
      {/* Header */}
      <div className="pt-[15vh] pb-2.5 bg-bg z-10 relative flex justify-center items-center">
        <button
          onClick={onBack}
          className="absolute left-5 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm cursor-pointer border-none text-text-light hover:bg-slate-50 active:scale-95 transition-transform"
        >
          ←
        </button>
        <div className="flex items-center justify-center gap-2">
          <TimeBadge
            target="past"
            active={activeCategory === "past"}
            label="过去"
            color="var(--past-color)"
          />
          <div className="w-5 h-0.5 bg-slate-300"></div>
          <TimeBadge
            target="present"
            active={activeCategory === "present"}
            label="现在"
            color="var(--present-color)"
          />
          <div className="w-5 h-0.5 bg-slate-300"></div>
          <TimeBadge
            target="future"
            active={activeCategory === "future"}
            label="未来"
            color="var(--future-color)"
          />
        </div>
      </div>

      {/* Scroller */}
      <div
        id="scroller"
        ref={containerRef}
        className="flex-grow flex flex-row items-center overflow-x-auto snap-x snap-mandatory px-[7.5vw] gap-4 scrollbar-hide touch-pan-x w-full"
      >
        {visibleTenses.map((tense) => (
          <TenseCard
            key={tense.tag}
            tense={tense}
            onSelect={handleTenseClick}
          />
        ))}
      </div>

      <div className="text-center text-text-mute text-sm font-bold mb-10 animate-bounce-slow">
        ← 左右滑动切换时态 →
      </div>

      {/* Regularity Selection Overlay */}
      {selectedTenseForRegularity && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end justify-center animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl p-6 pb-12 animate-slide-up shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-text-dark m-0">
                {selectedTenseForRegularity.name} - 练习模式
              </h3>
              <button
                onClick={() => setSelectedTenseForRegularity(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center border-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => onSelect(selectedTenseForRegularity, "regular")}
                className="p-4 rounded-2xl bg-white border border-slate-200 text-text-dark font-bold text-lg active:scale-95 transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-0 shadow-sm"
              >
                规则变位
                <span className="block text-xs text-text-light font-normal mt-1">
                  只练习规则动词
                </span>
              </button>
              <button
                onClick={() =>
                  onSelect(selectedTenseForRegularity, "irregular")
                }
                className="p-4 rounded-2xl bg-white border border-slate-200 text-text-dark font-bold text-lg active:scale-95 transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-0 shadow-sm"
              >
                不规则变位
                <span className="block text-xs text-text-light font-normal mt-1">
                  只练习不规则动词
                </span>
              </button>
              <button
                onClick={() => onSelect(selectedTenseForRegularity, "all")}
                className="p-4 rounded-2xl bg-white border border-slate-200 text-text-dark font-bold text-lg active:scale-95 transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-0 shadow-sm"
              >
                混合练习
                <span className="block text-xs text-text-light font-normal mt-1">
                  所有动词混合出现
                </span>
              </button>
            </div>
          </div>
          <style>{`
                @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
                .animate-fade-in { animation: fade-in 0.2s ease-out; }
                .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
            `}</style>
        </div>
      )}
    </div>
  );
};

const TimeBadge: React.FC<{
  target: string;
  active: boolean;
  label: string;
  color: string;
}> = ({ active, label, color }) => (
  <div
    className={`px-3 py-1.5 rounded-full text-xs font-bold text-white transition-all duration-300 whitespace-nowrap
        ${active ? "opacity-100 scale-105 shadow-md grayscale-0" : "opacity-30 scale-90 grayscale"}`}
    style={{ backgroundColor: color }}
  >
    {label}
  </div>
);

const TenseCard: React.FC<{
  tense: TenseConfig;
  onSelect: (t: TenseConfig) => void;
}> = ({ tense, onSelect }) => {
  // In a real optimized list we might pass 'isActive' prop, but IntersectionObserver works well for this
  // We add a class 'tense-card' for the observer to target
  return (
    <div
      className="tense-card flex-shrink-0 w-[85vw] h-[65vh] max-h-[500px] bg-white rounded-3xl 
                       shadow-md snap-center flex flex-col items-center p-8 box-border relative 
                       transition-transform duration-300 border-2 border-transparent
                       data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:border-primary data-[active=true]:shadow-xl
                       scale-95 opacity-70"
      data-category={tense.category}
      id={tense.tag}
      // Logic to toggle data-active attribute based on intersection is tricky in React without state.
      // We can let the observer toggle the class or attribute directly on the DOM node for performance
      // as implemented in the useEffect above?
      // Actually, let's just make the observer add a class 'active-card' and use CSS/Tailwind arbitrary variants or just standard class.
    >
      <div
        className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white mb-5 shadow-sm"
        style={{ backgroundColor: tense.color }}
      >
        {tense.tag}
      </div>

      <div className="text-3xl font-extrabold text-text-dark mb-2.5">
        {tense.name}
      </div>

      <div className="text-sm text-text-light text-center leading-relaxed mb-8 max-w-[90%]">
        {tense.desc}
      </div>

      <div className="bg-slate-100 w-full p-4 rounded-2xl text-xs text-slate-600 text-center mt-auto mb-5">
        <strong>💡 速记规则</strong>
        <br />
        {tense.rule}
      </div>

      <button
        onClick={() => onSelect(tense)}
        className="w-full p-4 bg-primary text-white border-none rounded-2xl text-base font-bold 
                           shadow-lg shadow-indigo-500/30 cursor-pointer active:scale-95 transition-transform"
      >
        开始练习
      </button>
      <style>{`
                .tense-card.active-card {
                    transform: scale(1);
                    opacity: 1;
                    border-color: #6366f1;
                    box-shadow: 0 20px 40px -10px rgba(99, 102, 241, 0.2);
                }
            `}</style>
    </div>
  );
};
