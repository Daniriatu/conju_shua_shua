import React from "react";
import { Level } from "../types";

interface LevelOverlayProps {
  onSelect: (level: Level) => void;
  onMistakeMode: () => void;
}

export const LevelOverlay: React.FC<LevelOverlayProps> = ({
  onSelect,
  onMistakeMode,
}) => {
  return (
    <div className="fixed top-0 left-0 w-full h-full bg-[#f8fafc] z-[2000] flex flex-col items-center justify-center font-sans animate-fade-in">
      <div className="mb-4 text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-500 tracking-wider filter drop-shadow-sm">
        变位喜刷刷
      </div>
      <div className="text-lg font-bold text-slate-800  mt-4 mb-12 tracking-widest uppercase">
        请选择要刷的等级
      </div>

      <div className="grid grid-cols-2 gap-4 w-[85%] max-w-[400px]">
        {(["A1", "A2", "B1", "B2"] as Level[]).map((lvl) => (
          <button
            key={lvl}
            onClick={() => onSelect(lvl)}
            className="p-6 bg-white rounded-[24px] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] cursor-pointer 
                       transition-all duration-300 flex flex-col items-center gap-3 border border-transparent 
                       hover:border-primary hover:shadow-lg active:scale-98 group"
          >
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform">
              {lvl.startsWith("A") ? "🌱" : "🚀"}
            </div>
            <div className="text-xl font-bold text-slate-700">{lvl}</div>
          </button>
        ))}
      </div>

      <button
        onClick={onMistakeMode}
        className="mt-8 px-8 py-3 bg-red-50 text-red-500 font-bold rounded-full cursor-pointer 
                   border border-red-100 shadow-sm transition-all active:scale-95 hover:bg-red-100"
      >
        📖 错题本
      </button>
    </div>
  );
};
