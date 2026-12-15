export const CATEGORY_FILTERS = [
  { id: "all", label: "All" },
  { id: "occasions", label: "Occasions" },
  { id: "gifts", label: "Collage & Gifts" },
];

export const CATEGORIES = [
  {
    id: "birthday",
    title: "Birthday Specials",
    subtitle: "Custom birthday posters, mosaics & gift frames",
    group: "occasions",
    tag: "Celebration",
    previewType: "birthday",
    defaultOrientation: "portrait",
  },
  {
    id: "anniversary",
    title: "Anniversary & Couple",
    subtitle: "Timeless keepsakes with dates & romantic quotes",
    group: "occasions",
    tag: "Romantic",
    previewType: "anniversary",
    defaultOrientation: "portrait",
  },
  {
    id: "friends",
    title: "Friends & Besties",
    subtitle: "Squad memories, friendship day & bestie gift frames",
    group: "occasions",
    tag: "Squad Vibes",
    previewType: "friends",
    defaultOrientation: "portrait",
  },
  {
    id: "kids",
    title: "Kids Zone",
    subtitle: "Baby milestones, cute themes & nursery frames",
    group: "occasions",
    tag: "Milestones",
    previewType: "kids",
    defaultOrientation: "square",
  },
  {
    id: "collage",
    title: "Collage Frames",
    subtitle: "Multiple memories arranged in one aesthetic frame",
    group: "gifts",
    tag: "Multi-Photo",
    previewType: "collage",
    defaultOrientation: "portrait",
  },
  {
    id: "mug",
    title: "Cup / Mug Printing",
    subtitle: "Ceramic, magic & personalized photo mugs",
    group: "gifts",
    tag: "Custom Gift",
    previewType: "mug",
    defaultOrientation: "landscape",
  },
];

export const DIRECT_UPLOAD_CATEGORY = {
  id: "custom-upload",
  title: "Direct Photo Upload",
  subtitle:
    "Already know what you need? Upload your photos & choose frame/size directly.",
  group: "direct",
  tag: "Fast Track",
  previewType: "custom",
  defaultOrientation: "portrait",
};

export const FRAME_STYLES = [
  {
    id: "matte-black",
    name: "Matte Black",
    swatch: "#1A1A1A",
    borderClass: "border-[10px] border-[#1A1A1A] bg-white p-2.5",
    tag: "Classic",
  },
  {
    id: "warm-gold",
    name: "Warm Gold",
    swatch: "#B89352",
    borderClass: "border-[10px] border-[#B89352] bg-[#FCFBF8] p-2.5",
    tag: "Premium",
  },
  {
    id: "natural-wood",
    name: "Natural Wood",
    swatch: "#8B5E3C",
    borderClass: "border-[10px] border-[#8B5E3C] bg-[#FAF6F0] p-2",
    tag: "Warm",
  },
  {
    id: "gallery-white",
    name: "Minimal White",
    swatch: "#FFFFFF",
    borderClass:
      "border-[10px] border-white ring-1 ring-[#171717]/15 bg-[#F5F5F4] p-2.5",
    tag: "Minimal",
  },
  {
    id: "no-frame",
    name: "No Frame",
    swatch: "transparent",
    borderClass: "border border-[#171717]/10 bg-white p-0",
    tag: "Print Only",
  },
];

export const PRINT_SIZES = [
  { id: "4x6", label: "4 × 6 in", desc: "Desk / Album" },
  { id: "5x7", label: "5 × 7 in", desc: "Tabletop" },
  { id: "6x8", label: "6 × 8 in", desc: "Compact Wall" },
  { id: "8x12", label: "8 × 12 in", desc: "A4 Popular" },
  { id: "12x18", label: "12 × 18 in", desc: "Large Wall" },
  { id: "custom", label: "Custom", desc: "Decide at counter" },
];

export const MUG_OPTIONS = [
  {
    id: "white-ceramic",
    label: "Classic White Ceramic",
    desc: "11 oz glossy finish",
  },
  {
    id: "magic-mug",
    label: "Magic Mug",
    desc: "Photo appears with hot drink",
  },
  { id: "heart-handle", label: "Heart Handle Mug", desc: "Gift special" },
  {
    id: "inner-color",
    label: "Colored Inside Mug",
    desc: "Red / Black / Blue inside",
  },
];

export const INSTRUCTION_CHIPS = [
  "Brighten & color correct",
  "Add name & date",
  "Soft blur background",
  "Arrange as clean collage",
  "Remove background clutter",
  "Gift wrap please",
];

// Apne real studio designs yahan add karo (popular: true karoge toh top slider me aayega)
export const STUDIO_DESIGNS = {};
// Automatically saare designs ki combined list + popular list banata hai
export const ALL_STUDIO_DESIGNS = Object.entries(STUDIO_DESIGNS).flatMap(
  ([categoryId, items]) => {
    const categoryMeta = CATEGORIES.find((c) => c.id === categoryId);
    return items.map((item) => ({
      ...item,
      categoryId,
      categoryTitle: categoryMeta?.title || categoryId,
    }));
  }
);

export const POPULAR_DESIGNS = ALL_STUDIO_DESIGNS.filter(
  (item) => item.popular
);