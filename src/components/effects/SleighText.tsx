import { motion } from "framer-motion";

interface SleighTextProps {
  text: string;
  primaryColor?: string;
}

// One pass of the sleigh: it flies in from the left over the text line and the text is uncovered in
// its wake, then it flies on and leaves. The text shimmers at rest until the celebration ends.
const FLY_SECONDS = 2.8;
const REVEAL_END = 0.5; // share of the flight at which the sleigh reaches the end of the text
const SLEIGH_WIDTH = 420;
const SPARKLES = [0, 1, 2, 3, 4, 5];

function Reindeer({ x, nose }: { x: number; nose?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`} fill="#8b5a2b" stroke="#5c3a1a" strokeWidth="2" strokeLinejoin="round">
      <ellipse cx="30" cy="52" rx="26" ry="14" />
      <path d="M50 46 L62 28 L74 30 L72 40 L58 56Z" />
      <circle cx="73" cy="32" r="8" />
      <path d="M12 60 L8 84 M24 64 L22 86 M38 64 L42 84 M48 60 L54 80" fill="none" strokeWidth="4" strokeLinecap="round" />
      <path d="M70 24 L66 8 M66 12 L58 10 M70 22 L78 6 M77 11 L85 10" fill="none" stroke="#5c3a1a" strokeWidth="3" strokeLinecap="round" />
      {nose && <circle cx="81" cy="34" r="4.5" fill="#ff3b3b" stroke="none" />}
    </g>
  );
}

function SleighSvg() {
  return (
    <svg viewBox="0 0 420 110" width={SLEIGH_WIDTH} height="110" style={{ overflow: "visible" }}>
      {/* Reindeer pair, then the reins and the sleigh behind them */}
      <Reindeer x={250} nose />
      <Reindeer x={170} />
      <path d="M170 44 L120 56 M250 44 L170 44" stroke="#f2c94c" strokeWidth="2" fill="none" />
      <path d="M10 52 L120 52 L112 86 Q80 96 40 90 Q14 84 10 52Z" fill="#d62828" stroke="#8f1020" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M2 98 Q60 106 124 94 Q132 92 128 84" fill="none" stroke="#f2c94c" strokeWidth="5" strokeLinecap="round" />
      <circle cx="56" cy="38" r="14" fill="#f5cba7" />
      <path d="M40 36 C42 14 60 8 76 14 C70 22 72 30 74 36Z" fill="#d62828" />
      <circle cx="78" cy="14" r="5" fill="#fdfaf3" />
      <rect x="38" y="31" width="38" height="8" rx="4" fill="#fdfaf3" />
      <path d="M60 44 Q80 40 88 56 L70 56Z" fill="#fdfaf3" />
      <ellipse cx="26" cy="46" rx="16" ry="12" fill="#a0522d" stroke="#6b3410" strokeWidth="2" />
    </svg>
  );
}

export default function SleighText({ text, primaryColor }: SleighTextProps) {
  const glow = primaryColor ?? "#ffffff";

  return (
    <div
      style={{
        width: "100%",
        height: "500px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        overflow: "visible",
        userSelect: "none",
      }}
    >
      <div style={{ position: "relative", display: "inline-block" }}>
        <motion.span
          data-testid="sleigh-text"
          initial={{ clipPath: "inset(-40% 100% -40% 0)" }}
          animate={{ clipPath: ["inset(-40% 100% -40% 0)", "inset(-40% 0% -40% 0)", "inset(-40% 0% -40% 0)"] }}
          transition={{ duration: FLY_SECONDS, times: [0, REVEAL_END, 1], ease: "linear" }}
          style={{ display: "inline-block", whiteSpace: "nowrap", position: "relative" }}
        >
          <motion.span
            animate={{ textShadow: [`0 0 14px ${glow}, 0 4px 10px rgba(0,0,0,0.9)`, `0 0 34px #f2c94c, 0 4px 10px rgba(0,0,0,0.9)`, `0 0 14px ${glow}, 0 4px 10px rgba(0,0,0,0.9)`] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: 1.4 }}
            style={{ fontSize: "85px", fontWeight: 900, fontFamily: "'Impact','Arial Black', sans-serif", textTransform: "uppercase", color: "#ffffff" }}
          >
            {text}
          </motion.span>
        </motion.span>

        <motion.div
          data-testid="sleigh"
          initial={{ left: "0%", x: -SLEIGH_WIDTH - 200 }}
          animate={{ left: ["0%", "100%", "100%"], x: [-SLEIGH_WIDTH - 200, -SLEIGH_WIDTH * 0.3, 1200], y: [0, -14, 0] }}
          transition={{ duration: FLY_SECONDS, times: [0, REVEAL_END, 1], ease: "easeInOut" }}
          style={{ position: "absolute", top: -120, pointerEvents: "none" }}
        >
          <SleighSvg />
          {SPARKLES.map(i => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0], y: [0, 50 + i * 8], scale: [0.4, 1, 0.3] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              style={{ position: "absolute", left: 10 + i * 22, top: 90, color: i % 2 ? "#f2c94c" : "#ffffff", fontSize: 20 }}
            >
              ✦
            </motion.span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
