import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Sliders,
  X,
} from "lucide-react";
import WinterBackdrop from "../components/WinterBackdrop";

function ScanPreview({ compact = false }) {
  return (
    <div
      className={`relative rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] overflow-hidden flex items-center justify-center shrink-0 ${
        compact ? "w-9 h-9 lg:w-12 lg:h-12" : "w-11 h-11"
      }`}
    >
      <div
        className={`rounded-sm border border-[#191815]/30 bg-white relative overflow-hidden ${
          compact ? "w-5 h-6 lg:w-6 lg:h-7" : "w-6 h-7"
        }`}
      >
        <div className="w-2 h-2 lg:w-2.5 lg:h-2.5 rounded-full bg-[#191815]/25 mx-auto mt-1 lg:mt-1.5" />
        <div className="w-3.5 h-2 lg:w-4 lg:h-2.5 rounded-t-full bg-[#191815]/20 mx-auto mt-0.5" />
        <motion.div
          animate={{ y: ["-10%", "110%", "-10%"] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 top-0 h-[2px] bg-[#B88A44]"
        />
      </div>
    </div>
  );
}

function PassportGridPreview({ compact = false }) {
  return (
    <div
      className={`rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] p-1 lg:p-1.5 grid grid-cols-2 grid-rows-2 gap-0.5 lg:gap-1 shrink-0 ${
        compact ? "w-9 h-9 lg:w-12 lg:h-12" : "w-11 h-11"
      }`}
    >
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            delay: i * 0.32,
            ease: "easeInOut",
          }}
          className="rounded-[2px] lg:rounded-[3px] bg-white border border-[#191815]/25 flex flex-col items-center justify-end overflow-hidden"
        >
          <span className="w-1 h-1 lg:w-1.5 lg:h-1.5 rounded-full bg-[#191815]/35 mb-[1px]" />
          <span className="w-2 h-0.5 lg:w-2.5 lg:h-1 rounded-t-full bg-[#191815]/25" />
        </motion.div>
      ))}
    </div>
  );
}

function PdfStackPreview({ compact = false }) {
  return (
    <div
      className={`relative rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] flex items-center justify-center shrink-0 ${
        compact ? "w-9 h-9 lg:w-12 lg:h-12" : "w-11 h-11"
      }`}
    >
      <motion.div
        animate={{ rotate: [-6, -12, -6], x: [-1.5, -3, -1.5] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute rounded-[3px] bg-[#E8E2D7] border border-[#191815]/20 ${
          compact ? "w-4 h-5 lg:w-5 lg:h-6" : "w-5 h-6"
        }`}
      />
      <motion.div
        animate={{ rotate: [3, 8, 3], x: [1, 2.5, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className={`relative rounded-[3px] bg-white border border-[#191815]/35 flex flex-col justify-center gap-[2.5px] px-1 ${
          compact ? "w-4 h-5 lg:w-5 lg:h-6" : "w-5 h-6"
        }`}
      >
        <span className="h-[1.5px] w-full bg-[#191815]/30 rounded-full" />
        <span className="h-[1.5px] w-2/3 bg-[#B88A44]/70 rounded-full" />
        <span className="h-[1.5px] w-full bg-[#191815]/20 rounded-full" />
      </motion.div>
    </div>
  );
}

function FrameRatioPreview({ compact = false }) {
  return (
    <div
      className={`rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] flex items-center justify-center shrink-0 ${
        compact ? "w-9 h-9 lg:w-12 lg:h-12" : "w-11 h-11"
      }`}
    >
      <motion.div
        animate={{
          width: [16, 22, 18, 16],
          height: [21, 16, 18, 21],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-[3px] border-[1.5px] border-[#191815]/50 bg-white flex items-center justify-center"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#B88A44]/80" />
      </motion.div>
    </div>
  );
}

const TOOL_TILES = [
  {
    id: "exam",
    title: "Photo & Sign",
    shortDesc: "KB & ink",
    desc: "Resize KB & clean ink",
    Preview: ScanPreview,
    ready: true,
  },
  {
    id: "passport",
    title: "Passport Sheet",
    shortDesc: "4×6, 8×12, A4",
    desc: "4×6, 8×12 & A4 portrait",
    Preview: PassportGridPreview,
    ready: true,
  },
  {
    id: "pdf",
    title: "JPG to PDF",
    shortDesc: "Merge docs",
    desc: "Merge IDs & docs",
    Preview: PdfStackPreview,
    ready: false,
  },
  {
    id: "size",
    title: "Size Guide",
    shortDesc: "Frame crop",
    desc: "Frame ratios & crop",
    Preview: FrameRatioPreview,
    ready: false,
  },
];

export default function WelcomePage({ onContinue, onOpenTools }) {
  const [name, setName] = useState("");
  const [visitType, setVisitType] = useState("first");
  const [error, setError] = useState("");
  const [showTopPopup, setShowTopPopup] = useState(true);
  const [quickDockOpen, setQuickDockOpen] = useState(false);

  useEffect(() => {
    if (!quickDockOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setQuickDockOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickDockOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError("Please enter your name.");
      return;
    }
    setError("");
    onContinue({ name: cleaned, visitType });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative min-h-[100dvh] bg-[#F7F5F0] text-[#191815] flex flex-col overflow-x-clip"
    >
      <WinterBackdrop variant="hero" />

      {/* Top Status Bar */}
      <header className="relative z-20 w-full">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 pr-14 sm:pr-16 pt-3.5 sm:pt-5 pb-1 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#E5E0D5] text-[10px] sm:text-[11px] font-medium text-[#4C4840]">
            <span className="relative flex h-2 w-2">
              <motion.span
                animate={{ scale: [1, 1.9, 1], opacity: [0.75, 0, 0.75] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                className="absolute inline-flex h-full w-full rounded-full bg-emerald-500"
              />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
            </span>
            <span>Live Studio · Original HD</span>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#7D776C]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#5C574D]" />
            Private · No login required
          </span>
        </div>

        {/* Unique Top Smart Pop-up Pill (1-Tap Quick Tools Launcher) */}
        <AnimatePresence>
          {onOpenTools && showTopPopup && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-5xl mx-auto px-4 sm:px-8 pt-2"
            >
              <div className="relative w-full sm:w-fit rounded-2xl bg-[#14533D] text-white shadow-[0_10px_28px_rgba(20,83,61,0.22)] border border-[#1E6B4F] flex items-center justify-between gap-2 pl-2.5 pr-1.5 py-1.5 overflow-hidden">
                {/* Subtle animated light sheen */}
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ["-120%", "220%"] }}
                  transition={{
                    duration: 3.8,
                    repeat: Infinity,
                    repeatDelay: 2.4,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
                />

                <button
                  type="button"
                  onClick={() => setQuickDockOpen(true)}
                  className="relative flex-1 flex items-center gap-2 text-left cursor-pointer min-w-0"
                >
                  <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E5C282] text-[#191815] text-[9px] font-bold uppercase tracking-wider">
                    <Sliders className="w-2.5 h-2.5" /> Free Tools
                  </span>
                  <span className="text-[11px] sm:text-xs font-medium text-white/95 truncate">
                    Photo KB, Sign &amp; Passport Sheet
                  </span>
                  <span className="ml-auto shrink-0 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#F5E6C8] pl-1">
                    Open
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowTopPopup(false);
                  }}
                  aria-label="Dismiss quick tools banner"
                  className="relative shrink-0 w-6 h-6 rounded-full hover:bg-white/15 text-white/75 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Split Studio Stage (Fits cleanly inside 375x667 iPhone SE!) */}
      <main className="relative z-10 flex-1 flex items-start lg:items-center justify-center px-4 sm:px-8 pt-3 pb-5 lg:py-8">
        <div className="w-full max-w-5xl space-y-3.5 sm:space-y-6 lg:space-y-8">
          {/* Studio Brand Title */}
          <div className="space-y-1 sm:space-y-2 max-w-2xl">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif text-[29px] sm:text-5xl lg:text-[60px] text-[#191815] leading-[1.06] tracking-tight"
              >
                Shree Shyam{" "}
                <span className="italic text-[#6D675B] inline-block">
                  Photo Studio
                </span>
              </motion.h1>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-[11px] sm:text-[14px] lg:text-[15px] text-[#6F6A60] leading-snug sm:leading-relaxed max-w-lg"
            >
              Custom frames, collages &amp; HD prints — plus instant free photo
              tools in your browser.
            </motion.p>
          </div>

          {/* Two-Door Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-7 items-stretch">
            {/* LEFT: Compact Order Entry Card */}
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="group relative lg:col-span-5 bg-white/90 backdrop-blur-md border border-[#E5E0D5] rounded-3xl p-4 sm:p-6 lg:p-7 shadow-[0_14px_40px_rgba(25,24,21,0.055)] flex flex-col justify-between gap-3 sm:gap-5 overflow-hidden"
            >
              <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-tl-sm" />
              <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-tr-sm" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-bl-sm" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-br-sm" />

              <div className="space-y-2.5 sm:space-y-4">
                <div>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#8A8478] font-semibold">
                    Order Prints &amp; Frames
                  </p>
                  <p className="hidden sm:block text-xs text-[#7D776C] mt-1">
                    Enter your name to browse designs &amp; upload HD photos
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="customer-name"
                    className="sr-only sm:not-sr-only block text-[11px] font-medium text-[#4C4840] mb-1.5"
                  >
                    Your name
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
                    className="w-full rounded-xl bg-[#FAF9F6]/90 border border-[#DDD6C8] focus:border-[#191815] px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm text-[#191815] outline-none transition-colors placeholder:text-[#A8A295]"
                  />
                  {error && (
                    <p className="text-[11px] text-red-600 mt-1">{error}</p>
                  )}
                </div>

                <div className="relative grid grid-cols-2 p-1 rounded-xl bg-[#F3F0E9]/90 border border-[#E7E2D8]">
                  {[
                    { id: "first", label: "First Time" },
                    { id: "returning", label: "Visited Before" },
                  ].map((opt) => {
                    const active = visitType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVisitType(opt.id)}
                        className={`relative py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          active ? "text-[#191815]" : "text-[#6B665C] hover:text-[#191815]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="visitTogglePill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-white shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-2.5 sm:py-3.5 px-5 rounded-xl bg-[#191815] hover:bg-[#2C2A25] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_10px_24px_rgba(25,24,21,0.16)] group/btn"
              >
                <span>Start Order</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
              </motion.button>
            </motion.form>

            {/* RIGHT: Free Photo Tools Bento Grid (Compact horizontal cards on mobile!) */}
            {onOpenTools && (
              <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7 flex flex-col justify-between gap-2.5 sm:gap-3.5"
              >
                <div className="flex items-end justify-between gap-3 px-0.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-lg sm:text-2xl text-[#191815] leading-none">
                        Free Photo Tools
                      </h2>
                      <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 border border-[#E5E0D5] text-[#14533D]">
                        No Login
                      </span>
                    </div>
                    <p className="hidden sm:block text-xs text-[#7D776C] mt-1">
                      Tap any tool to open directly
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTools("exam")}
                    className="shrink-0 text-[11px] sm:text-xs font-semibold text-[#14533D] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    Open all
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 flex-1">
                  {TOOL_TILES.map((tool, index) => {
                    const Preview = tool.Preview;
                    return (
                      <motion.button
                        key={tool.id}
                        type="button"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.38, delay: 0.24 + index * 0.05 }}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onOpenTools(tool.id)}
                        className="group bg-white/90 hover:bg-white backdrop-blur-md border border-[#E5E0D5] hover:border-[#14533D]/40 rounded-2xl lg:rounded-3xl p-2.5 sm:p-4 lg:p-5 text-left transition-colors flex flex-row lg:flex-col items-center lg:items-start lg:justify-between gap-2.5 lg:gap-0 min-h-[60px] lg:min-h-[150px] shadow-[0_6px_22px_rgba(25,24,21,0.038)] hover:shadow-[0_16px_34px_rgba(25,24,21,0.08)] cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2 lg:w-full shrink-0">
                          <Preview compact />

                          <span className="hidden lg:flex items-center">
                            {tool.ready ? (
                              <span className="w-7 h-7 rounded-full bg-[#FAF9F6] group-hover:bg-[#14533D] border border-[#E5E0D5] group-hover:border-[#14533D] flex items-center justify-center transition-colors">
                                <ArrowUpRight className="w-3.5 h-3.5 text-[#7D776C] group-hover:text-white transition-colors" />
                              </span>
                            ) : (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F3F0E9] text-[#8A8478]">
                                Soon
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 lg:pt-3.5 lg:w-full">
                          <p className="text-[12px] sm:text-sm font-semibold text-[#191815] leading-tight truncate">
                            {tool.title}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-[#7D776C] mt-0.5 lg:mt-1 truncate">
                            <span className="lg:hidden">
                              {tool.ready ? tool.shortDesc : "Soon"}
                            </span>
                            <span className="hidden lg:inline">{tool.desc}</span>
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </div>
        </div>
      </main>

      {/* Quick-Launch Command Popover (triggered by the top smart pop-up!) */}
      <AnimatePresence>
        {quickDockOpen && onOpenTools && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setQuickDockOpen(false)}
            className="fixed inset-0 z-50 bg-[#191815]/38 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 pt-16 sm:pt-4"
          >
            <motion.div
              initial={{ opacity: 0, y: -18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#FAF9F6] border border-[#E2DDD2] shadow-[0_28px_70px_rgba(25,24,21,0.22)] p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#14533D] font-bold">
                    Quick Launch · No Login
                  </p>
                  <h3 className="font-serif text-xl text-[#191815] leading-tight mt-0.5">
                    Free Photo Tools
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickDockOpen(false)}
                  aria-label="Close tools popup"
                  className="w-8 h-8 rounded-full bg-white border border-[#E5E0D5] text-[#5C574D] hover:text-[#191815] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {TOOL_TILES.map((tool) => {
                  const Preview = tool.Preview;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        setQuickDockOpen(false);
                        onOpenTools(tool.id);
                      }}
                      className="group w-full p-3 rounded-2xl bg-white hover:bg-[#F3F0E9]/80 border border-[#E5E0D5] hover:border-[#14533D]/45 flex items-center gap-3 text-left transition-colors cursor-pointer"
                    >
                      <Preview />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#191815] leading-tight">
                          {tool.title}
                        </p>
                        <p className="text-[11px] text-[#7D776C] mt-0.5">
                          {tool.desc}
                        </p>
                      </div>
                      {tool.ready ? (
                        <span className="shrink-0 w-7 h-7 rounded-full bg-[#14533D] text-white flex items-center justify-center">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F3F0E9] text-[#8A8478]">
                          Soon
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}