import { useState } from "react";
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
import ExamResizerTool from "../components/tools/ExamResizerTool";
import PassportSheetTool from "../components/tools/PassportSheetTool";

const TOOL_TABS = [
  { id: "exam", label: "Photo & Sign", icon: Sliders, ready: true },
  { id: "passport", label: "Passport Sheet", icon: Camera, ready: true },
  { id: "pdf", label: "JPG to PDF", icon: FileText, ready: false },
  { id: "size", label: "Size & Crop", icon: Ruler, ready: false },
  { id: "quotes", label: "Quotes", icon: BookOpen, ready: false },
];

export default function ToolsPage({ onBack }) {
  const [activeTab, setActiveTab] = useState("exam");
  const activeToolMeta = TOOL_TABS.find((t) => t.id === activeTab);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#F7F5F0] bg-[radial-gradient(ellipse_at_top,_rgba(201,154,78,0.11),_transparent_58%)] text-[#191815] pb-16"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F5F0]/85 backdrop-blur-xl border-b border-[#E7E2D8]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 pr-14 sm:pr-16 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-9 h-9 rounded-full bg-white border border-[#E2DDD2] flex items-center justify-center text-[#4C4840] hover:text-[#191815] hover:border-[#B88A44] transition-colors cursor-pointer shrink-0 shadow-[0_2px_8px_rgba(25,24,21,0.04)]"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h1 className="font-serif text-lg sm:text-xl text-[#191815] leading-tight">
                Studio <span className="italic text-[#9A6F2E]">Tools</span>
              </h1>
              <p className="text-[10px] text-[#7D776C] tracking-wide hidden sm:block">
                Shree Shyam Photo Studio
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2DDD2] text-[10px] font-medium text-[#6B665C] shrink-0">
            <Lock className="w-3 h-3 text-[#B88A44]" />
            <span>Private</span>
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 pt-6 space-y-6">
        {/* Clean Pill Tab Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TOOL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer border ${
                  active
                    ? "text-white border-transparent"
                    : "text-[#6B665C] hover:text-[#191815] bg-white border-[#E7E2D8]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeToolTab"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#191815] shadow-sm"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tool */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === "exam" ? (
              <ExamResizerTool />
            ) : activeTab === "passport" ? (
              <PassportSheetTool />
            ) : (
              <div className="bg-white rounded-3xl border border-[#E7E2D8] shadow-[0_8px_30px_rgba(25,24,21,0.04)] p-12 text-center">
                <p className="font-serif text-2xl text-[#191815] mb-1">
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