import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Upload,
  Plus,
  X,
  Check,
  Sparkles,
  Image as ImageIcon,
  Send,
  Phone,
  Coffee,
  Eye,
  Loader2,
} from "lucide-react";
import {
  FRAME_STYLES,
  PRINT_SIZES,
  MUG_OPTIONS,
  INSTRUCTION_CHIPS,
  STUDIO_DESIGNS,
} from "../data/studioData";
import DesignGalleryPicker from "../components/DesignGalleryPicker";
import {
  isBackendConfigured,
  uploadPhotoToCloudinary,
  saveOrderToSupabase,
} from "../lib/studioCloud";

export default function OrderBuilderPage({
  customer,
  category,
  initialDesign = null,
  onBack,
  onSubmitOrder,
}) {
  const isMug = category.id === "mug";
  const fileInputRef = useRef(null);

  const categoryDesigns = STUDIO_DESIGNS[category.id] || [];
  const [selectedDesign, setSelectedDesign] = useState(initialDesign);

  const [photos, setPhotos] = useState([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [wallMode, setWallMode] = useState(true);

  const [selectedFrame, setSelectedFrame] = useState(FRAME_STYLES[0]);
  const [selectedSize, setSelectedSize] = useState(PRINT_SIZES[3]); // 8x12 default
  const [selectedMug, setSelectedMug] = useState(MUG_OPTIONS[0]);
  const [orientation, setOrientation] = useState(
    category.defaultOrientation || "portrait"
  );
  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState("");
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState("");

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newPhotos = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
    }));

    setPhotos((prev) => {
      const updated = [...prev, ...newPhotos];
      if (prev.length === 0) setActivePhotoIndex(0);
      return updated;
    });
    setError("");
    e.target.value = "";
  };

  const removePhoto = (indexToRemove) => {
    setPhotos((prev) => {
      const removed = prev[indexToRemove];
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      const updated = prev.filter((_, idx) => idx !== indexToRemove);
      if (activePhotoIndex >= updated.length) {
        setActivePhotoIndex(Math.max(0, updated.length - 1));
      }
      return updated;
    });
  };

  const addChipToInstructions = (chip) => {
    setInstructions((prev) => {
      if (prev.toLowerCase().includes(chip.toLowerCase())) return prev;
      return prev.trim() ? `${prev.trim()}, ${chip}` : chip;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (photos.length === 0) {
      setError("Please upload at least one photo to send your order.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    const tokenNumber = `SS-${Math.floor(1000 + Math.random() * 9000)}`;
    const finalOrientation = isMug ? "landscape" : orientation;

    try {
      let uploadedPhotos = [];

      if (isBackendConfigured) {
        uploadedPhotos = [];
        for (let i = 0; i < photos.length; i++) {
          const item = photos[i];
          setUploadStatusText(
            `Uploading HD photo ${i + 1} of ${photos.length}...`
          );
          const cloudResult = await uploadPhotoToCloudinary(
            item.file,
            tokenNumber,
            (pct) => {
              setUploadStatusText(
                `Uploading HD photo ${i + 1}/${photos.length} (${pct}%)`
              );
            }
          );
          uploadedPhotos.push({
            ...cloudResult,
            type: "customer_photo",
          });
        }

        // Selected frame design ki photo bhi saath attach karo
        if (selectedDesign?.image) {
          try {
            setUploadStatusText("Attaching selected frame design...");
            const designRes = await fetch(selectedDesign.image);
            if (designRes.ok) {
              const designBlob = await designRes.blob();
              const ext = (designBlob.type.split("/")[1] || "jpg").split(
                ";"
              )[0];
              const designFile = new File(
                [designBlob],
                `design-${selectedDesign.id || "template"}.${ext}`,
                { type: designBlob.type || "image/jpeg" }
              );
              const designCloud = await uploadPhotoToCloudinary(
                designFile,
                tokenNumber
              );
              uploadedPhotos.push({
                ...designCloud,
                type: "selected_design",
                designId: selectedDesign.id || "",
                designTitle: selectedDesign.title || "Selected Design",
              });
            }
          } catch {
            // Agar design image fetch na ho paaye toh bhi order save ho jaye
          }
        }

        setUploadStatusText("Saving order to studio database...");
        await saveOrderToSupabase({
          token_number: tokenNumber,
          customer_name: customer.name,
          visit_type: customer.visitType || "first",
          phone: phone.trim() || null,
          category_id: category.id,
          category_title: category.title,
          design_id: selectedDesign?.id || null,
          design_title: selectedDesign?.title || null,
          frame_name: isMug ? null : selectedFrame.name,
          print_size: isMug ? null : selectedSize.label,
          mug_type: isMug ? selectedMug.label : null,
          orientation: finalOrientation,
          quantity,
          instructions: instructions.trim() || null,
          photo_urls: uploadedPhotos,
          status: "pending",
        });
      }

      onSubmitOrder({
        tokenNumber,
        customer,
        category,
        selectedDesign,
        photos,
        uploadedPhotos,
        savedToCloud: isBackendConfigured,
        frame: isMug ? null : selectedFrame,
        size: isMug ? null : selectedSize,
        mugType: isMug ? selectedMug : null,
        orientation: finalOrientation,
        quantity,
        phone: phone.trim(),
        instructions: instructions.trim(),
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    } catch (err) {
      setError(
        err?.message ||
          "Could not upload order. Please check internet or Cloudinary/Supabase setup."
      );
      setIsSubmitting(false);
      setUploadStatusText("");
    }
  };

  const aspectClass =
    orientation === "landscape"
      ? wallMode
        ? "aspect-[4/3] w-[240px] sm:w-[275px]"
        : "aspect-[4/3] w-full max-w-[330px]"
      : orientation === "square"
      ? wallMode
        ? "aspect-square w-[195px] sm:w-[225px]"
        : "aspect-square w-full max-w-[265px]"
      : wallMode
      ? "aspect-[3/4] w-[170px] sm:w-[195px]"
      : "aspect-[3/4] w-full max-w-[235px]";

  const activePhoto = photos[activePhotoIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#0A0A0D] text-white pb-20"
    >
       {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#0A0A0D]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between pr-20">
          <span className="font-serif text-sm sm:text-base text-white">
            {category.title}
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E5C282]" />
            {customer.name}
          </span>
        </div>
      </header>
      <form
        onSubmit={handleSubmit}
        className="max-w-5xl mx-auto px-5 sm:px-8 pt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
      >
        {/* LEFT COLUMN: Upload & Realistic Studio Wall Preview */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-[#141419] rounded-3xl border border-white/[0.09] p-5 sm:p-7 flex flex-col items-center justify-center min-h-[390px] relative overflow-hidden">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />

            {photos.length === 0 ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full min-h-[320px] rounded-2xl border-2 border-dashed border-white/[0.14] hover:border-[#E5C282]/70 bg-[#0E0E12] hover:bg-[#131217] transition-all flex flex-col items-center justify-center p-8 text-center cursor-pointer"
              >
                <div className="w-14 h-14 rounded-full bg-[#E5C282]/12 border border-[#E5C282]/30 flex items-center justify-center mb-4">
                  <Upload className="w-5 h-5 text-[#E5C282]" />
                </div>
                <p className="font-serif text-xl text-white mb-1.5">
                  Upload Your Photo{category.id === "collage" ? "s" : ""}
                </p>
                <p className="text-xs text-white/50 max-w-xs leading-relaxed mb-6">
                  Original full-HD quality is preserved for crystal-clear studio
                  printing. Select one or multiple photos.
                </p>
                <span className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F5E6C8] to-[#D4A657] text-[#111111] text-xs font-semibold tracking-wide">
                  Choose from Gallery
                </span>
              </motion.button>
            ) : (
              <div className="w-full flex flex-col items-center">
                <div className="w-full flex items-center justify-between gap-2 mb-4">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">
                    {isMug ? selectedMug.label : selectedFrame.name}
                    {!isMug && (
                      <span className="text-[#E5C282]">
                        {" "}
                        · {selectedSize.label}
                      </span>
                    )}
                  </span>

                  {!isMug && (
                    <button
                      type="button"
                      onClick={() => setWallMode((w) => !w)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.12] text-[10px] uppercase tracking-wider text-white/80 hover:border-[#E5C282]/50 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3 h-3 text-[#E5C282]" />
                      <span>{wallMode ? "Wall View" : "Close-Up"}</span>
                    </button>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activePhoto?.id}-${selectedFrame.id}-${orientation}-${wallMode}`}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28 }}
                    className={`relative w-full flex flex-col items-center justify-center rounded-2xl overflow-hidden px-6 ${
                      wallMode && !isMug
                        ? "py-10 bg-gradient-to-b from-[#2A2622] via-[#1E1C1A] to-[#131211] border border-white/[0.08]"
                        : "py-6 bg-[#0E0E12] border border-white/[0.06]"
                    }`}
                  >
                    {wallMode && !isMug && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-56 rounded-full blur-3xl opacity-45"
                          style={{
                            background:
                              "radial-gradient(circle, rgba(246,216,158,0.65) 0%, transparent 72%)",
                          }}
                        />
                        <div className="pointer-events-none absolute bottom-4 inset-x-10 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                      </>
                    )}

                    {isMug ? (
                      <div className="flex items-center py-4">
                        <div className="w-48 h-44 rounded-b-3xl rounded-t-md bg-white border border-white/20 shadow-[0_22px_45px_rgba(0,0,0,0.65)] p-3 flex items-center justify-center relative overflow-hidden">
                          <img
                            src={activePhoto.previewUrl}
                            alt="Mug preview"
                            className="w-full h-full object-cover rounded-sm"
                          />
                          <div className="absolute bottom-1.5 right-2 bg-black/75 backdrop-blur-xs px-2 py-0.5 rounded-full text-[9px] uppercase tracking-widest text-[#E5C282] flex items-center gap-1">
                            <Coffee className="w-2.5 h-2.5" /> Mug Print
                          </div>
                        </div>
                        <div className="w-8 h-24 border-[6px] border-l-0 border-white/90 rounded-r-full -ml-1 shadow-lg" />
                      </div>
                    ) : (
                      <div
                        className={`relative z-10 ${aspectClass} ${selectedFrame.borderClass} shadow-[0_28px_55px_rgba(0,0,0,0.75)] transition-all duration-300 overflow-hidden flex items-center justify-center`}
                      >
                        <img
                          src={activePhoto.previewUrl}
                          alt="Frame preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {!isMug && (
                  <div className="mt-5 inline-flex items-center p-1 rounded-full bg-[#0E0E12] border border-white/[0.1]">
                    {["portrait", "landscape", "square"].map((ori) => (
                      <button
                        key={ori}
                        type="button"
                        onClick={() => setOrientation(ori)}
                        className={`px-3.5 py-1 rounded-full text-[11px] capitalize font-medium transition-colors cursor-pointer ${
                          orientation === ori
                            ? "bg-[#E5C282] text-[#111111]"
                            : "text-white/55 hover:text-white"
                        }`}
                      >
                        {ori}
                      </button>
                    ))}
                  </div>
                )}

                <div className="w-full mt-6 pt-5 border-t border-white/[0.08]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] text-white/55 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#E5C282]" />
                      {photos.length} photo{photos.length > 1 ? "s" : ""} added
                    </span>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] font-medium text-[#E5C282] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add More
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {photos.map((photo, idx) => (
                      <div key={photo.id} className="relative shrink-0 group">
                        <button
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                            idx === activePhotoIndex
                              ? "border-[#E5C282] scale-105"
                              : "border-transparent opacity-60 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={photo.previewUrl}
                            alt={photo.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => removePhoto(idx)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black border border-white/25 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-40"
                          title="Remove photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-300 bg-red-500/10 border border-red-400/30 rounded-2xl px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {/* RIGHT COLUMN: Studio Design Picker + Customization + Instructions */}
        <div className="lg:col-span-6 space-y-7">
          <DesignGalleryPicker
            designs={categoryDesigns}
            selectedDesign={selectedDesign}
            onSelectDesign={setSelectedDesign}
          />

          {isMug ? (
            <section>
              <label className="block text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium mb-3">
                1. Choose Mug Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MUG_OPTIONS.map((mug) => {
                  const active = selectedMug.id === mug.id;
                  return (
                    <button
                      key={mug.id}
                      type="button"
                      onClick={() => setSelectedMug(mug)}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? "border-[#E5C282] bg-[#E5C282]/[0.14] text-white shadow-[0_0_24px_rgba(229,194,130,0.14)]"
                          : "border-white/[0.1] bg-[#141419] hover:border-white/25"
                      }`}
                    >
                      <p className="text-sm font-medium">{mug.label}</p>
                      <p className="text-[11px] mt-0.5 text-white/50">
                        {mug.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <>
              <section>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium mb-3">
                  1. Select Frame Style
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {FRAME_STYLES.map((frame) => {
                    const active = selectedFrame.id === frame.id;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => setSelectedFrame(frame)}
                        className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#E5C282] bg-[#E5C282]/[0.14] text-white shadow-[0_0_20px_rgba(229,194,130,0.12)]"
                            : "border-white/[0.1] bg-[#141419] hover:border-white/25"
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full shrink-0 border border-white/25 flex items-center justify-center"
                          style={{
                            backgroundColor:
                              frame.swatch === "transparent"
                                ? "#26262E"
                                : frame.swatch,
                          }}
                        >
                          {active && (
                            <Check
                              className={`w-3 h-3 ${
                                frame.id === "gallery-white"
                                  ? "text-[#111111]"
                                  : "text-white"
                              }`}
                            />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">
                            {frame.name}
                          </p>
                          <p className="text-[10px] text-white/45">
                            {frame.tag}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium mb-3">
                  2. Select Size
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PRINT_SIZES.map((size) => {
                    const active = selectedSize.id === size.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                          active
                            ? "border-[#E5C282] bg-[#E5C282]/[0.14] text-white shadow-[0_0_20px_rgba(229,194,130,0.12)]"
                            : "border-white/[0.1] bg-[#141419] hover:border-white/25"
                        }`}
                      >
                        <p className="text-xs font-semibold">{size.label}</p>
                        <p className="text-[10px] mt-0.5 text-white/45">
                          {size.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium mb-2">
                Copies / Quantity
              </label>
              <div className="flex items-center justify-between bg-[#141419] border border-white/[0.1] rounded-2xl px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.1] text-base font-medium hover:bg-[#E5C282] hover:text-[#111111] transition-colors cursor-pointer"
                >
                  −
                </button>
                <span className="text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.1] text-base font-medium hover:bg-[#E5C282] hover:text-[#111111] transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium mb-2">
                Phone (Optional)
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="For ready pickup update"
                  className="w-full bg-[#141419] border border-white/[0.1] focus:border-[#E5C282]/75 rounded-2xl pl-9 pr-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-medium">
                {isMug ? "2" : "3"}. Design Instructions / Text to Add
              </label>
              <span className="text-[10px] text-[#E5C282] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> AI Quotes in Phase 5
              </span>
            </div>

            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Write any text/quote to print, editing notes, collage idea, or background preference..."
              className="w-full bg-[#141419] border border-white/[0.1] focus:border-[#E5C282]/75 rounded-2xl p-4 text-sm text-white outline-none transition-colors placeholder:text-white/30 resize-none"
            />

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {INSTRUCTION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => addChipToInstructions(chip)}
                  className="px-3 py-1 rounded-full bg-[#141419] border border-white/[0.1] hover:border-[#E5C282]/60 hover:text-white text-[11px] text-white/60 transition-colors cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </section>

          <motion.button
            whileHover={isSubmitting ? undefined : { scale: 1.01 }}
            whileTap={isSubmitting ? undefined : { scale: 0.98 }}
            disabled={isSubmitting}
            type="submit"
            className="w-full flex items-center justify-between px-6 py-4 rounded-2xl bg-gradient-to-r from-[#F5E6C8] via-[#E5C282] to-[#D4A657] text-[#111111] text-sm font-semibold tracking-wide shadow-[0_14px_38px_rgba(229,194,130,0.24)] hover:brightness-105 transition-all cursor-pointer disabled:opacity-75"
          >
            <span>
              {isSubmitting
                ? uploadStatusText || "Uploading HD Order..."
                : "Send Order to Studio"}
            </span>
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}   