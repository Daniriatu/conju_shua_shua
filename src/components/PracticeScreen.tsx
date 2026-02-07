import React, { useEffect, useState, useRef } from "react";
import { CardData, Level, TenseConfig, Verb, Regularity } from "../types";
import { TYPES_CONFIG } from "../constants";
import {
  saveProgress,
  getForgottenMistakes,
  removeFromForgotten,
} from "../utils/storage";

interface PracticeScreenProps {
  tense: TenseConfig;
  level: Level;
  regularity?: Regularity;
  onExit: () => void;
  isMistakeMode?: boolean;
}

export const PracticeScreen: React.FC<PracticeScreenProps> = ({
  tense,
  level,
  regularity = "all",
  onExit,
  isMistakeMode = false,
}) => {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);

  // Load and generate cards
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const response = await fetch("/verb_data.json");
        if (!response.ok) throw new Error("Failed to load");
        const allVerbs: Verb[] = await response.json();

        let newCards: CardData[] = [];

        if (isMistakeMode) {
          const mistakes = getForgottenMistakes();
          if (mistakes.length === 0) {
            if (isMounted) {
              setCards([]);
              setLoading(false);
            }
            return;
          }

          // In Mistake Mode, different cards might have different tenses.
          // We iterate through mistakes and generate cards.
          newCards = mistakes
            .map((record) => {
              const verb = allVerbs.find((v) => v.infinitive === record.verb);
              if (!verb) return null;

              // Find tense config for this mistake
              const tenseCfg = TYPES_CONFIG.find(
                (t) => t.tag === record.tenseTag,
              );
              if (!tenseCfg) return null;

              const moodObj = verb.moods[tenseCfg.jsonMood];
              if (!moodObj) return null;
              const tenseArr = moodObj[tenseCfg.jsonTense];
              if (!tenseArr || tenseArr.length === 0) return null;

              const form =
                tenseArr[Math.floor(Math.random() * tenseArr.length)];

              return {
                id: Math.random().toString(36),
                verb: verb.infinitive,
                pronoun: form.pr,
                tense: tenseCfg.name,
                tenseTag: tenseCfg.tag,
                answer: form.c[0],
                definition: verb.meaning_cn,
                conjugations: tenseArr,
              };
            })
            .filter((c): c is CardData => c !== null);

          // Shuffle mistakes
          newCards = newCards.sort(() => 0.5 - Math.random());
        } else {
          // Normal Mode
          // Filter by Level (Cumulative: A2 includes A1, etc.)
          const LEVEL_WEIGHTS: Record<string, number> = {
            A1: 1,
            A2: 2,
            B1: 3,
            B2: 4,
            C1: 5,
            C2: 6,
          };

          const targetWeight = LEVEL_WEIGHTS[level] || 0;

          // Filter: verb level weight <= selected level weight
          let candidates = allVerbs.filter((v) => {
            const vWeight = LEVEL_WEIGHTS[v.level] || 0;
            return vWeight > 0 && vWeight <= targetWeight;
          });

          // Filter by Regularity
          if (regularity === "regular") {
            candidates = candidates.filter(
              (v) => !v.tags.includes("irregular"),
            );
          } else if (regularity === "irregular") {
            candidates = candidates.filter((v) => v.tags.includes("irregular"));
          }

          // Random 10
          const selectedVerbs = candidates
            .sort(() => 0.5 - Math.random())
            .slice(0, 10);

          // Map
          newCards = selectedVerbs
            .map((v) => {
              const moodObj = v.moods[tense.jsonMood];
              if (!moodObj) return null;
              const tenseArr = moodObj[tense.jsonTense];
              if (!tenseArr || tenseArr.length === 0) return null;

              const form =
                tenseArr[Math.floor(Math.random() * tenseArr.length)];
              return {
                id: Math.random().toString(36),
                verb: v.infinitive,
                pronoun: form.pr,
                tense: tense.name,
                tenseTag: tense.tag,
                answer: form.c[0],
                definition: v.meaning_cn,
                conjugations: tenseArr,
              };
            })
            .filter((c): c is CardData => c !== null);
        }

        if (isMounted) {
          setCards(newCards);
        }
      } catch (err) {
        if (isMounted) {
          console.error(err);
          alert("无法加载数据");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [tense, level, isMistakeMode]);

  const handleSwipe = (direction: "left" | "right") => {
    // Save Result
    const currentCard = cards[0];
    if (currentCard) {
      if (direction === "right") {
        saveProgress(currentCard.verb, currentCard.tenseTag, "remembered");
        if (isMistakeMode) {
          removeFromForgotten(currentCard.verb, currentCard.tenseTag);
        }
      } else {
        saveProgress(currentCard.verb, currentCard.tenseTag, "forgotten");
      }
    }

    setCards((prev) => prev.slice(1));
  };

  const triggerSwipe = (dir: "left" | "right") => {
    if (topCardRef.current) {
      topCardRef.current.triggerSwipe(dir);
    }
  };

  const topCardRef = useRef<{
    triggerSwipe: (d: "left" | "right") => void;
  } | null>(null);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-bg relative animate-fade-in">
      {/* Top Controls */}
      <div className="absolute top-24 left-5 w-full pr-10 z-50 flex gap-4 items-center">
        <div
          onClick={onExit}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm cursor-pointer font-bold text-text-light hover:bg-slate-50"
        >
          ←
        </div>
        <div className="text-text-light font-bold">
          {cards.length === 0 && !loading
            ? "完成！"
            : `剩余卡片: ${cards.length}`}
        </div>
      </div>

      {/* Card Container */}
      <div className="relative w-[300px] h-[420px] perspective-1000">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-text-mute">
            Loading...
          </div>
        )}

        {!loading &&
          cards.map((card, index) => (
            <SwipeableCard
              key={card.id}
              data={card}
              index={index}
              total={cards.length}
              onSwipeComplete={handleSwipe}
              ref={index === 0 ? topCardRef : null}
            />
          ))}

        {!loading && cards.length === 0 && (
          <div className="text-center pt-24 text-slate-500">
            <h2 className="text-4xl mb-2">🎉</h2>
            <p>没有卡片了</p>
            <button
              onClick={onExit}
              className="mt-5 px-5 py-2.5 rounded-xl border-none bg-slate-200 cursor-pointer"
            >
              返回
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-10 flex gap-6">
        <button
          onClick={() => triggerSwipe("left")}
          className="w-36 h-16 rounded-2xl border-none bg-white shadow-[0_4px_12px_rgba(0,0,0,0.1)] text-lg font-bold cursor-pointer 
                     flex items-center justify-center text-red-500 active:scale-95 transition-all hover:bg-red-50 hover:shadow-md"
        >
          再战
        </button>
        <button
          onClick={() => triggerSwipe("right")}
          className="w-36 h-16 rounded-2xl border-none bg-white shadow-[0_4px_12px_rgba(0,0,0,0.1)] text-lg font-bold cursor-pointer 
                     flex items-center justify-center text-emerald-600 active:scale-95 transition-all hover:bg-emerald-50 hover:shadow-md"
        >
          拿捏
        </button>
      </div>
    </div>
  );
};

// --- SwipeableCard Component ---

interface SwipeableCardProps {
  data: CardData;
  index: number;
  total: number;
  onSwipeComplete: (dir: "left" | "right") => void;
}

// We use forwardRef to expose imperative swipe trigger
const SwipeableCard = React.forwardRef<
  { triggerSwipe: (d: "left" | "right") => void },
  SwipeableCardProps
>(({ data, index, total, onSwipeComplete }, ref) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isGentlyReleased, setIsGentlyReleased] = useState(false); // For return animation
  const [swipeDir, setSwipeDir] = useState<"left" | "right" | null>(null); // For fly out animation

  const startPos = useRef({ x: 0, y: 0 });
  const startTime = useRef(0);

  // Expose trigger
  React.useImperativeHandle(ref, () => ({
    triggerSwipe: (dir) => {
      setSwipeDir(dir);
      setTimeout(() => {
        onSwipeComplete(dir);
      }, 300); // Wait for animation
    },
  }));

  // Stack Styles
  const styleIndex = index; // 0 is top
  const yOffset = styleIndex * 4;
  const scale = 1 - styleIndex * 0.05;
  const zIndex = total - styleIndex;

  // Mouse/Touch Handlers
  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (index !== 0) return;
    setIsDragging(true);
    setIsGentlyReleased(false);
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    startPos.current = { x: clientX, y: clientY };
    startTime.current = Date.now();
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY; // Just tracking, but visual move is mainly X

    const dx = clientX - startPos.current.x;
    setOffset({ x: dx, y: 0 }); // We only move X visually for tilt effect
  };

  const handleEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const duration = Date.now() - startTime.current;
    const dx = offset.x;

    // Click check (Flip)
    if (Math.abs(dx) < 5 && duration < 50) {
      setIsFlipped(!isFlipped);
      setOffset({ x: 0, y: 0 });
      return;
    }

    // Swipe Threshold
    if (dx > 100) {
      // Right
      setSwipeDir("right");
      setTimeout(() => onSwipeComplete("right"), 300);
    } else if (dx < -100) {
      // Left
      setSwipeDir("left");
      setTimeout(() => onSwipeComplete("left"), 300);
    } else {
      // Reset
      setIsGentlyReleased(true);
      setOffset({ x: 0, y: 0 });
    }
  };

  // Calculate Transform
  let transform = `translateY(${yOffset}px) scale(${scale})`;
  let rotate = 0;

  if (index === 0) {
    if (swipeDir) {
      const flyX = swipeDir === "right" ? 1000 : -1000;
      const flyRot = swipeDir === "right" ? 30 : -30;
      transform = `translate(${flyX}px, 50px) rotate(${flyRot}deg)`;
    } else if (isDragging || isGentlyReleased) {
      rotate = offset.x * 0.1;
      transform = `translate(${offset.x}px, ${offset.y}px) rotate(${rotate}deg)`;
    }
  }

  // Flipped state
  const rotateY = isFlipped ? "rotateY(180deg)" : "";

  return (
    <div
      className={`absolute w-full h-full rounded-[20px] shadow-lg cursor-grab select-none bg-white border-2 border-slate-50 box-border ${index === 0 ? "preserve-3d" : ""}`}
      style={{
        zIndex,
        transform: `${transform} ${rotateY}`,
        transition:
          isGentlyReleased || swipeDir ? "transform 0.3s ease-out" : "none",
        pointerEvents: index === 0 && !swipeDir ? "auto" : "none",
      }}
      onMouseDown={handleStart}
      onTouchStart={handleStart}
      onMouseMove={handleMove}
      onTouchMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchEnd={handleEnd}
    >
      {/* Front */}
      <div className="absolute w-full h-full backface-hidden flex flex-col items-center justify-center p-5 z-20 bg-white rounded-[20px]">
        <div className="text-xs tracking-widest text-text-mute uppercase mb-2.5">
          {data.tense}
        </div>
        <h2 className="text-4xl font-extrabold m-0">{data.verb}</h2>
        <div className="w-10 h-1 bg-yellow-400 my-4"></div>
        <div className="text-2xl text-text-light mt-2.5">{data.pronoun}</div>
        <div className="absolute bottom-5 text-xs opacity-50">点击翻看答案</div>
      </div>

      {/* Back */}
      <div className="absolute w-full h-full backface-hidden flex flex-col items-center justify-center p-5 z-10 bg-slate-800 text-white rounded-[20px] [transform:rotateY(180deg)]">
        <h2 className="text-4xl font-bold text-yellow-400 m-0 mb-6 text-center">
          {data.answer}
        </h2>
      </div>
    </div>
  );
});
