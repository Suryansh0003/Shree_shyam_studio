import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Upload,
  Sparkles,
  Cake,
  Heart,
  Smile,
  Coffee,
  Users,
  ChevronLeft,
  ChevronRight,
  Flame,
  Maximize2,
  X,
  ImageOff,
  LayoutGrid,
  Search,
  Layers,
  ShieldCheck,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_FILTERS,
  DIRECT_UPLOAD_CATEGORY,
  POPULAR_DESIGNS,
  ALL_STUDIO_DESIGNS,
} from "../data/studioData";

function DesignThumb({ src, alt, className }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-[#1A1A20] flex flex-col items-center justify-center p-4 text-center`}
      >
        <ImageOff className="w-5 h-5 text-[#E5C282]/55 mb-1.5" />
        <span className="text-[10px] text-white/40 leading-tight break-all">
          Add image:<br />
          <strong className="font-medium text-white/65">public{src}</strong>
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${className} object-contain`}
    />
  );
}

function CategoryVisual({ type }) {
  switch (type) {
    case "collage":
      return (
        <div className="w-14 h-14 border-2 border-[#E5C282]/70 bg-[#0F0F13] p-1.5 shadow-sm grid grid-cols-2 grid-rows-2 gap-1 rounded-lg">
          <div className="bg-white/15 row-span-2 rounded-[2px]" />
          <div className="bg-[#E5C282]/35 rounded-[2px]" />
          <div className="bg-white/10 rounded-[2px]" />
        </div>
      );
    case "birthday":
      return (
        <div className="w-14 h-14 rounded-2xl bg-[#E5C282]/12 border border-[#E5C282]/25 flex items-center justify-center">
          <Cake className="w-6 h-6 text-[#E5C282]" strokeWidth={1.5} />
        </div>
      );
    case "anniversary":
      return (
        <div className="w-14 h-14 rounded-2xl bg-rose-400/10 border border-rose-300/20 flex items-center justify-center">
          <Heart className="w-6 h-6 text-rose-300" strokeWidth={1.5} />
        </div>
      );
    case "friends":
      return (
        <div className="w-14 h-14 rounded-2xl bg-[#E5C282]/12 border border-[#E5C282]/25 flex items-center justify-center">
          <Users className="w-6 h-6 text-[#E5C282]" strokeWidth={1.5} />
        </div>
      );
    case "kids":
      return (
        <div className="w-14 h-14 rounded-2xl bg-amber-300/10 border border-amber-300/20 flex items-center justify-center">
          <Smile className="w-6 h-6 text-amber-200" strokeWidth={1.5} />
        </div>
      );
    case "mug":
      return (
        <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center">
          <Coffee className="w-6 h-6 text-[#F5DFB0]" strokeWidth={1.5} />
        </div>
      );
    default:
      return null;
  }
}

export default function CategoriesPage({
  customer,
  onSelectCategory,
  onSelectDesignDirect,
  onBack,
}) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewDesign, setPreviewDesign] = useState(null);
  const sliderRef = useRef(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = normalizedQuery
    ? ALL_STUDIO_DESIGNS.filter(
        (d) =>
          d.title.toLowerCase().includes(normalizedQuery) ||
          d.id.toLowerCase().includes(normalizedQuery) ||
          d.categoryTitle.toLowerCase().includes(normalizedQuery) ||
          (d.tag && d.tag.toLowerCase().includes(normalizedQuery))
      )
    : [];

  const filteredCategories =
    activeFilter === "all"
      ? CATEGORIES
      : CATEGORIES.filter((cat) => cat.group === activeFilter);

  const filteredAllDesigns =
    galleryFilter === "all"
      ? ALL_STUDIO_DESIGNS
      : ALL_STUDIO_DESIGNS.filter((d) => d.categoryId === galleryFilter);

  const scrollSlider = (direction) => {
    if (!sliderRef.current) return;
    const offset = direction === "left" ? -280 : 280;
    sliderRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const scrollToSection = (id) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleUseDesign = (design) => {
    const matchedCategory =
      CATEGORIES.find((c) => c.id === design.categoryId) ||
      DIRECT_UPLOAD_CATEGORY;
    setPreviewDesign(null);
    onSelectDesignDirect(matchedCategory, design);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-screen bg-[#0A0A0D] text-white pb-28 overflow-x-clip"
    >
      {/* Subtle Static Top Studio Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(229,194,130,0.14), transparent 72%)",
        }}
      />

      {/* Sticky Frosted Dark Top Header */}
      <header className="sticky top-0 z-30 bg-[#0A0A0D]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </button>

          <span className="font-serif text-sm sm:text-base tracking-tight text-white">
            Shree Shyam{" "}
            <span className="italic text-[#E5C282] font-normal">Studio</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E5C282]" />
            {customer.name}
          </span>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-7 sm:pt-11 space-y-11">
        {/* Greeting + Instant Search */}
        <section className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06, duration: 0.45 }}
          >
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#E5C282] font-medium mb-2">
              {customer.visitType === "returning"
                ? `Welcome Back, ${customer.name}`
                : `Hello, ${customer.name}`}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-white tracking-tight leading-tight">
              What would you like to{" "}
              <span className="italic font-normal bg-gradient-to-r from-[#F7E7C8] to-[#D4A657] bg-clip-text text-transparent">
                create today?
              </span>
            </h1>
          </motion.div>

          {/* Instant Design Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Birthday, Mug, Friends, or code like BD-01..."
              className="w-full rounded-2xl bg-[#141419] border border-white/[0.1] focus:border-[#E5C282]/70 pl-11 pr-10 py-3.5 text-sm text-white placeholder:text-white/35 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Results View */}
          <AnimatePresence>
            {normalizedQuery && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="rounded-3xl bg-[#121217] border border-white/[0.1] p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#E5C282]">
                    Search Results ({searchResults.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-xs text-white/50 hover:text-white cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <p className="text-xs text-white/50 py-4 text-center">
                    No matching design found. Try &quot;Birthday&quot;,
                    &quot;Mug&quot;, &quot;Friends&quot; or upload directly
                    below.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                    {searchResults.map((design) => (
                      <div
                        key={design.id}
                        onClick={() => setPreviewDesign(design)}
                        className="group bg-[#18181F] rounded-2xl border border-white/[0.08] hover:border-[#E5C282]/50 overflow-hidden cursor-pointer transition-all"
                      >
                        <div className="relative aspect-square bg-[#101014] p-2.5 flex items-center justify-center">
                          <DesignThumb
                            src={design.image}
                            alt={design.title}
                            className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/10 text-[10px] font-medium text-[#E5C282]">
                            {design.id}
                          </span>
                        </div>
                        <div className="p-3">
                          <p className="text-[10px] uppercase tracking-wider text-white/45">
                            {design.categoryTitle}
                          </p>
                          <p className="text-xs font-medium text-white mt-0.5 truncate">
                            {design.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Direct Studio Upload Hero Banner */}
          <motion.button
            type="button"
            onClick={() => onSelectCategory(DIRECT_UPLOAD_CATEGORY)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            className="group w-full text-left rounded-[28px] bg-gradient-to-br from-[#1B1814] via-[#151418] to-[#111116] border border-[#E5C282]/30 hover:border-[#E5C282]/60 p-6 sm:p-8 relative overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.45)] transition-all cursor-pointer"
          >
            {/* Subtle Gold Corner Glow */}
            <div className="absolute -right-14 -top-14 w-56 h-56 rounded-full bg-[#E5C282]/15 blur-3xl pointer-events-none transition-transform duration-700 group-hover:scale-125" />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-3 max-w-lg">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5C282]/15 border border-[#E5C282]/25 text-[#F5DFB0] text-[10px] uppercase tracking-[0.2em] font-medium">
                  <Sparkles className="w-3 h-3" />
                  <span>Fast-Track Studio Upload</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-[28px] tracking-tight text-white">
                  Send Photos Directly to Studio
                </h2>
                <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                  Skip WhatsApp quality loss. Upload original full-HD photos,
                  pick your frame & size, or simply type what you want made.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-white/50">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E5C282]" />
                    Original HD
                  </span>
                  <span>·</span>
                  <span>Zero Compression</span>
                  <span>·</span>
                  <span>Instant Token</span>
                </div>
              </div>

              {/* Clean Minimal Upload Button (No Heavy Glow) */}
              <div className="px-5 py-3 rounded-xl bg-white text-[#111111] text-xs font-semibold tracking-wide inline-flex items-center gap-2 self-start sm:self-center shrink-0 group-hover:bg-[#F5E6C8] transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Now</span>
              </div>
            </div>
          </motion.button>
        </section>

        {/* SECTION 1: POPULAR DESIGNS SLIDER */}
        <section id="sec-popular" className="scroll-mt-24">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#E5C282] font-medium mb-1">
                <Flame className="w-3.5 h-3.5" />
                <span>Customer Favorites</span>
              </p>
              <h2 className="font-serif text-2xl sm:text-[26px] text-white tracking-tight">
                Popular Designs
              </h2>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollSlider("left")}
                className="w-9 h-9 rounded-full bg-[#15151B] border border-white/[0.1] flex items-center justify-center text-white/75 hover:bg-[#E5C282] hover:text-[#111111] hover:border-[#E5C282] transition-colors cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSlider("right")}
                className="w-9 h-9 rounded-full bg-[#15151B] border border-white/[0.1] flex items-center justify-center text-white/75 hover:bg-[#E5C282] hover:text-[#111111] hover:border-[#E5C282] transition-colors cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={sliderRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-5 px-5 sm:mx-0 sm:px-0"
          >
            {POPULAR_DESIGNS.map((design, idx) => (
              <motion.div
                key={design.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.4 }}
                onClick={() => setPreviewDesign(design)}
                className="group snap-start shrink-0 w-[235px] sm:w-[255px] bg-[#141419] rounded-3xl border border-white/[0.08] hover:border-[#E5C282]/45 overflow-hidden shadow-lg shadow-black/30 transition-all cursor-pointer"
              >
                <div className="relative aspect-square bg-[#0E0E12] p-3 flex items-center justify-center overflow-hidden">
                  <DesignThumb
                    src={design.image}
                    alt={design.title}
                    className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/10 text-[10px] font-medium text-[#E5C282] tracking-wider">
                    {design.id}
                  </span>
                  <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-white flex items-center justify-center group-hover:bg-[#E5C282] group-hover:text-[#111111] transition-colors">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#E5C282]/85 font-medium">
                    {design.categoryTitle}
                  </p>
                  <h3 className="font-serif text-base text-white mt-0.5 truncate">
                    {design.title}
                  </h3>
                  <div className="mt-3 pt-3 border-t border-white/[0.07] flex items-center justify-between text-[11px] font-medium text-white/55 group-hover:text-white transition-colors">
                    <span>Preview & select</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#E5C282]" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* SECTION 2: BROWSE BY CATEGORY */}
        <section id="sec-categories" className="scroll-mt-24">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45 font-medium mb-1">
                Shop By Occasion
              </p>
              <h2 className="font-serif text-2xl sm:text-[26px] text-white tracking-tight">
                Browse Categories
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-[#141419] border border-white/[0.09]">
              {CATEGORY_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "text-[#111111]"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeFilterPill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 bg-[#E5C282] rounded-full"
                      />
                    )}
                    <span className="relative z-10">{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredCategories.map((category, index) => (
                <motion.button
                  layout
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.32,
                    delay: index * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group text-left bg-[#141419] rounded-3xl p-5 border border-white/[0.08] hover:border-[#E5C282]/45 hover:bg-[#18181F] transition-all flex flex-col justify-between min-h-[195px] cursor-pointer shadow-lg shadow-black/20"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-white/60">
                      {category.tag}
                    </span>

                    <div className="transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-2">
                      <CategoryVisual type={category.previewType} />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <h4 className="font-serif text-xl text-white mb-1">
                        {category.title}
                      </h4>
                      <p className="text-xs text-white/50 leading-relaxed">
                        {category.subtitle}
                      </p>
                    </div>

                    <div className="w-9 h-9 rounded-full border border-white/[0.12] flex items-center justify-center shrink-0 text-white/75 group-hover:bg-[#E5C282] group-hover:text-[#111111] group-hover:border-[#E5C282] transition-colors">
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* SECTION 3: ALL STUDIO DESIGNS TOGETHER */}
        <section
          id="sec-all"
          className="scroll-mt-24 pt-6 border-t border-white/[0.08]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#E5C282] font-medium mb-1">
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Full Studio Catalogue</span>
              </p>
              <h2 className="font-serif text-2xl sm:text-[26px] text-white tracking-tight">
                Explore All Designs
              </h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: "all", label: "All Designs" },
                ...CATEGORIES.map((c) => ({
                  id: c.id,
                  label: c.title.split(" ")[0],
                })),
              ].map((tab) => {
                const active = galleryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGalleryFilter(tab.id)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#E5C282] text-[#111111] border-[#E5C282]"
                        : "bg-[#141419] text-white/60 border-white/[0.1] hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredAllDesigns.map((design) => (
                <motion.div
                  layout
                  key={design.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.28 }}
                  onClick={() => setPreviewDesign(design)}
                  className="group bg-[#141419] rounded-2xl border border-white/[0.08] hover:border-[#E5C282]/45 overflow-hidden transition-all cursor-pointer shadow-md shadow-black/25"
                >
                  <div className="relative aspect-square bg-[#0E0E12] p-2.5 flex items-center justify-center overflow-hidden">
                    <DesignThumb
                      src={design.image}
                      alt={design.title}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/10 text-[10px] font-medium text-[#E5C282]">
                      {design.id}
                    </span>
                  </div>

                  <div className="p-3">
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      {design.categoryTitle}
                    </p>
                    <p className="text-xs font-medium text-white mt-0.5 truncate">
                      {design.title}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>
      </main>

      {/* FLOATING FROSTED GLASS BOTTOM DOCK */}
      <nav className="fixed bottom-4 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 p-1.5 rounded-full bg-[#16161C]/85 backdrop-blur-2xl border border-white/[0.14] shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
          <button
            type="button"
            onClick={() => scrollToSection("sec-popular")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-medium text-white/75 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-[#E5C282]" />
            <span>Popular</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("sec-categories")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-medium text-white/75 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#E5C282]" />
            <span>Categories</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("sec-all")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-medium text-white/75 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#E5C282]" />
            <span>All</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory(DIRECT_UPLOAD_CATEGORY)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold bg-white text-[#111111] hover:bg-[#F5E6C8] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>
        </div>
      </nav>

      {/* FULLSCREEN DARK GLASS DESIGN PREVIEW MODAL */}
      <AnimatePresence>
        {previewDesign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewDesign(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#141419] border border-white/[0.12] rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="relative bg-[#0C0C10] max-h-[60vh] p-5 flex items-center justify-center overflow-hidden">
                <DesignThumb
                  src={previewDesign.image}
                  alt={previewDesign.title}
                  className="w-full h-full max-h-[54vh]"
                />
                <button
                  type="button"
                  onClick={() => setPreviewDesign(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/75 border border-white/15 text-white flex items-center justify-center hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 border border-white/10 text-[#E5C282] text-xs tracking-wider font-medium">
                  Design #{previewDesign.id}
                </span>
              </div>

              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#E5C282] font-medium">
                    {previewDesign.categoryTitle}
                  </p>
                  <h4 className="font-serif text-lg text-white">
                    {previewDesign.title}
                  </h4>
                  <p className="text-xs text-white/50 mt-0.5">
                    We will craft your photo in this exact style
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUseDesign(previewDesign)}
                  className="shrink-0 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#F5E6C8] to-[#D4A657] text-[#111111] text-xs font-semibold hover:brightness-105 transition-all cursor-pointer"
                >
                  Use This
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}