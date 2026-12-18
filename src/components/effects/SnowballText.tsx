import { motion } from "framer-motion";

interface SnowballTextProps {
  text: string;
  primaryColor?: string;
}

// A snowball flies in from the lower left, growing as it nears, and splats in the middle of the
// screen; the text bursts out of the splat and a little snow keeps falling off the letters.
const HIT_SECONDS = 0.7; // when the ball lands and the splat and the text start
const DROPLETS = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 + 0.3;
  const dist = 150 + (i % 3) * 45;
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.7, size: 14 + (i % 4) * 5 };
});
const FLAKES = Array.from({ length: 12 }, (_, i) => ({ left: `${(i + 0.5) * (100 / 12)}%`, delay: HIT_SECONDS + 0.3 + (i % 4) * 0.25, size: 6 + (i % 3) * 3 }));

const snowGradient = "radial-gradient(circle at 35% 30%, #ffffff 0%, #eaf4fb 55%, #bcd6ea 100%)";

export default function SnowballText({ text, primaryColor }: SnowballTextProps) {
  const glow = primaryColor ?? "#9fd3ff";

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
      <motion.div
        data-testid="snowball"
        initial={{ x: -900, y: 260, scale: 0.25, opacity: 1 }}
        animate={{ x: [-900, 0], y: [260, -90, 0], scale: [0.25, 1.4], opacity: [1, 1, 0] }}
        transition={{ duration: HIT_SECONDS, times: [0, 0.97, 1], ease: "easeIn", y: { duration: HIT_SECONDS, times: [0, 0.55, 1], ease: "easeOut" } }}
        style={{ position: "absolute", width: 90, height: 90, borderRadius: "50%", background: snowGradient, boxShadow: "0 0 18px rgba(255,255,255,0.7)" }}
      />

      {/* Splat: a flash of snow and droplets thrown outwards */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.7, 2.1], opacity: [0, 1, 0] }}
        transition={{ delay: HIT_SECONDS, duration: 0.55, times: [0, 0.3, 1], ease: "easeOut" }}
        style={{ position: "absolute", width: 220, height: 220, borderRadius: "46% 54% 50% 50% / 55% 45% 55% 45%", background: snowGradient }}
      />
      {DROPLETS.map((d, i) => (
        <motion.div
          key={i}
          aria-hidden="true"
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
          animate={{ x: d.x, y: [0, d.y - 40, d.y + 60], opacity: [0, 1, 0], scale: 1 }}
          transition={{ delay: HIT_SECONDS, duration: 0.8, ease: "easeOut" }}
          style={{ position: "absolute", width: d.size, height: d.size, borderRadius: "50%", background: snowGradient }}
        />
      ))}

      <div style={{ position: "relative", display: "inline-block" }}>
        <motion.span
          data-testid="snowball-text"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.25, 1], opacity: 1 }}
          transition={{ delay: HIT_SECONDS, duration: 0.5, times: [0, 0.6, 1], opacity: { delay: HIT_SECONDS, duration: 0.05 } }}
          style={{
            display: "inline-block",
            whiteSpace: "nowrap",
            fontSize: "85px",
            fontWeight: 900,
            fontFamily: "'Impact','Arial Black', sans-serif",
            textTransform: "uppercase",
            color: "#ffffff",
            WebkitTextStroke: "2px #bcd6ea",
            textShadow: `0 0 20px ${glow}, 0 4px 10px rgba(0,0,0,0.9)`,
          }}
        >
          {text}
        </motion.span>
        {FLAKES.map((f, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], y: [0, 70] }}
            transition={{ delay: f.delay, duration: 0.9, repeat: 1, ease: "easeIn" }}
            style={{ position: "absolute", top: "55%", left: f.left, width: f.size, height: f.size, borderRadius: "50%", background: "#ffffff" }}
          />
        ))}
      </div>
    </div>
  );
}
