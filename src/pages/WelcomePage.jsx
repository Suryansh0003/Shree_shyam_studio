import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import WinterBackdrop from "../components/WinterBackdrop";

function ScanPreview() {
  return (
    <div className="relative w-12 h-12 rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] overflow-hidden flex items-center justify-center shrink-0">
      <div className="w-6 h-7 rounded-sm border border-[#191815]/30 bg-white relative overflow-hidden">
        <div className="w-2.5 h-2.5 rounded-full bg-[#191815]/25 mx-auto mt-1.5" />
        <div className="w-4.5 h-2.5 rounded-t-full bg-[#191815]/20 mx-auto mt-0.5" />
        <motion.div
          animate={{ y: ["-10%", "110%", "-10%"] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 top-0 h-[2px] bg-[#B88A44]"
        />
      </div>
    </div>
  );
}

function PassportGridPreview() {
  return (
    <div className="w-12 h-12 rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] p-1.5 grid grid-cols-2 grid-rows-2 gap-1 shrink-0">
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
          className="rounded-[3px] bg-white border border-[#191815]/25 flex flex-col items-center justify-end overflow-hidden"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#191815]/35 mb-[1px]" />
          <span className="w-2.5 h-1 rounded-t-full bg-[#191815]/25" />
        </motion.div>
      ))}
    </div>
  );
}

function PdfStackPreview() {
  return (
    <div className="relative w-12 h-12 rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] flex items-center justify-center shrink-0">
      <motion.div
        animate={{ rotate: [-6, -12, -6], x: [-2, -4, -2] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-5 h-6 rounded-[3px] bg-[#E8E2D7] border border-[#191815]/20"
      />
      <motion.div
        animate={{ rotate: [3, 8, 3], x: [1, 3, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-5 h-6 rounded-[3px] bg-white border border-[#191815]/35 flex flex-col justify-center gap-[3px] px-1"
      >
        <span className="h-[1.5px] w-full bg-[#191815]/30 rounded-full" />
        <span className="h-[1.5px] w-2/3 bg-[#B88A44]/70 rounded-full" />
        <span className="h-[1.5px] w-full bg-[#191815]/20 rounded-full" />
      </motion.div>
    </div>
  );
}

function FrameRatioPreview() {
  return (
    <div className="w-12 h-12 rounded-xl bg-[#F3F0E9] border border-[#E5E0D5] flex items-center justify-center shrink-0">
      <motion.div
        animate={{
          width: [20, 28, 22, 20],
          height: [26, 20, 22, 26],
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
    desc: "Resize KB & clean ink",
    Preview: ScanPreview,
    ready: true,
  },
  {
    id: "passport",
    title: "Passport Sheet",
    desc: "4×6, 8×12 & A4 portrait",
    Preview: PassportGridPreview,
    ready: true,
  },
  {
    id: "pdf",
    title: "JPG to PDF",
    desc: "Merge IDs & docs",
    Preview: PdfStackPreview,
    ready: false,
  },
  {
    id: "size",
    title: "Size Guide",
    desc: "Frame ratios & crop",
    Preview: FrameRatioPreview,
    ready: false,
  },
];

export default function WelcomePage({ onContinue, onOpenTools }) {
  const [name, setName] = useState("");
  const [visitType, setVisitType] = useState("first");
  const [error, setError] = useState("");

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
      className="relative min-h-screen bg-[#F7F5F0] text-[#191815] flex flex-col overflow-x-clip"
    >
      {/* Subtle Aesthetic Winter / Christmas Effect (Zero Text) */}
      <WinterBackdrop variant="hero" />

      {/* Minimal Top Status Bar */}
      <header className="relative z-10 w-full">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 pr-14 sm:pr-16 pt-5 pb-1 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/82 backdrop-blur-md border border-[#E5E0D5] text-[10px] sm:text-[11px] font-medium text-[#4C4840]">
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
      </header>

      {/* Main Split Studio Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-6 sm:py-10">
        <div className="w-full max-w-5xl space-y-7 sm:space-y-9">
          <div className="space-y-2.5 max-w-2xl">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif text-[38px] sm:text-5xl lg:text-[60px] text-[#191815] leading-[1.03] tracking-tight"
              >
                Shree Shyam{" "}
                <span className="italic text-[#6D675B] inline-block">
                  Photo Studio
                </span>
              </motion.h1>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="text-xs sm:text-[15px] text-[#6F6A60] leading-relaxed max-w-lg"
            >
              Custom frames, collages &amp; HD studio prints — plus instant
              free photo tools right in your browser.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
            {/* LEFT: Order Entry Card */}
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="group relative lg:col-span-5 bg-white/88 backdrop-blur-md border border-[#E5E0D5] rounded-3xl p-5 sm:p-7 shadow-[0_18px_48px_rgba(25,24,21,0.06)] flex flex-col justify-between gap-5 overflow-hidden"
            >
              <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 w-3 h-3 border-t border-l border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-tl-sm" />
              <span aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 w-3 h-3 border-t border-r border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-tr-sm" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 w-3 h-3 border-b border-l border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-bl-sm" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 w-3 h-3 border-b border-r border-[#191815]/20 group-focus-within:border-[#B88A44] transition-colors rounded-br-sm" />

              <div className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A8478] font-semibold">
                    Order Prints &amp; Frames
                  </p>
                  <p className="text-xs text-[#7D776C] mt-1">
                    Enter your name to browse designs &amp; upload HD photos
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-[11px] font-medium text-[#4C4840] mb-1.5"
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
                    className="w-full rounded-xl bg-[#FAF9F6]/90 border border-[#DDD6C8] focus:border-[#191815] px-4 py-3 text-sm text-[#191815] outline-none transition-colors placeholder:text-[#A8A295]"
                  />
                  {error && (
                    <p className="text-[11px] text-red-600 mt-1.5">{error}</p>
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
                        className={`relative py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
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
                className="w-full py-3.5 px-5 rounded-xl bg-[#191815] hover:bg-[#2C2A25] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_10px_24px_rgba(25,24,21,0.16)] group/btn"
              >
                <span>Start Order</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
              </motion.button>
            </motion.form>

            {/* RIGHT: Free Photo Tools Bento Grid */}
            {onOpenTools && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7 flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-end justify-between gap-3 px-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-xl sm:text-2xl text-[#191815] leading-none">
                        Free Photo Tools
                      </h2>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/85 border border-[#E5E0D5] text-[#6B665C]">
                        No Login
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#7D776C] mt-1">
                      Tap any tool to open directly
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTools("exam")}
                    className="shrink-0 text-xs font-medium text-[#191815] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Open all
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 flex-1">
                  {TOOL_TILES.map((tool, index) => {
                    const Preview = tool.Preview;
                    return (
                      <motion.button
                        key={tool.id}
                        type="button"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.28 + index * 0.06 }}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onOpenTools(tool.id)}
                        className="group bg-white/88 hover:bg-white backdrop-blur-md border border-[#E5E0D5] hover:border-[#191815]/35 rounded-3xl p-4 sm:p-5 text-left transition-colors flex flex-col justify-between min-h-[132px] sm:min-h-[150px] shadow-[0_8px_28px_rgba(25,24,21,0.04)] hover:shadow-[0_18px_38px_rgba(25,24,21,0.08)] cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2 w-full">
                          <Preview />

                          {tool.ready ? (
                            <span className="w-7 h-7 rounded-full bg-[#FAF9F6] group-hover:bg-[#191815] border border-[#E5E0D5] group-hover:border-[#191815] flex items-center justify-center transition-colors">
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#7D776C] group-hover:text-white transition-colors" />
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F3F0E9] text-[#8A8478]">
                              Soon
                            </span>
                          )}
                        </div>

                        <div className="pt-3.5">
                          <p className="text-sm font-semibold text-[#191815] leading-tight">
                            {tool.title}
                          </p>
                          <p className="text-[11px] text-[#7D776C] mt-1 leading-snug">
                            {tool.desc}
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
    </motion.div>
  );
}