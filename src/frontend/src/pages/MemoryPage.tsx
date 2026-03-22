import { playComplete, playXP } from "@/lib/sounds";
import { useState } from "react";

const FLASHCARD_DECKS = [
  {
    id: "science",
    name: "🔬 Science",
    cards: [
      {
        front: "What is Newton's 2nd law?",
        back: "F = ma (Force equals mass times acceleration)",
      },
      {
        front: "What is the speed of light?",
        back: "~299,792,458 m/s (approximately 3 × 10⁸ m/s)",
      },
      {
        front: "What is photosynthesis?",
        back: "Process where plants convert sunlight + CO₂ + water into glucose and oxygen",
      },
      {
        front: "What is DNA?",
        back: "Deoxyribonucleic acid — the molecule carrying genetic instructions in all living organisms",
      },
    ],
  },
  {
    id: "math",
    name: "📐 Math",
    cards: [
      {
        front: "What is the Pythagorean theorem?",
        back: "a² + b² = c² (for right triangles)",
      },
      { front: "Derivative of sin(x)?", back: "cos(x)" },
      { front: "Area of a circle?", back: "π × r²" },
      {
        front: "What is an integral?",
        back: "The area under a curve — the inverse of differentiation",
      },
    ],
  },
  {
    id: "history",
    name: "🏛️ History",
    cards: [
      {
        front: "When did WW2 end?",
        back: "1945 — VE Day: May 8, VJ Day: September 2",
      },
      {
        front: "Who invented the printing press?",
        back: "Johannes Gutenberg (~1440)",
      },
      {
        front: "When did the moon landing happen?",
        back: "July 20, 1969 — Apollo 11, Neil Armstrong",
      },
    ],
  },
];

const NUMBER_SEQUENCES = [
  [3, 7, 1, 9, 4],
  [8, 2, 6, 0, 5, 3],
  [1, 4, 7, 2, 8, 5, 9],
  [9, 3, 6, 1, 7, 4, 2, 8],
];

export function MemoryPage() {
  const [selectedDeck, setSelectedDeck] = useState(FLASHCARD_DECKS[0]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [scores, setScores] = useState({ recalled: 0, missed: 0 });
  const [mode, setMode] = useState<"flashcard" | "quiz" | "memory" | "recall">(
    "flashcard",
  );
  // Quiz
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  // Number memory
  const [seqIdx, setSeqIdx] = useState(0);
  const [showSeq, setShowSeq] = useState(false);
  const [userSeq, setUserSeq] = useState("");
  const [seqResult, setSeqResult] = useState<"correct" | "wrong" | null>(null);
  // Recall
  const [recallText, setRecallText] = useState("");
  const [recallSaved, setRecallSaved] = useState(false);

  const card = selectedDeck.cards[cardIndex];
  const quizCard = selectedDeck.cards[quizIdx % selectedDeck.cards.length];
  const sequence = NUMBER_SEQUENCES[seqIdx % NUMBER_SEQUENCES.length];

  const getQuizOptions = () => {
    const correct = quizCard.back;
    const others = selectedDeck.cards
      .filter((_, i) => i !== quizIdx % selectedDeck.cards.length)
      .map((c) => c.back)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [correct, ...others].sort(() => Math.random() - 0.5);
  };

  const [quizOptions] = useState(() => getQuizOptions());
  const [liveOptions, setLiveOptions] = useState(quizOptions);

  const nextCard = () => {
    setFlipped(false);
    setTimeout(
      () => setCardIndex((i) => (i + 1) % selectedDeck.cards.length),
      150,
    );
  };

  const handleRecall = (recalled: boolean) => {
    setScores((s) => ({
      recalled: s.recalled + (recalled ? 1 : 0),
      missed: s.missed + (recalled ? 0 : 1),
    }));
    if (recalled) playComplete();
    nextCard();
  };

  const handleQuizAnswer = (optIdx: number) => {
    if (quizAnswered) return;
    setSelectedAnswer(optIdx);
    setQuizAnswered(true);
    const correct = liveOptions[optIdx] === quizCard.back;
    if (correct) {
      setQuizScore((s) => s + 1);
      playComplete();
    }
  };

  const nextQuiz = () => {
    setQuizIdx((i) => i + 1);
    setQuizAnswered(false);
    setSelectedAnswer(null);
    setLiveOptions(getQuizOptions());
  };

  const checkSeq = () => {
    const input = userSeq.replace(/\s+/g, "").split("").map(Number);
    const correct = JSON.stringify(input) === JSON.stringify(sequence);
    setSeqResult(correct ? "correct" : "wrong");
    if (correct) {
      playComplete();
      playXP();
    }
    setTimeout(() => {
      setSeqResult(null);
      setUserSeq("");
      setSeqIdx((i) => i + 1);
      setShowSeq(false);
    }, 2000);
  };

  const tabs = ["flashcard", "quiz", "memory", "recall"] as const;
  const tabLabels = {
    flashcard: "🎴 Flashcards",
    quiz: "❓ Quiz",
    memory: "🔢 Number Memory",
    recall: "✍️ Recall Day",
  };

  return (
    <div className="space-y-6">
      <div className="fade-up">
        <h1 className="text-2xl font-display font-bold">Memory Boost</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Train your brain, sharpen your mind
        </p>
      </div>

      {/* Mode tabs */}
      <div
        className="flex gap-2 flex-wrap fade-up-delay-1"
        data-ocid="memory.filter.tab"
      >
        {tabs.map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setMode(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              mode === t
                ? "text-white"
                : "glass text-muted-foreground hover:text-foreground"
            }`}
            style={mode === t ? { background: "oklch(0.52 0.24 290)" } : {}}
            data-ocid={`memory.${t}.tab`}
          >
            {tabLabels[t]}
          </button>
        ))}
      </div>

      {/* Flashcard mode */}
      {mode === "flashcard" && (
        <div className="space-y-4 fade-up">
          {/* Deck selector */}
          <div className="flex gap-2">
            {FLASHCARD_DECKS.map((deck) => (
              <button
                type="button"
                key={deck.id}
                onClick={() => {
                  setSelectedDeck(deck);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedDeck.id === deck.id
                    ? "text-white"
                    : "glass text-muted-foreground"
                }`}
                style={
                  selectedDeck.id === deck.id
                    ? { background: "oklch(0.65 0.2 50 / 0.8)" }
                    : {}
                }
                data-ocid={`memory.deck.${deck.id}.button`}
              >
                {deck.name}
              </button>
            ))}
          </div>

          {/* Flip card */}
          <button
            type="button"
            className="flip-card h-48 cursor-pointer w-full"
            onClick={() => setFlipped((f) => !f)}
            data-ocid="memory.flashcard.canvas_target"
          >
            <div className={`flip-card-inner ${flipped ? "flipped" : ""}`}>
              <div className="flip-card-front glass-card">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-2">
                    Question — Click to reveal
                  </div>
                  <div className="text-lg font-display font-semibold text-foreground">
                    {card.front}
                  </div>
                </div>
              </div>
              <div
                className="flip-card-back"
                style={{
                  background: "oklch(0.16 0.04 290 / 0.95)",
                  border: "1px solid oklch(0.52 0.24 290 / 0.3)",
                }}
              >
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-2">
                    Answer
                  </div>
                  <div className="text-base font-semibold text-foreground">
                    {card.back}
                  </div>
                </div>
              </div>
            </div>
          </button>

          {/* Recall buttons */}
          {flipped && (
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => handleRecall(false)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold badge-red"
                data-ocid="memory.missed.button"
              >
                ❌ Missed
              </button>
              <button
                type="button"
                onClick={() => handleRecall(true)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold badge-green"
                data-ocid="memory.recalled.button"
              >
                ✅ Recalled
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              <span className="badge-green px-3 py-1 rounded-full text-xs">
                ✅ {scores.recalled} recalled
              </span>
              <span className="badge-red px-3 py-1 rounded-full text-xs">
                ❌ {scores.missed} missed
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {cardIndex + 1}/{selectedDeck.cards.length}
            </span>
          </div>
        </div>
      )}

      {/* Quiz mode */}
      {mode === "quiz" && (
        <div className="space-y-4 fade-up">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-muted-foreground">
                Score: {quizScore}
              </span>
              <span className="text-xs text-muted-foreground">
                Q{(quizIdx % selectedDeck.cards.length) + 1}/
                {selectedDeck.cards.length}
              </span>
            </div>
            <div className="text-lg font-display font-semibold text-foreground mb-6 text-center">
              {quizCard.front}
            </div>
            <div className="grid grid-cols-1 gap-3">
              {liveOptions.map((opt, i) => {
                let style: React.CSSProperties = {};
                let cls = "glass text-foreground";
                if (quizAnswered) {
                  if (opt === quizCard.back) {
                    cls = "badge-green";
                  } else if (i === selectedAnswer) {
                    cls = "badge-red";
                  }
                }
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => handleQuizAnswer(i)}
                    className={`px-4 py-3 rounded-xl text-sm text-left transition-all ${cls}`}
                    style={style}
                    data-ocid={`memory.quiz.option.${i + 1}`}
                  >
                    {String.fromCharCode(65 + i)}. {opt}
                  </button>
                );
              })}
            </div>
            {quizAnswered && (
              <button
                type="button"
                onClick={nextQuiz}
                className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "oklch(0.52 0.24 290)" }}
                data-ocid="memory.quiz.next_button"
              >
                Next Question →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Number memory */}
      {mode === "memory" && (
        <div className="glass-card p-6 space-y-5 fade-up">
          <h2 className="font-display font-bold">Number Memory</h2>
          <p className="text-muted-foreground text-sm">
            Memorize the sequence, then type it back.
          </p>
          {!showSeq ? (
            <button
              type="button"
              onClick={() => setShowSeq(true)}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white"
              style={{ background: "oklch(0.52 0.24 290)" }}
              data-ocid="memory.number.show_button"
            >
              Show Sequence
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-3 justify-center py-4">
                {sequence.map((n, i) => (
                  <div
                    key={i}
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold"
                    style={{
                      background: "oklch(0.52 0.24 290 / 0.3)",
                      color: "oklch(0.75 0.18 290)",
                    }}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <input
                type="text"
                placeholder={`Type ${sequence.length} numbers (no spaces)...`}
                value={userSeq}
                onChange={(e) => setUserSeq(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-center"
                data-ocid="memory.number.input"
              />
              <button
                type="button"
                onClick={checkSeq}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "oklch(0.52 0.24 290)" }}
                data-ocid="memory.number.check_button"
              >
                Check Answer
              </button>
              {seqResult && (
                <div
                  className={`text-center font-bold text-lg ${seqResult === "correct" ? "" : ""}`}
                  style={{
                    color:
                      seqResult === "correct"
                        ? "oklch(0.7 0.18 145)"
                        : "oklch(0.7 0.2 25)",
                  }}
                >
                  {seqResult === "correct"
                    ? "🎉 Correct! Well done!"
                    : "❌ Wrong! Try again."}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Recall day */}
      {mode === "recall" && (
        <div className="glass-card p-6 space-y-4 fade-up">
          <h2 className="font-display font-bold">Recall Your Day</h2>
          <p className="text-muted-foreground text-sm">
            Write down everything you remember about today. This strengthens
            memory consolidation.
          </p>
          <textarea
            rows={8}
            placeholder="What happened today? What did you learn? What are you grateful for?"
            value={recallText}
            onChange={(e) => setRecallText(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm resize-none"
            data-ocid="memory.recall.textarea"
          />
          <button
            type="button"
            onClick={() => {
              if (recallText.trim()) {
                setRecallSaved(true);
                playComplete();
                setTimeout(() => setRecallSaved(false), 3000);
              }
            }}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "oklch(0.52 0.24 290)" }}
            data-ocid="memory.recall.submit_button"
          >
            {recallSaved ? "✅ Saved!" : "Save Reflection"}
          </button>
        </div>
      )}
    </div>
  );
}
