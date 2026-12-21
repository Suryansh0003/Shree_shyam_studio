import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Sliders} from "lucide-react";

export default function WelcomePage({ onContinue,onOpenTools }) {
  const [name, setName] = useState("");
  const [visitType, setVisitType] = useState("first"); // "first" | "returning"
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanname=name.trim().toLowerCase();
    if (!cleanname) {
      setError("Please enter your name");
      return;
    }
    if(cleanname=="amit"){
      setError("Access denied!")
      return;
    }
    
 

    setError("");
    onContinue({ name: name.trim(), visitType });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen flex flex-col justify-between px-6 py-9 sm:py-12 max-w-[420px] mx-auto text-white"
    >
      {/* Top Minimal Wordmark */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.08, duration: 0.6 }}
        className="flex items-center justify-center"
      >
        <span className="text-[10px] uppercase tracking-[0.32em] text-white/45 font-medium">
          Shree Shyam Photo · studio
        </span>
      </motion.div>

      {/* Center Minimal Hero + Clean Form */}
      <div className="my-auto py-10 space-y-9">
        {/* Crisp Editorial Heading */}
        <div className="text-center space-y-3">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.55 }}
            className="font-serif text-[38px] sm:text-[44px] leading-[1.08] tracking-tight text-white"
          >
            Shree Shyam <br />
            <span className="italic font-normal text-white/65">
              Photo Studio
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.24, duration: 0.55 }}
            className="text-[13px] text-white/45 leading-relaxed max-w-[270px] mx-auto"
          >
            Custom frames, prints & gifts in original studio quality.
          </motion.p>
        </div>

        {/* Ultra-Clean Matte Glass Card */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] p-6 space-y-6"
        >
          {/* Name Field */}
          <div>
            <label
              htmlFor="customer-name"
              className="block text-[11px] uppercase tracking-[0.18em] text-white/45 font-medium mb-2"
            >
              Your Name
            </label>
            <input
              id="customer-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="Enter your name"
              autoComplete="off"
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] focus:border-white/35 focus:bg-white/[0.06] px-4 py-3.5 text-[15px] text-white placeholder:text-white/25 outline-none transition-all"
            />
            {error && (
              <p className="text-xs text-red-400 mt-2">{error}</p>
            )}
          </div>

          {/* Apple-Style Segmented Control Toggle */}
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/45 font-medium mb-2">
              Visit
            </p>
            <div className="grid grid-cols-2 p-1 rounded-xl bg-black/40 border border-white/[0.07]">
              {[
                { id: "first", label: "First Time" },
                { id: "returning", label: "Visited Before" },
              ].map((option) => {
                const isSelected = visitType === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setVisitType(option.id)}
                    className={`relative py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "text-white"
                        : "text-white/45 hover:text-white/75"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="visitTogglePill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-white/[0.12] border border-white/[0.1]"
                      />
                    )}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crisp Pure White Apple-Style Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="group w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-white text-[#0A0A0D] text-sm font-medium hover:bg-white/90 transition-colors cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.button>
        </motion.form>
      </div>

{onOpenTools && (
  <div className="mt-6">
    <div className="flex items-center gap-3 mb-4">
      <span className="h-px flex-1 bg-white/[0.08]" />
      <span className="text-[10px] uppercase tracking-[0.22em] text-white/35">
        or use free tools
      </span>
      <span className="h-px flex-1 bg-white/[0.08]" />
    </div>

    <button
      type="button"
      onClick={onOpenTools}
      className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#141419]/90 hover:bg-[#1A1A22] border border-white/[0.1] hover:border-[#E5C282]/55 transition-all text-left cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#E5C282]/12 border border-[#E5C282]/25 flex items-center justify-center shrink-0">
          <Sliders className="w-4 h-4 text-[#E5C282]" />
        </div>

        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
            <span>Free Photo Tools</span>
            <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E5C282]/15 text-[#E5C282] font-semibold shrink-0">
              No Login
            </span>
          </p>
          <p className="text-[11px] text-white/50 truncate mt-0.5">
            Exam KB Resizer · Passport Sheet · Signatures
          </p>
        </div>
      </div>

      <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-[#E5C282] group-hover:translate-x-0.5 transition-all shrink-0" />
    </button>
  </div>
)}
      {/* Subtle Bottom Caption */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="text-center text-[11px] text-white/30 tracking-wide"
      >
        No login required · Instant HD upload
      </motion.p>
    </motion.div>
  );
}