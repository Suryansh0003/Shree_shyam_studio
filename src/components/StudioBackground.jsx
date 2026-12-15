import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export default function StudioBackground() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth Apple-style spring damping for 3D tilt
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 20 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const shiftX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const shiftY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      mouseX.set(nx);
      mouseY.set(ny);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      style={{ perspective: "1100px" }}
    >
      {/* Layer 1: Apple-Style Breathing Ambient Mesh Orbs */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.16, 0.24, 0.16],
          x: [0, 24, 0],
          y: [0, -16, 0],
        }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(229,194,130,0.55) 0%, rgba(229,194,130,0) 70%)",
        }}
      />

      <motion.div
        animate={{
          scale: [1.05, 0.95, 1.05],
          opacity: [0.14, 0.22, 0.14],
          x: [0, -28, 0],
          y: [0, 22, 0],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/3 -right-28 w-[460px] h-[460px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(120,130,175,0.42) 0%, rgba(120,130,175,0) 70%)",
        }}
      />

      {/* Layer 2: Subtle Architectural Studio Grid with Radial Fade */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E5C282 1px, transparent 1px), linear-gradient(to bottom, #E5C282 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 35%, black 25%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 35%, black 25%, transparent 80%)",
        }}
      />

      {/* Layer 3: Interactive 3D Floating Glass Frames & Camera Aperture */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          x: shiftX,
          y: shiftY,
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-0 flex items-center justify-center"
      >
        {/* Left 3D Tilted Glass Frame */}
        <motion.div
          animate={{ y: [-8, 8, -8] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: "rotateY(22deg) rotateX(10deg) rotateZ(-8deg)",
          }}
          className="hidden sm:block absolute left-[6%] top-[22%] w-44 h-56 rounded-3xl border border-[#E5C282]/[0.14] bg-gradient-to-br from-white/[0.03] to-transparent backdrop-blur-[2px] shadow-[0_25px_60px_rgba(0,0,0,0.5)]"
        >
          <div className="m-3 h-[72%] rounded-2xl border border-white/[0.06]" />
        </motion.div>

        {/* Right 3D Tilted Glass Frame */}
        <motion.div
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: "rotateY(-24deg) rotateX(12deg) rotateZ(9deg)",
          }}
          className="hidden sm:block absolute right-[7%] top-[46%] w-48 h-60 rounded-3xl border border-[#E5C282]/[0.13] bg-gradient-to-bl from-white/[0.03] to-transparent backdrop-blur-[2px] shadow-[0_25px_60px_rgba(0,0,0,0.5)]"
        >
          <div className="m-3 h-[72%] rounded-2xl border border-white/[0.06]" />
        </motion.div>

        {/* Subtle Rotating Studio Lens / Aperture Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
          className="w-[340px] h-[340px] sm:w-[520px] sm:h-[520px] rounded-full border border-dashed border-[#E5C282]/[0.09] flex items-center justify-center"
        >
          <div className="w-[74%] h-[74%] rounded-full border border-white/[0.05]" />
        </motion.div>
      </motion.div>
    </div>
  );
}