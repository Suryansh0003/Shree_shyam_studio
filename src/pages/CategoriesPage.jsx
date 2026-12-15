import StudioBackground from "../components/StudioBackground";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  Upload,
  Search,
  X,
  ArrowRight,
  ZoomIn,
  Flame,
} from "lucide-react";
import { CATEGORIES } from "../data/studioData";
import { fetchStudioDesigns } from "../lib/studioCloud";

const GRID_VARIANTS = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
    },
  },
};

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function CategoriesPage({
  customer,
  onSelectCategory,
  onSelectDesignDirect,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("popular"); // "popular" | category.id
  const [zoomedDesign, setZoomedDesign] = useState(null);
  const [liveDesigns, setLiveDesigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchStudioDesigns()
      .then((rows) => {
        if (!active) return;
        const mapped = rows
          .map((row) => {
            const cat = CATEGORIES.find((c) => c.id === row.category_id);
            if (!cat) return null;
            return {
              id: row.code,
              dbId: row.id,
              title: row.title,
              tag: row.tag || "Studio Design",
              image: row.image_url,
              popular: Boolean(row.popular),
              category: cat,
            };
          })
          .filter(Boolean);
        setLiveDesigns(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const popularDesigns = useMemo(
    () => liveDesigns.filter((d) => d.popular),
    [liveDesigns]
  );

  const displayedDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return liveDesigns.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.id.toLowerCase().includes(q) ||
          d.tag.toLowerCase().includes(q) ||
          d.category.title.toLowerCase().includes(q)
      );
    }

    if (activeFilter === "popular") return popularDesigns;
    return liveDesigns.filter((d) => d.category.id === activeFilter);
  }, [searchQuery, activeFilter, liveDesigns, popularDesigns]);

  const handleQuickUpload = () => {
    const generalCategory =
      CATEGORIES.find((c) => c.id === "collage") || CATEGORIES[0];
    onSelectCategory(generalCategory);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-screen bg-[#0A0A0D] text-white pb-14"
      
    > 
    <StudioBackground />
      {/* Clean Sticky Header */}
      <header className="sticky top-0 z-20 bg-[#0A0A0D]/90 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 pr-16 flex items-center justify-between gap-3">
          <span className="font-serif text-base sm:text-xl tracking-tight text-white truncate">
            Shree Shyam{" "}
            <span className="italic text-[#E5C282]">Photo Studio</span>
          </span>

          <span className="shrink-0 max-w-[120px] sm:max-w-[180px] truncate inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E5C282] shrink-0" />
            <span className="truncate">{customer.name}</span>
          </span>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-5 sm:pt-7 space-y-5">
        {/* Compact Minimal Direct Upload Bar with Subtle Shimmer */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1B1711] via-[#141419] to-[#141419] border border-[#E5C282]/25 px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3"
        >
          <div className="pointer-events-none absolute -left-10 -top-10 w-36 h-36 rounded-full bg-[#E5C282]/[0.07] blur-2xl" />

          <div className="min-w-0 relative z-10">
            <h2 className="font-serif text-base sm:text-lg text-white leading-tight truncate">
              Send Photos Directly
            </h2>
            <p className="text-[11px] text-white/55 truncate mt-0.5">
              Original HD · Zero Compression · Instant Token
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleQuickUpload}
            className="relative overflow-hidden shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#0A0A0D] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#E5C282] transition-colors cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
          >
            {/* Periodic Subtle Gold Light Sheen */}
            <motion.span
              aria-hidden="true"
              initial={{ x: "-140%" }}
              animate={{ x: "240%" }}
              transition={{
                repeat: Infinity,
                repeatDelay: 3.6,
                duration: 1.15,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#E5C282]/55 to-transparent"
            />
            <Upload className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Upload</span>
          </motion.button>
        </motion.div>

        {/* Compact Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Birthday, Mug, Friends, or design code..."
            className="w-full rounded-xl bg-[#141419] border border-white/[0.1] focus:border-[#E5C282]/70 pl-10 pr-9 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/35 outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="p-1 rounded-full text-white/45 hover:text-white hover:bg-white/[0.08] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Horizontal Sliding Category Pills with Smooth Gold layoutId */}
        {!searchQuery.trim() && (
          <LayoutGroup>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveFilter("popular")}
                className={`relative shrink-0 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  activeFilter === "popular"
                    ? "text-[#0A0A0D] border-[#E5C282] font-semibold"
                    : "bg-[#141419] text-white/70 border-white/[0.08] hover:text-white"
                }`}
              >
                {activeFilter === "popular" && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#E5C282]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Popular</span>
                </span>
              </button>

              {CATEGORIES.map((cat) => {
                const isActive = activeFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveFilter(cat.id)}
                    className={`relative shrink-0 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? "text-[#0A0A0D] border-[#E5C282] font-semibold"
                        : "bg-[#141419] text-white/70 border-white/[0.08] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeCategoryPill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#E5C282]"
                      />
                    )}
                    <span className="relative z-10">{cat.title}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        )}

        {/* Designs Grid — Skeleton Loader + Staggered Reveal */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#141419] border border-white/[0.06] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/5] w-full bg-white/[0.04]" />
                <div className="p-3 space-y-2">
                  <div className="h-3.5 w-2/3 rounded bg-white/[0.07]" />
                  <div className="h-2.5 w-1/2 rounded bg-white/[0.04]" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedDesigns.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-[#141419] border border-white/[0.08] p-6 text-center space-y-3"
          >
            <p className="text-xs text-white/55">
              {searchQuery.trim()
                ? `No designs found for "${searchQuery}".`
                : "No designs in this category yet."}
            </p>
            <button
              type="button"
              onClick={handleQuickUpload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#0A0A0D] text-xs font-semibold hover:bg-[#E5C282] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Your Photo Directly</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`${activeFilter}-${searchQuery.trim()}`}
            variants={GRID_VARIANTS}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5"
          >
            {displayedDesigns.map((design) => (
              <DesignCard
                key={`${design.category.id}-${design.dbId || design.id}`}
                design={design}
                onClick={() => onSelectDesignDirect(design.category, design)}
                onZoom={(d) => setZoomedDesign(d)}
              />
            ))}
          </motion.div>
        )}
      </main>

      {/* Smooth Zoom Lightbox Modal */}
      <AnimatePresence>
        {zoomedDesign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedDesign(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-[#141419] border border-white/[0.14] overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#E5C282] font-mono">
                    {zoomedDesign.id} · {zoomedDesign.category.title}
                  </p>
                  <h3 className="font-serif text-base sm:text-lg text-white truncate">
                    {zoomedDesign.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setZoomedDesign(null)}
                  className="p-2 rounded-full bg-white/[0.06] text-white/80 hover:bg-white hover:text-[#0A0A0D] transition-colors cursor-pointer shrink-0"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 bg-[#0B0B0F] flex items-center justify-center">
                <img
                  src={zoomedDesign.image}
                  alt={zoomedDesign.title}
                  className="max-h-[65vh] w-auto max-w-full object-contain rounded-xl"
                />
              </div>

              <div className="px-5 py-3.5 border-t border-white/[0.08] flex items-center justify-between gap-3">
                <span className="text-xs text-white/55">
                  {zoomedDesign.tag}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const target = zoomedDesign;
                    setZoomedDesign(null);
                    onSelectDesignDirect(target.category, target);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E5C282] text-[#0A0A0D] text-xs font-semibold hover:brightness-105 transition-all cursor-pointer"
                >
                  <span>Use This Design</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function DesignCard({ design, onClick, onZoom }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      variants={CARD_VARIANTS}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="group relative rounded-2xl bg-[#141419] hover:bg-[#191922] border border-white/[0.08] hover:border-[#E5C282]/50 hover:shadow-[0_14px_34px_-10px_rgba(229,194,130,0.2)] overflow-hidden transition-all duration-300 flex flex-col"
    >
      {/* Subtle Bottom Warm Gold Glow on Hover */}
      <div className="pointer-events-none absolute inset-x-4 bottom-0 h-16 bg-gradient-to-t from-[#E5C282]/[0.12] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Taller, Bigger Photo Area */}
      <div className="relative aspect-[4/5] w-full bg-[#0A0A0D] overflow-hidden p-1.5">
        <button
          type="button"
          onClick={onClick}
          className="w-full h-full block cursor-pointer rounded-xl overflow-hidden"
        >
          {design.image && !imgError ? (
            <img
              src={design.image}
              alt={design.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-contain group-hover:scale-[1.035] transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#1C1A16] to-[#111116] rounded-xl">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#E5C282]/80 mb-1">
                {design.id}
              </span>
              <span className="font-serif text-sm text-white/75">
                {design.title}
              </span>
            </div>
          )}
        </button>

        <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs border border-white/10 text-[10px] font-mono text-[#E5C282]">
          {design.id}
        </span>

        {design.image && !imgError && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onZoom(design);
            }}
            aria-label={`Zoom ${design.title}`}
            title="Zoom photo"
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/75 hover:bg-[#E5C282] text-white hover:text-[#0A0A0D] border border-white/15 flex items-center justify-center transition-colors cursor-pointer backdrop-blur-xs"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onClick}
        className="relative z-10 px-3 py-2.5 flex-1 flex flex-col justify-between gap-1 text-left cursor-pointer"
      >
        <h3 className="font-serif text-sm text-white group-hover:text-[#E5C282] transition-colors line-clamp-1">
          {design.title}
        </h3>
        <div className="flex items-center justify-between text-[11px] text-[#E5C282]/85">
          <span className="text-white/45 truncate pr-2">
            {design.category.title}
          </span>
          <span className="shrink-0 group-hover:translate-x-0.5 transition-transform">
            Use →
          </span>
        </div>
      </button>
    </motion.div>
  );
}