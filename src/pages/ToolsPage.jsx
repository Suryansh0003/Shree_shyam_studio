import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Sliders,
  Camera,
  FileText,
  Ruler,
  BookOpen,
  Lock,
} from "lucide-react";
import WinterBackdrop from "../components/WinterBackdrop";
import ExamResizerTool from "../components/tools/ExamResizerTool";
import PassportSheetTool from "../components/tools/PassportSheetTool";
import JpgToPdfTool from "../components/tools/JpgToPdfTool";

const TOOL_TABS = [
  { id: "exam", label: "Photo & Sign", icon: Sliders, ready: true },
  { id: "passport", label: "Passport Sheet", icon: Camera, ready: true },
  { id: "pdf", label: "JPG to PDF", icon: FileText, ready: true },
  { id: "size", label: "Size Guide", icon: Ruler, ready: false },
  { id: "quotes", label: "Quotes", icon: BookOpen, ready: false },
];

export default function ToolsPage({ onBack, initialTab = "exam" }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const activeToolMeta = TOOL_TABS.find((t) => t.id === activeTab);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="relative min-h-screen bg-[#F7F5F0] text-[#191815] pb-28 overflow-x-clip"
    >
      <WinterBackdrop variant="subtle" />

      <header className="sticky top-0 z-30 bg-[#F7F5F0]/86 backdrop-blur-xl border-b border-[#E7E2D8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 pr-14 sm:pr-16 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {onBack && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onBack}
                className="w-8 h-8 rounded-full bg-white border border-[#E2DDD2] flex items-center justify-center text-[#4C4840] hover:text-[#191815] transition-colors cursor-pointer shrink-0 shadow-[0_2px_8px_rgba(25,24,21,0.04)]"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </motion.button>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A8478] leading-none truncate">
                Shree Shyam Photo Studio
              </p>
              <h1 className="font-serif text-base sm:text-lg text-[#191815] leading-tight mt-0.5 truncate">
                Free Photo <span className="italic text-[#6D675B]">Tools</span>
              </h1>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E2DDD2] text-[10px] font-medium text-[#6B665C] shrink-0">
            <Lock className="w-3 h-3 text-[#6B665C]" />
            <span className="hidden sm:inline">Private</span>
          </span>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 pt-4 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {TOOL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  active
                    ? "text-white border-transparent"
                    : tab.ready
                    ? "text-[#5C574D] hover:text-[#191815] bg-white/90 border-[#E5E0D5]"
                    : "text-[#9A9488] bg-white/65 border-[#EAE5DC]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeToolTab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#191815] shadow-xs"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === "exam" ? (
              <ExamResizerTool />
            ) : activeTab === "passport" ? (
              <PassportSheetTool />
            ) : activeTab === "pdf" ? (
              <JpgToPdfTool />
            ) : (
              <div className="bg-white/92 backdrop-blur-sm rounded-3xl border border-[#E5E0D5] p-10 text-center shadow-[0_8px_28px_rgba(25,24,21,0.04)]">
                <p className="font-serif text-xl text-[#191815] mb-1">
                  {activeToolMeta?.label}
                </p>
                <p className="text-xs text-[#7D776C]">Coming soon</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </motion.div>
  );
}