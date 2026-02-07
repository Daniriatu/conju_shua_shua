import { useState } from "react";
import { LevelOverlay } from "./components/LevelOverlay";
import { TenseSelection } from "./components/TenseSelection";
import { PracticeScreen } from "./components/PracticeScreen";
import { Level, TenseConfig } from "./types";

function App() {
  const [level, setLevel] = useState<Level | null>(null);
  const [tense, setTense] = useState<TenseConfig | null>(null);
  const [regularity, setRegularity] = useState<"regular" | "irregular" | "all">(
    "all",
  );
  const [mode, setMode] = useState<"normal" | "mistake">("normal");

  return (
    <div className="w-screen h-screen bg-bg overflow-hidden flex flex-col font-sans text-text-dark">
        {mode === "mistake" ? (
          <PracticeScreen
            tense={{
              category: "present",
              name: "错题复习",
              tag: "Mistakes",
              jsonMood: "indicativo",
              jsonTense: "presente", // Fallback, logic will use mistake list
              color: "var(--primary-color)",
              desc: "Reviewing your mistakes",
              rule: "",
            }}
            level="A1" // Dummy level
            isMistakeMode={true}
            onExit={() => setMode("normal")}
          />
        ) : !level ? (
          <LevelOverlay
            onSelect={(l) => setLevel(l)}
            onMistakeMode={() => setMode("mistake")}
          />
        ) : !tense ? (
          <TenseSelection
            level={level}
            onSelect={(t, reg) => {
              setTense(t);
              setRegularity(reg || "all");
            }}
            onBack={() => setLevel(null)}
          />
        ) : (
          <PracticeScreen
            tense={tense}
            level={level}
            regularity={regularity}
            onExit={() => {
              setTense(null);
              setRegularity("all");
            }}
          />
        )}
      </div>
  );
}

export default App;
