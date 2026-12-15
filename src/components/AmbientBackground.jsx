import { motion } from "framer-motion";

export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#070709]"
    >
      {/* Primary Top Breathing Studio Glow */}
      <motion.div
        animate={{
          opacity: [0.55, 0.85, 0.55],
          scale: [1, 1.08, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -top-[22%] left-1/2 -translate-x-1/2 w-[520px] h-[420px] sm:w-[780px] sm:h-[520px] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(229, 194, 130, 0.24) 0%, rgba(184, 147, 82, 0.08) 45%, transparent 72%)",
        }}
      />

      {/* Ultra-Subtle Bottom Balance Glow */}
      <motion.div
        animate={{
          opacity: [0.25, 0.45, 0.25],
          scale: [1, 1.06, 1],
        }}
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -bottom-[28%] left-1/2 -translate-x-1/2 w-[460px] h-[320px] sm:w-[680px] sm:h-[400px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.09) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}