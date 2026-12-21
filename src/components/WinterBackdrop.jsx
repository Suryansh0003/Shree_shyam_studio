import { motion } from "framer-motion";

// Deterministic particles so re-renders never flicker or jump
const SNOW_PARTICLES = [
  { id: 1, left: "5%", size: 11, delay: 0, duration: 15, drift: 18, type: "flake", opacity: 0.65 },
  { id: 2, left: "14%", size: 6, delay: 2.2, duration: 13, drift: -14, type: "dot", opacity: 0.55 },
  { id: 3, left: "23%", size: 14, delay: 4.5, duration: 18, drift: 22, type: "flake", opacity: 0.5 },
  { id: 4, left: "31%", size: 5, delay: 1.1, duration: 12, drift: -10, type: "dot", opacity: 0.6 },
  { id: 5, left: "40%", size: 9, delay: 6.2, duration: 16, drift: 16, type: "flake", opacity: 0.45 },
  { id: 6, left: "48%", size: 7, delay: 3.4, duration: 14, drift: -18, type: "bokeh", opacity: 0.5 },
  { id: 7, left: "57%", size: 13, delay: 0.8, duration: 19, drift: 20, type: "flake", opacity: 0.55 },
  { id: 8, left: "65%", size: 5, delay: 5.1, duration: 11.5, drift: -12, type: "dot", opacity: 0.6 },
  { id: 9, left: "74%", size: 10, delay: 2.8, duration: 15.5, drift: 14, type: "flake", opacity: 0.45 },
  { id: 10, left: "82%", size: 8, delay: 7.0, duration: 17, drift: -16, type: "bokeh", opacity: 0.5 },
  { id: 11, left: "90%", size: 12, delay: 1.6, duration: 16.5, drift: 12, type: "flake", opacity: 0.55 },
  { id: 12, left: "95%", size: 6, delay: 4.0, duration: 13.5, drift: -15, type: "dot", opacity: 0.5 },
  { id: 13, left: "10%", size: 9, delay: 8.5, duration: 17.5, drift: -14, type: "flake", opacity: 0.4 },
  { id: 14, left: "28%", size: 8, delay: 9.2, duration: 16, drift: 15, type: "bokeh", opacity: 0.45 },
  { id: 15, left: "52%", size: 6, delay: 7.6, duration: 12.5, drift: 10, type: "dot", opacity: 0.5 },
  { id: 16, left: "70%", size: 11, delay: 10.1, duration: 18.5, drift: -20, type: "flake", opacity: 0.45 },
  { id: 17, left: "86%", size: 5, delay: 6.5, duration: 13, drift: 11, type: "dot", opacity: 0.55 },
];

const FAIRY_BULBS = [
  { x: 6, y: 12, color: "#E5B96D", delay: 0.2 },
  { x: 14, y: 31, color: "#F6E7C8", delay: 1.1 },
  { x: 23, y: 40, color: "#E5B96D", delay: 0.6 },
  { x: 32, y: 33, color: "#F2D7A0", delay: 1.8 },
  { x: 41, y: 16, color: "#E5B96D", delay: 0.9 },
  { x: 50, y: 24, color: "#F6E7C8", delay: 2.1 },
  { x: 59, y: 38, color: "#E5B96D", delay: 0.4 },
  { x: 68, y: 32, color: "#F2D7A0", delay: 1.5 },
  { x: 77, y: 18, color: "#E5B96D", delay: 0.7 },
  { x: 86, y: 34, color: "#F6E7C8", delay: 1.9 },
  { x: 94, y: 15, color: "#E5B96D", delay: 1.0 },
];

function SnowflakeGlyph({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
        stroke="#B8C4CF"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12 5.5l2.2-2.2M12 5.5L9.8 3.3M12 18.5l2.2 2.2M12 18.5l-2.2 2.2M5.5 12l-2.2 2.2M5.5 12L3.3 9.8M18.5 12l2.2 2.2M18.5 12l2.2-2.2"
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PineSprig({ className = "" }) {
  return (
    <svg viewBox="0 0 220 140" fill="none" className={className}>
      {/* Main branch */}
      <path
        d="M8 132 C60 98, 128 66, 206 24"
        stroke="#3F5C4A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Delicate pine needles */}
      <g stroke="#3F5C4A" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
        <path d="M36 114 L24 88M42 110 L34 80M52 104 L50 72M64 98 L66 66" />
        <path d="M40 112 L68 118M56 102 L86 110M74 92 L106 100M94 82 L126 88" />
        <path d="M84 86 L82 54M100 78 L104 46M118 68 L124 38M136 59 L144 30" />
        <path d="M116 70 L146 74M136 60 L166 64M154 50 L184 52M174 40 L200 40" />
        <path d="M156 49 L162 22M172 41 L180 16M188 33 L198 12" />
      </g>
      {/* Muted winter berries */}
      <circle cx="82" cy="88" r="4.5" fill="#9E4B4B" opacity="0.85" />
      <circle cx="91" cy="83" r="3.6" fill="#B5655C" opacity="0.8" />
      <circle cx="89" cy="92" r="3.2" fill="#8C3E3E" opacity="0.8" />
      <circle cx="156" cy="52" r="3.8" fill="#C9A056" opacity="0.85" />
      <circle cx="163" cy="48" r="2.8" fill="#DEC080" opacity="0.85" />
    </svg>
  );
}

function HangingBauble({
  stringHeight,
  color,
  accent,
  size = 20,
  delay = 0,
  shape = "round",
}) {
  return (
    <motion.div
      animate={{ rotate: [-2.6, 2.6, -2.6] }}
      transition={{
        duration: 5.2 + delay,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
      style={{ transformOrigin: "top center" }}
      className="flex flex-col items-center"
    >
      <div
        style={{ height: stringHeight }}
        className="w-px bg-gradient-to-b from-[#9C907D]/55 to-[#B8A27E]/80"
      />
      <div className="w-2.5 h-1.5 rounded-t-[2px] bg-[#B89352]/90" />
      {shape === "drop" ? (
        <svg width={size} height={size * 1.32} viewBox="0 0 24 32" fill="none">
          <path
            d="M12 1C12 1 22 12.5 22 20.5C22 26.3 17.5 31 12 31C6.5 31 2 26.3 2 20.5C2 12.5 12 1 12 1Z"
            fill={color}
          />
          <path
            d="M7.5 18.5C7.5 15 9.2 11.5 10.6 9.2"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      ) : (
        <div
          style={{
            width: size,
            height: size,
            background: `radial-gradient(circle at 32% 30%, ${accent}, ${color} 72%)`,
          }}
          className="rounded-full shadow-[0_6px_14px_rgba(25,24,21,0.12)]"
        />
      )}
    </motion.div>
  );
}

export default function WinterBackdrop({ variant = "hero" }) {
  const isHero = variant === "hero";
  const particles = isHero ? SNOW_PARTICLES : SNOW_PARTICLES.slice(0, 10);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* Subtle architectural studio dot pattern */}
      <div
        className={`absolute inset-0 ${isHero ? "opacity-[0.34]" : "opacity-[0.26]"}`}
        style={{
          backgroundImage:
            "radial-gradient(rgba(25, 24, 21, 0.14) 0.8px, transparent 0.8px)",
          backgroundSize: "26px 26px",
        }}
      />

      {/* Warm champagne & whisper-soft winter pine ambient glows */}
      <motion.div
        animate={{ x: [0, 32, 0], y: [0, 18, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-24 w-[440px] h-[440px] rounded-full opacity-60"
        style={{
          background:
            "radial-gradient(circle, rgba(226, 193, 134, 0.42) 0%, transparent 70%)",
        }}
      />
      <motion.div
        animate={{ x: [0, -28, 0], y: [0, -20, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-36 -right-20 w-[480px] h-[480px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(96, 132, 114, 0.2) 0%, transparent 72%)",
        }}
      />
      {isHero && (
        <motion.div
          animate={{ opacity: [0.22, 0.36, 0.22] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[560px] h-[260px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(168, 96, 92, 0.12) 0%, transparent 70%)",
          }}
        />
      )}

      {/* Delicate top fairy-light wire with softly twinkling warm bulbs */}
      <div className="absolute top-0 inset-x-0 h-20 opacity-85">
        <svg
          viewBox="0 0 100 18"
          preserveAspectRatio="none"
          className="w-full h-14 overflow-visible"
        >
          <path
            d="M0 2 Q 22 14, 42 4 T 85 9 Q 94 11, 100 2"
            stroke="#8B7F6E"
            strokeWidth="0.22"
            fill="none"
            opacity="0.45"
          />
        </svg>

        {FAIRY_BULBS.map((bulb, i) => (
          <motion.span
            key={i}
            animate={{
              opacity: [0.35, 0.95, 0.35],
              scale: [0.85, 1.2, 0.85],
            }}
            transition={{
              duration: 3.4 + (i % 3) * 0.9,
              repeat: Infinity,
              delay: bulb.delay,
              ease: "easeInOut",
            }}
            style={{
              left: `${bulb.x}%`,
              top: `${bulb.y * 0.85}px`,
              background: `radial-gradient(circle, #FFFFFF 0%, ${bulb.color} 45%, transparent 78%)`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full"
          />
        ))}
      </div>

      {/* Minimal swaying ornaments on hero page (kept clear of top-right 3-dots) */}
      {isHero && (
        <>
          <div className="hidden sm:flex items-start gap-5 absolute top-0 left-8 lg:left-16 opacity-80">
            <HangingBauble
              stringHeight={54}
              size={19}
              color="#C8A25F"
              accent="#F8ECCF"
              delay={0.3}
              shape="round"
            />
            <HangingBauble
              stringHeight={84}
              size={16}
              color="#4D6C5A"
              accent="#A9C4B4"
              delay={1.2}
              shape="drop"
            />
          </div>

          <div className="hidden sm:flex items-start gap-5 absolute top-0 right-16 lg:right-24 opacity-80">
            <HangingBauble
              stringHeight={72}
              size={17}
              color="#A15555"
              accent="#E7BEBC"
              delay={0.8}
              shape="round"
            />
            <HangingBauble
              stringHeight={46}
              size={14}
              color="#C8A25F"
              accent="#F8ECCF"
              delay={1.7}
              shape="drop"
            />
          </div>
        </>
      )}

      {/* Subtle corner pine botanical sprigs */}
      <PineSprig
        className={`absolute -bottom-3 -left-4 w-40 sm:w-56 lg:w-64 ${
          isHero ? "opacity-[0.26]" : "opacity-[0.14]"
        }`}
      />
      <PineSprig
        className={`absolute -bottom-3 -right-4 w-36 sm:w-52 lg:w-60 -scale-x-100 ${
          isHero ? "opacity-[0.24]" : "opacity-[0.12]"
        }`}
      />

      {/* Soft drifting snowflakes & golden bokeh specks */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -28, x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: ["0vh", "108vh"],
            x: [0, p.drift, -p.drift * 0.5, p.drift * 0.3],
            rotate: p.type === "flake" ? [0, 180, 360] : 0,
            opacity: [0, p.opacity, p.opacity, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
          style={{ left: p.left, top: "-24px" }}
          className="absolute"
        >
          {p.type === "flake" ? (
            <SnowflakeGlyph size={p.size} />
          ) : p.type === "bokeh" ? (
            <span
              style={{
                width: p.size + 4,
                height: p.size + 4,
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(226,189,122,0.5) 55%, transparent 80%)",
              }}
              className="block rounded-full"
            />
          ) : (
            <span
              style={{ width: p.size, height: p.size }}
              className="block rounded-full bg-white/95 border border-[#C6D0DA]/65 shadow-[0_1px_3px_rgba(25,24,21,0.06)]"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}