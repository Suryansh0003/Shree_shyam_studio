import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Maximize2, X, Sparkles, ImageOff } from "lucide-react";

function DesignImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-[#1A1A20] flex flex-col items-center justify-center p-3 text-center`}
      >
        <ImageOff className="w-5 h-5 text-[#E5C282]/55 mb-1.5" />
        <span className="text-[10px] text-white/40 leading-tight break-all">
          Add photo at<br />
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

export default function DesignGalleryPicker({
  designs = [],
  selectedDesign,
  onSelectDesign,
}) {
  const [zoomedDesign, setZoomedDesign] = useState(null);

  if (!designs.length) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium">
          Choose a Studio Design (Optional)
        </label>
        {selectedDesign && (
          <button
            type="button"
            onClick={() => onSelectDesign(null)}
            className="text-[11px] text-[#E5C282] hover:underline cursor-pointer"
          >
            Clear ({selectedDesign.id})
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Default Custom Option */}
        <button
          type="button"
          onClick={() => onSelectDesign(null)}
          className={`rounded-2xl border p-3.5 text-left flex flex-col justify-between min-h-[156px] transition-all cursor-pointer ${
            !selectedDesign
              ? "border-[#E5C282]/80 bg-[#E5C282]/[0.12] text-white shadow-[0_0_25px_rgba(229,194,130,0.12)]"
              : "border-white/[0.1] bg-[#141419] hover:border-white/25"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                !selectedDesign
                  ? "bg-[#E5C282]/20 text-[#E5C282]"
                  : "bg-white/[0.06] text-[#E5C282]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            {!selectedDesign && (
              <span className="w-5 h-5 rounded-full bg-[#E5C282] text-[#111111] flex items-center justify-center">
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold leading-snug text-white">
              Custom / Studio Choice
            </p>
            <p className="text-[10px] mt-1 leading-relaxed text-white/50">
              Let our designer create a custom look for your photo
            </p>
          </div>
        </button>

        {/* Studio Design Cards */}
        {designs.map((design) => {
          const isSelected = selectedDesign?.id === design.id;
          return (
            <div
              key={design.id}
              onClick={() => onSelectDesign(design)}
              className={`group relative rounded-2xl border overflow-hidden transition-all cursor-pointer bg-[#141419] ${
                isSelected
                  ? "border-[#E5C282] ring-2 ring-[#E5C282]/60 shadow-[0_0_24px_rgba(229,194,130,0.16)]"
                  : "border-white/[0.09] hover:border-white/30"
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#0E0E12] p-2 flex items-center justify-center">
                <DesignImage
                  src={design.image}
                  alt={design.title}
                  className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                />

                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/10 text-[10px] font-medium text-[#E5C282] tracking-wider">
                  {design.id}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomedDesign(design);
                  }}
                  title="Preview full design"
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 border border-white/15 hover:bg-[#E5C282] hover:text-[#111111] text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>

                {isSelected && (
                  <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-[#E5C282] text-[#111111] text-[10px] font-semibold flex items-center gap-1 shadow-sm">
                    <Check className="w-3 h-3" strokeWidth={3} /> Selected
                  </div>
                )}
              </div>

              <div className="p-2.5">
                <p className="text-xs font-medium text-white truncate">
                  {design.title}
                </p>
                {design.tag && (
                  <p className="text-[10px] text-white/45 mt-0.5">
                    {design.tag}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Zoom Modal */}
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
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#141419] border border-white/[0.12] rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="relative bg-[#0C0C10] max-h-[60vh] p-4 flex items-center justify-center overflow-hidden">
                <DesignImage
                  src={zoomedDesign.image}
                  alt={zoomedDesign.title}
                  className="w-full h-full max-h-[54vh]"
                />
                <button
                  type="button"
                  onClick={() => setZoomedDesign(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/75 border border-white/15 text-white flex items-center justify-center hover:bg-white hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 border border-white/10 text-[#E5C282] text-xs tracking-wider font-medium">
                  Design #{zoomedDesign.id}
                </span>
              </div>

              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-serif text-lg text-white">
                    {zoomedDesign.title}
                  </h4>
                  <p className="text-xs text-white/50">
                    Your uploaded photo will be placed in this style
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectDesign(zoomedDesign);
                    setZoomedDesign(null);
                  }}
                  className="shrink-0 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#F5E6C8] to-[#D4A657] text-[#111111] text-xs font-semibold hover:brightness-105 transition-all cursor-pointer"
                >
                  Use This
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}