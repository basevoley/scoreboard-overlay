import { motion } from "framer-motion";

interface GiftTextProps {
  text: string;
  primaryColor?: string;
}

// A gift box drops in below the middle and bounces; its lid pops off in a burst of confetti and
// the text rises out of the box to its place above it.
const OPEN_SECONDS = 0.9; // when the lid pops
const BOX_Y = 135; // resting offset of the box below the text line
const CONFETTI_COLORS = ["#d62828", "#f2c94c", "#2e8b57", "#3b82f6", "#ffffff", "#e67e22"];
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const angle = -Math.PI / 2 + ((i / 18) * 2 - 1) * 1.15; // fan upwards
  const dist = 190 + (i % 4) * 55;
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length], spin: (i % 2 ? 1 : -1) * (240 + i * 20) };
});

function GiftBox() {
  return (
    <svg viewBox="0 0 120 110" width="150" height="138" style={{ overflow: "visible" }} aria-hidden="true">
      <rect x="10" y="40" width="100" height="66" rx="4" fill="#d62828" stroke="#8f1020" strokeWidth="2.5" />
      <rect x="52" y="40" width="16" height="66" fill="#f2c94c" />
    </svg>
  );
}

function GiftLid() {
  return (
    <svg viewBox="0 0 120 50" width="150" height="62" style={{ overflow: "visible" }} aria-hidden="true">
      <rect x="4" y="22" width="112" height="24" rx="4" fill="#e03a3a" stroke="#8f1020" strokeWidth="2.5" />
      <rect x="52" y="22" width="16" height="24" fill="#f2c94c" />
      <path d="M60 22 C40 -4 18 4 30 18 C38 24 54 22 60 22Z M60 22 C80 -4 102 4 90 18 C82 24 66 22 60 22Z" fill="#f2c94c" stroke="#a8841a" strokeWidth="2" />
    </svg>
  );
}

export default function GiftText({ text, primaryColor }: GiftTextProps) {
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
      {/* The box: drops, bounces, then stays */}
      <motion.div
        data-testid="gift"
        initial={{ y: -800 }}
        animate={{ y: [-800, BOX_Y, BOX_Y - 60, BOX_Y, BOX_Y - 18, BOX_Y] }}
        transition={{ duration: OPEN_SECONDS, times: [0, 0.45, 0.65, 0.82, 0.92, 1], ease: "easeIn" }}
        style={{ position: "absolute" }}
      >
        <GiftBox />
        <motion.div
          initial={{ y: -2 }}
          animate={{ y: [-2, -2, -150], x: [0, 0, 70], rotate: [0, 0, 35], opacity: [1, 1, 0] }}
          transition={{ delay: 0, duration: OPEN_SECONDS + 0.8, times: [0, OPEN_SECONDS / (OPEN_SECONDS + 0.8), 1], ease: "easeOut" }}
          style={{ position: "absolute", left: 0, top: 14 }}
        >
          <GiftLid />
        </motion.div>
      </motion.div>

      {CONFETTI.map((c, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={{ opacity: 0, x: 0, y: BOX_Y - 20 }}
          animate={{ opacity: [0, 1, 1, 0], x: c.x, y: [BOX_Y - 20, BOX_Y - 20 + c.y, BOX_Y + 120], rotate: c.spin }}
          transition={{ delay: OPEN_SECONDS, duration: 1.4, ease: "easeOut" }}
          style={{ position: "absolute", width: 12, height: 18, background: c.color }}
        />
      ))}

      <motion.span
        data-testid="gift-text"
        initial={{ y: BOX_Y - 20, scale: 0.2, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ delay: OPEN_SECONDS, type: "spring", stiffness: 120, damping: 12, opacity: { delay: OPEN_SECONDS, duration: 0.1 } }}
        style={{
          position: "absolute",
          top: "calc(50% - 60px)",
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
      </motion.span>
    </div>
  );
}
