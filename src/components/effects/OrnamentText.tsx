import { motion } from "framer-motion";

interface OrnamentTextProps {
  text: string;
  primaryColor?: string;
}

// The text drops in hanging from a string and swings to rest like a bauble on a tree, while
// baubles fall from above and bounce along its lower edge. All of it settles within ~2 s.
const STRING_LENGTH = 420;
const BAUBLE_COLORS = ["#d62828", "#f2c94c", "#2e8b57", "#3b82f6", "#c0c7cf", "#d62828", "#f2c94c", "#2e8b57"];
const BAUBLE_SIZE = 46;

function Bauble({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 46 56" width={BAUBLE_SIZE} height={BAUBLE_SIZE * 56 / 46} aria-hidden="true">
      <rect x="18" y="0" width="10" height="9" rx="2" fill="#f2c94c" stroke="#a8841a" strokeWidth="1.2" />
      <circle cx="23" cy="33" r="21" fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth="1.5" />
      <path d="M8 30 Q23 40 38 30" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="15" cy="22" rx="5" ry="8" fill="rgba(255,255,255,0.45)" transform="rotate(25 15 22)" />
    </svg>
  );
}

export default function OrnamentText({ text, primaryColor }: OrnamentTextProps) {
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
        <motion.div
          data-testid="ornament-text"
          initial={{ y: -STRING_LENGTH - 300, rotate: -14 }}
          animate={{ y: 0, rotate: [-14, 9, -5, 2, 0] }}
          transition={{
            y: { type: "spring", stiffness: 70, damping: 11 },
            rotate: { duration: 1.9, times: [0, 0.3, 0.55, 0.8, 1], ease: "easeInOut" },
          }}
          style={{ transformOrigin: `50% -${STRING_LENGTH}px`, position: "relative" }}
        >
          <div
            aria-hidden="true"
            style={{ position: "absolute", left: "50%", top: -STRING_LENGTH, width: 3, height: STRING_LENGTH, background: "#f2c94c", transform: "translateX(-50%)" }}
          />
          <span
            style={{
              display: "inline-block",
              whiteSpace: "nowrap",
              fontSize: "85px",
              fontWeight: 900,
              fontFamily: "'Impact','Arial Black', sans-serif",
              textTransform: "uppercase",
              color: "#ffffff",
              textShadow: `0 0 18px ${glow}, 0 4px 10px rgba(0,0,0,0.9)`,
            }}
          >
            {text}
          </span>
        </motion.div>

        {BAUBLE_COLORS.map((color, i) => (
          <motion.div
            key={i}
            data-testid="bauble"
            initial={{ y: -900, opacity: 0 }}
            animate={{ y: [-900, 0, -70, 0, -20, 0], opacity: 1 }}
            transition={{ duration: 1.5, times: [0, 0.42, 0.62, 0.78, 0.9, 1], ease: "easeIn", delay: 0.25 + i * 0.1, opacity: { duration: 0.01, delay: 0.25 + i * 0.1 } }}
            style={{
              position: "absolute",
              top: "100%",
              marginTop: i % 2 ? -28 : -8,
              left: `${((i + 0.5) / BAUBLE_COLORS.length) * 100}%`,
              marginLeft: -BAUBLE_SIZE / 2,
              pointerEvents: "none",
            }}
          >
            <Bauble color={color} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
