import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cake,
  Heart,
  Users,
  Baby,
  Coffee,
  LayoutGrid,
  Sparkles,
  Upload,
  Search,
  X,
  Flame,
  Compass,
  Check,
  ArrowRight,
  ZoomIn,
} from "lucide-react";
import { CATEGORIES, STUDIO_DESIGNS } from "../data/studioData";
import { fetchStudioDesigns } from "../lib/studioCloud";

const CATEGORY_ICONS = {
  birthday: Cake,
  anniversary: Heart,
  friends: Users,
  kids: Baby,
  mug: Coffee,
  collage: LayoutGrid,
};

export default function CategoriesPage({
  customer,
  onSelectCategory,
  onSelectDesignDirect,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("popular");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("all");
  const [zoomedDesign, setZoomedDesign] = useState(null);

const [liveDesigns, setLiveDesigns] = useState([]);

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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allDesigns = liveDesigns;

  const popularDesigns = useMemo(() => {
    return allDesigns.filter((d) => d.popular);
  }, [allDesigns]);

  const isSearching = searchQuery.trim().length > 0;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { categories: [], designs: [] };

    const matchedCategories = CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );

    const matchedDesigns = allDesigns.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.tag.toLowerCase().includes(q) ||
        d.category.title.toLowerCase().includes(q)
    );

    return { categories: matchedCategories, designs: matchedDesigns };
  }, [searchQuery, allDesigns]);

  const filteredAllDesigns = useMemo(() => {
    if (activeCategoryFilter === "all") return allDesigns;
    return allDesigns.filter((d) => d.category.id === activeCategoryFilter);
  }, [allDesigns, activeCategoryFilter]);

  const handleQuickUpload = () => {
    const generalCategory =
      CATEGORIES.find((c) => c.id === "collage") || CATEGORIES[0];
    onSelectCategory(generalCategory);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#0A0A0D] text-white pb-28"
    >
      {/* Top Header — pr-16 leaves clean room for fixed top-right 3-dots menu */}
      <header className="sticky top-0 z-20 bg-[#0A0A0D]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 pr-16 flex items-center justify-between gap-3">
          <span className="font-serif text-base sm:text-xl tracking-tight text-white truncate">
            Shree Shyam <span className="italic text-[#E5C282]">Studio</span>
          </span>

          <span className="shrink-0 max-w-[120px] sm:max-w-[180px] truncate inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E5C282] shrink-0" />
            <span className="truncate">{customer.name}</span>
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-7 sm:pt-10">
        {/* Greeting + Search Bar */}
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#E5C282] font-medium mb-2">
            Hello, {customer.name}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-white tracking-tight leading-[1.12] mb-5">
            What would you like to{" "}
            <span className="italic text-[#E5C282]">create</span> today?
          </h1>

          <div className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                className="p-1.5 rounded-full text-white/45 hover:text-white hover:bg-white/[0.08] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Direct Upload Hero Banner */}
        {!isSearching && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mb-10 sm:mb-12 rounded-3xl bg-gradient-to-br from-[#1B1813] via-[#141419] to-[#111116] border border-[#E5C282]/25 p-5 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
          >
            <div className="max-w-xl space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5C282]/12 border border-[#E5C282]/25 text-[10px] uppercase tracking-[0.2em] text-[#E5C282] font-medium">
                <Sparkles className="w-3 h-3" />
                <span>Fast-Track Studio Upload</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-white leading-snug">
                Send Photos Directly to Studio
              </h2>
              <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                Skip WhatsApp quality loss. Upload original full-HD photos, pick
                your frame &amp; size, or simply type what you want made.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] text-white/50">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[#E5C282]" /> Original HD
                </span>
                <span>·</span>
                <span>Zero Compression</span>
                <span>·</span>
                <span>Instant Token</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickUpload}
              className="shrink-0 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-[#0A0A0D] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#E5C282] transition-colors cursor-pointer shadow-lg"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Now</span>
            </button>
          </motion.div>
        )}

        {/* Search Results View */}
        {isSearching ? (
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl text-white mb-4">
                Matching Categories ({searchResults.categories.length})
              </h2>
              {searchResults.categories.length === 0 ? (
                <p className="text-xs text-white/45">
                  No categories match &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.categories.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.id] || Sparkles;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onSelectCategory(cat)}
                        className="group text-left rounded-2xl bg-[#141419] hover:bg-[#191920] border border-white/[0.08] hover:border-[#E5C282]/45 p-5 transition-all cursor-pointer flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-[#E5C282]">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-serif text-lg text-white group-hover:text-[#E5C282] transition-colors">
                              {cat.title}
                            </h3>
                            <p className="text-xs text-white/50">
                              {cat.subtitle}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-white/35 group-hover:text-[#E5C282] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h2 className="font-serif text-xl sm:text-2xl text-white mb-4">
                Matching Designs ({searchResults.designs.length})
              </h2>
              {searchResults.designs.length === 0 ? (
                <div className="rounded-2xl bg-[#141419] border border-white/[0.08] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-white/55">
                    No sample design found for &ldquo;{searchQuery}&rdquo;. You
                    can still upload your photo and describe your idea.
                  </p>
                  <button
                    type="button"
                    onClick={handleQuickUpload}
                    className="shrink-0 px-4 py-2.5 rounded-xl bg-white text-[#0A0A0D] text-xs font-semibold cursor-pointer"
                  >
                    Upload Photo Instead
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                  {searchResults.designs.map((design) => (
                    <DesignCard
                      key={`${design.category.id}-${design.id}`}
                      design={design}
                      onClick={() =>
                        onSelectDesignDirect(design.category, design)
                      }
                      onZoom={(d) => setZoomedDesign(d)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "popular" && (
              <motion.section
                key="tab-popular"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-end justify-between mb-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5C282] font-medium mb-1">
                      Customer Favorites
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl text-white">
                      Popular Designs
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("all")}
                    className="text-xs text-white/55 hover:text-[#E5C282] transition-colors cursor-pointer"
                  >
                    View all →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                  {popularDesigns.map((design) => (
                    <DesignCard
                      key={`${design.category.id}-${design.id}`}
                      design={design}
                      onClick={() =>
                        onSelectDesignDirect(design.category, design)
                      }
                      onZoom={(d) => setZoomedDesign(d)}
                    />
                  ))}
                </div>
              </motion.section>
            )}

            {activeTab === "categories" && (
              <motion.section
                key="tab-categories"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5C282] font-medium mb-1">
                    Browse by Occasion
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-white">
                    Studio Categories
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {CATEGORIES.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.id] || Sparkles;
                    const count = (STUDIO_DESIGNS[cat.id] || []).length;
                    return (
                      <motion.button
                        key={cat.id}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => onSelectCategory(cat)}
                        className="group text-left rounded-2xl bg-[#141419] hover:bg-[#191921] border border-white/[0.08] hover:border-[#E5C282]/45 p-5 sm:p-6 transition-all cursor-pointer flex flex-col justify-between gap-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-[#E5C282] group-hover:scale-105 transition-transform">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] uppercase tracking-[0.18em] text-white/40 bg-white/[0.04] px-2.5 py-1 rounded-full">
                            {count} styles
                          </span>
                        </div>

                        <div>
                          <h3 className="font-serif text-xl text-white group-hover:text-[#E5C282] transition-colors">
                            {cat.title}
                          </h3>
                          <p className="text-xs text-white/55 mt-1 leading-relaxed">
                            {cat.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs text-white/60 group-hover:text-white">
                          <span>Select &amp; upload</span>
                          <ArrowRight className="w-4 h-4 text-[#E5C282] group-hover:translate-x-1 transition-transform" />
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.section>
            )}

            {activeTab === "all" && (
              <motion.section
                key="tab-all"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5C282] font-medium mb-1">
                    Complete Catalogue
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-white mb-4">
                    All Designs
                  </h2>

                  <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    <button
                      type="button"
                      onClick={() => setActiveCategoryFilter("all")}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        activeCategoryFilter === "all"
                          ? "bg-[#E5C282] text-[#0A0A0D] border-[#E5C282]"
                          : "bg-[#141419] text-white/65 border-white/[0.08] hover:text-white"
                      }`}
                    >
                      All ({allDesigns.length})
                    </button>
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategoryFilter(cat.id)}
                        className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          activeCategoryFilter === cat.id
                            ? "bg-[#E5C282] text-[#0A0A0D] border-[#E5C282]"
                            : "bg-[#141419] text-white/65 border-white/[0.08] hover:text-white"
                        }`}
                      >
                        {cat.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                  {filteredAllDesigns.map((design) => (
                    <DesignCard
                      key={`${design.category.id}-${design.id}`}
                      design={design}
                      onClick={() =>
                        onSelectDesignDirect(design.category, design)
                      }
                      onZoom={(d) => setZoomedDesign(d)}
                    />
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Bottom Floating Navigation Bar — Compact & Well-Fitted on Mobile */}
      <nav
        aria-label="Browse sections"
        className="fixed bottom-4 inset-x-0 z-30 flex justify-center px-3 pointer-events-none"
      >
        <div className="pointer-events-auto max-w-full flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-full bg-[#16161D]/95 backdrop-blur-xl border border-white/[0.14] shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
          <button
            type="button"
            onClick={() => setActiveTab("popular")}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "popular" && !isSearching
                ? "bg-[#E5C282] text-[#0A0A0D] font-semibold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>Popular</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "categories" && !isSearching
                ? "bg-[#E5C282] text-[#0A0A0D] font-semibold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Categories</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "all" && !isSearching
                ? "bg-[#E5C282] text-[#0A0A0D] font-semibold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>All</span>
          </button>

          <button
            type="button"
            onClick={handleQuickUpload}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap bg-white text-[#0A0A0D] hover:bg-[#E5C282] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>Upload</span>
          </button>
        </div>
      </nav>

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
              {/* Modal Header */}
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

              {/* Full Uncropped Image */}
              <div className="p-4 bg-[#0B0B0F] flex items-center justify-center">
                <img
                  src={zoomedDesign.image}
                  alt={zoomedDesign.title}
                  className="max-h-[62vh] w-auto max-w-full object-contain rounded-xl"
                />
              </div>

              {/* Modal Footer Action */}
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
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      className="group rounded-2xl bg-[#141419] hover:bg-[#191921] border border-white/[0.08] hover:border-[#E5C282]/45 overflow-hidden transition-all flex flex-col"
    >
      <div className="relative aspect-[4/3] w-full bg-[#0A0A0D] overflow-hidden p-2">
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
              className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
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

        <span className="pointer-events-none absolute top-3 left-3 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs border border-white/10 text-[10px] font-mono text-[#E5C282]">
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
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/75 hover:bg-[#E5C282] text-white hover:text-[#0A0A0D] border border-white/15 flex items-center justify-center transition-colors cursor-pointer backdrop-blur-xs"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onClick}
        className="p-3.5 flex-1 flex flex-col justify-between gap-2 text-left cursor-pointer"
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">
            {design.category.title}
          </p>
          <h3 className="font-serif text-sm sm:text-base text-white group-hover:text-[#E5C282] transition-colors line-clamp-1 mt-0.5">
            {design.title}
          </h3>
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#E5C282]/90 pt-1">
          <span>{design.tag}</span>
          <span>Use →</span>
        </div>
      </button>
   </motion.div>
  );
}