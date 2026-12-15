import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  RefreshCw,
  Download,
  Phone,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  Printer,
  Lock,
  KeyRound,
  Trash2,
  Upload,
  Plus,
  Loader2,
  Star,
} from "lucide-react";
import {
  fetchStudioOrders,
  updateOrderStatus,
  deleteOrder,
  fetchStudioDesigns,
  saveStudioDesign,
  deleteStudioDesign,
  uploadPhotoToCloudinary,
} from "../lib/studioCloud";
import { CATEGORIES } from "../data/studioData";

const STUDIO_PIN = "2003";

export default function StudioOrdersModal({
  open,
  onClose,
  isUnlocked,
  onUnlock,
}) {
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [activeTab, setActiveTab] = useState("orders"); // "orders" | "designs"

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [deletingOrderId, setDeletingOrderId] = useState(null);

  // Designs state
  const [designs, setDesigns] = useState([]);
  const [loadingDesigns, setLoadingDesigns] = useState(false);
  const [deletingDesignId, setDeletingDesignId] = useState(null);

  // New design form state
  const [designCategory, setDesignCategory] = useState(CATEGORIES[0]?.id || "birthday");
  const [designTitle, setDesignTitle] = useState("");
  const [designCode, setDesignCode] = useState("");
  const [designTag, setDesignTag] = useState("");
  const [designPopular, setDesignPopular] = useState(true);
  const [designFile, setDesignFile] = useState(null);
  const [designPreview, setDesignPreview] = useState("");
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const fileInputRef = useRef(null);

  const [error, setError] = useState("");

  const loadOrders = async () => {
    setLoadingOrders(true);
    setError("");
    try {
      const data = await fetchStudioOrders();
      setOrders(data);
    } catch (err) {
      setError(err?.message || "Could not load orders.");
    } finally {
      setLoadingOrders(false);
    }
  };

  const loadDesigns = async () => {
    setLoadingDesigns(true);
    setError("");
    try {
      const data = await fetchStudioDesigns();
      setDesigns(data);
    } catch (err) {
      setError(err?.message || "Could not load designs.");
    } finally {
      setLoadingDesigns(false);
    }
  };

  useEffect(() => {
    if (open && isUnlocked) {
      loadOrders();
      loadDesigns();
    } else if (open && !isUnlocked) {
      setPinInput("");
      setPinError("");
    }
  }, [open, isUnlocked]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === STUDIO_PIN) {
      setPinError("");
      setPinInput("");
      onUnlock();
    } else {
      setPinError("Incorrect Studio PIN");
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    try {
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      setError(err?.message || "Status update failed.");
      loadOrders();
    }
  };

  const handleDeleteOrder = async (order) => {
    const confirmed = window.confirm(
      `Delete order #${order.token_number} (${order.customer_name}) permanently?`
    );
    if (!confirmed) return;

    setDeletingOrderId(order.id);
    setError("");
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
    } catch (err) {
      setError(err?.message || "Could not delete order.");
    } finally {
      setDeletingOrderId(null);
    }
  };

  const handleDesignFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (designPreview) URL.revokeObjectURL(designPreview);
    setDesignFile(file);
    setDesignPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleUploadDesign = async (e) => {
    e.preventDefault();
    if (uploadingDesign) return;

    if (!designTitle.trim()) {
      setError("Please enter a design name.");
      return;
    }
    if (!designFile) {
      setError("Please select a design photo to upload.");
      return;
    }

    setUploadingDesign(true);
    setError("");

    try {
      const prefix = designCategory.slice(0, 2).toUpperCase();
      const autoCode = `${prefix}-${Math.floor(10 + Math.random() * 90)}`;
      const finalCode = designCode.trim().toUpperCase() || autoCode;

      const cloudRes = await uploadPhotoToCloudinary(
        designFile,
        "studio-designs"
      );

      const saved = await saveStudioDesign({
        code: finalCode,
        title: designTitle.trim(),
        category_id: designCategory,
        tag: designTag.trim() || "Studio Design",
        image_url: cloudRes.url,
        popular: designPopular,
      });

      setDesigns((prev) => [saved, ...prev]);

      // Reset form
      setDesignTitle("");
      setDesignCode("");
      setDesignTag("");
      setDesignFile(null);
      if (designPreview) URL.revokeObjectURL(designPreview);
      setDesignPreview("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err?.message || "Could not upload design.");
    } finally {
      setUploadingDesign(false);
    }
  };

  const handleDeleteDesign = async (design) => {
    const confirmed = window.confirm(
      `Remove design "${design.title}" (${design.code}) from website?`
    );
    if (!confirmed) return;

    setDeletingDesignId(design.id);
    setError("");
    try {
      await deleteStudioDesign(design.id);
      setDesigns((prev) => prev.filter((d) => d.id !== design.id));
    } catch (err) {
      setError(err?.message || "Could not delete design.");
    } finally {
      setDeletingDesignId(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] bg-[#121217] border border-white/[0.12] rounded-3xl flex flex-col overflow-hidden shadow-2xl text-white"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5C282] font-medium">
                  Shree Shyam Studio Desk
                </p>
                <h3 className="font-serif text-lg sm:text-xl text-white">
                  {isUnlocked ? "Studio Management" : "Studio Access Locked"}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {isUnlocked && (
                  <button
                    type="button"
                    onClick={() => {
                      loadOrders();
                      loadDesigns();
                    }}
                    className="p-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors cursor-pointer"
                    title="Refresh"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${
                        loadingOrders || loadingDesigns ? "animate-spin" : ""
                      }`}
                    />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2.5 rounded-full bg-white/[0.06] hover:bg-white hover:text-[#111111] text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tabs when unlocked */}
            {isUnlocked && (
              <div className="px-5 sm:px-6 py-2.5 border-b border-white/[0.08] bg-black/20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === "orders"
                      ? "bg-[#E5C282] text-[#0A0A0D] font-semibold"
                      : "bg-white/[0.05] text-white/65 hover:text-white"
                  }`}
                >
                  Live Orders ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("designs")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === "designs"
                      ? "bg-[#E5C282] text-[#0A0A0D] font-semibold"
                      : "bg-white/[0.05] text-white/65 hover:text-white"
                  }`}
                >
                  Manage Designs ({designs.length})
                </button>
              </div>
            )}

            {/* Body */}
            {!isUnlocked ? (
              <form
                onSubmit={handlePinSubmit}
                className="p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-5"
              >
                <div className="w-12 h-12 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-[#E5C282]">
                  <Lock className="w-5 h-5" />
                </div>

                <div className="space-y-1 max-w-xs">
                  <h4 className="font-serif text-xl text-white">
                    Enter Studio PIN
                  </h4>
                  <p className="text-xs text-white/45">
                    Only studio staff can view orders and manage designs.
                  </p>
                </div>

                <div className="w-full max-w-[220px] space-y-2.5">
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={8}
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        if (pinError) setPinError("");
                      }}
                      placeholder="••••"
                      autoFocus
                      className="w-full rounded-xl bg-black/45 border border-white/[0.12] focus:border-white/35 pl-10 pr-4 py-3 text-center text-base tracking-[0.35em] text-white placeholder:text-white/25 outline-none transition-colors"
                    />
                  </div>

                  {pinError && (
                    <p className="text-xs text-red-400">{pinError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-white text-[#0A0A0D] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    Unlock Desk
                  </button>
                </div>
              </form>
            ) : activeTab === "orders" ? (
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {error && (
                  <p className="text-xs text-red-300 bg-red-500/10 border border-red-400/25 rounded-2xl px-4 py-3">
                    {error}
                  </p>
                )}

                {loadingOrders && orders.length === 0 ? (
                  <p className="text-xs text-white/50 text-center py-12">
                    Loading live studio orders...
                  </p>
                ) : orders.length === 0 ? (
                  <p className="text-xs text-white/50 text-center py-12">
                    No orders yet. Place a test order to see it appear here
                    live.
                  </p>
                ) : (
                  orders.map((order) => {
                    const photoList = Array.isArray(order.photo_urls)
                      ? order.photo_urls
                      : [];
                    const customerPhotos = photoList.filter(
                      (p) => p.type !== "selected_design"
                    );
                    const designPhotos = photoList.filter(
                      (p) => p.type === "selected_design"
                    );

                    return (
                      <div
                        key={order.id}
                        className="rounded-2xl bg-[#18181F] border border-white/[0.08] p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-serif text-lg text-[#E5C282]">
                                #{order.token_number}
                              </span>
                              <span className="text-sm font-semibold text-white">
                                {order.customer_name}
                              </span>
                              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.06] text-white/60">
                                {order.visit_type === "returning"
                                  ? "Returning"
                                  : "First Time"}
                              </span>
                            </div>

                            <p className="text-xs text-white/60 mt-1">
                              <strong className="text-white/85">
                                {order.category_title}
                              </strong>
                              {order.design_id
                                ? ` · Design ${order.design_id} (${order.design_title})`
                                : ""}
                              {order.frame_name
                                ? ` · ${order.frame_name} (${order.print_size})`
                                : order.mug_type
                                ? ` · ${order.mug_type}`
                                : ""}{" "}
                              · Qty: {order.quantity}
                            </p>

                            {order.phone && (
                              <p className="text-[11px] text-[#E5C282]/90 mt-1 inline-flex items-center gap-1">
                                <Phone className="w-3 h-3" /> {order.phone}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {[
                              { id: "pending", label: "Pending", icon: Clock },
                              {
                                id: "printing",
                                label: "Printing",
                                icon: Printer,
                              },
                              {
                                id: "ready",
                                label: "Ready",
                                icon: CheckCircle2,
                              },
                            ].map((st) => {
                              const Icon = st.icon;
                              const active =
                                (order.status || "pending") === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(order.id, st.id)
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                                    active
                                      ? "bg-[#E5C282] text-[#111111] border-[#E5C282]"
                                      : "bg-black/30 text-white/55 border-white/10 hover:text-white"
                                  }`}
                                >
                                  <Icon className="w-3 h-3" />
                                  <span>{st.label}</span>
                                </button>
                              );
                            })}

                            <button
                              type="button"
                              disabled={deletingOrderId === order.id}
                              onClick={() => handleDeleteOrder(order)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-red-400/25 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>
                                {deletingOrderId === order.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </span>
                            </button>
                          </div>
                        </div>

                        {order.instructions && (
                          <div className="rounded-xl bg-black/35 border border-white/[0.06] px-3.5 py-2.5 text-xs text-white/75">
                            <span className="text-[10px] uppercase tracking-wider text-white/40 block mb-0.5">
                              Customer Instructions
                            </span>
                            {order.instructions}
                          </div>
                        )}

                        <div>
                          <p className="text-[10px] uppercase tracking-[0.18em] text-white/45 mb-2 flex items-center gap-1.5">
                            <ImageIcon className="w-3 h-3 text-[#E5C282]" />
                            <span>
                              Customer HD Photos ({customerPhotos.length})
                            </span>
                          </p>
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                            {customerPhotos.map((p, idx) => (
                              <div
                                key={p.publicId || idx}
                                className="group relative aspect-square rounded-xl overflow-hidden bg-black/50 border border-white/10"
                              >
                                <img
                                  src={p.url}
                                  alt={p.name || `Customer Photo ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <a
                                  href={p.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  download={
                                    p.name ||
                                    `order-${order.token_number}-photo-${idx + 1}.jpg`
                                  }
                                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-white"
                                >
                                  <Download className="w-4 h-4 text-[#E5C282]" />
                                  <span>HD Photo</span>
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>

                        {designPhotos.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#E5C282]/85 mb-2 flex items-center gap-1.5">
                              <ImageIcon className="w-3 h-3 text-[#E5C282]" />
                              <span>
                                Selected Frame Design ({designPhotos.length})
                              </span>
                            </p>
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                              {designPhotos.map((d, idx) => (
                                <div
                                  key={d.publicId || `design-${idx}`}
                                  className="group relative aspect-square rounded-xl overflow-hidden bg-black/50 border border-[#E5C282]/30"
                                >
                                  <img
                                    src={d.url}
                                    alt={d.designTitle || "Selected Design"}
                                    className="w-full h-full object-cover"
                                  />
                                  <a
                                    href={d.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    download={
                                      d.name ||
                                      `order-${order.token_number}-design-${idx + 1}.jpg`
                                    }
                                    className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-white px-1 text-center"
                                  >
                                    <Download className="w-4 h-4 text-[#E5C282]" />
                                    <span>{d.designTitle || "Design"}</span>
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              /* MANAGE DESIGNS TAB */
              <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
                {error && (
                  <p className="text-xs text-red-300 bg-red-500/10 border border-red-400/25 rounded-2xl px-4 py-3">
                    {error}
                  </p>
                )}

                {/* Upload New Design Form */}
                <form
                  onSubmit={handleUploadDesign}
                  className="rounded-2xl bg-[#18181F] border border-white/[0.1] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#E5C282] font-medium">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload New Studio Design</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-white/55 mb-1">
                        Category
                      </label>
                      <select
                        value={designCategory}
                        onChange={(e) => setDesignCategory(e.target.value)}
                        className="w-full rounded-xl bg-black/45 border border-white/[0.12] px-3 py-2.5 text-xs text-white outline-none focus:border-[#E5C282]"
                      >
                        {CATEGORIES.map((cat) => (
                          <option
                            key={cat.id}
                            value={cat.id}
                            className="bg-[#121217]"
                          >
                            {cat.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] text-white/55 mb-1">
                        Design Name *
                      </label>
                      <input
                        type="text"
                        value={designTitle}
                        onChange={(e) => setDesignTitle(e.target.value)}
                        placeholder="e.g. Royal Gold Birthday Frame"
                        className="w-full rounded-xl bg-black/45 border border-white/[0.12] px-3 py-2.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-[#E5C282]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-white/55 mb-1">
                        Code (Optional)
                      </label>
                      <input
                        type="text"
                        value={designCode}
                        onChange={(e) => setDesignCode(e.target.value)}
                        placeholder="Auto (e.g. BD-01)"
                        className="w-full rounded-xl bg-black/45 border border-white/[0.12] px-3 py-2.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-[#E5C282]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-white/55 mb-1">
                        Short Tag (Optional)
                      </label>
                      <input
                        type="text"
                        value={designTag}
                        onChange={(e) => setDesignTag(e.target.value)}
                        placeholder="e.g. Trending / Best Seller"
                        className="w-full rounded-xl bg-black/45 border border-white/[0.12] px-3 py-2.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-[#E5C282]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleDesignFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.12] text-xs text-white cursor-pointer transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#E5C282]" />
                        <span>
                          {designFile ? "Change Photo" : "Choose Design Photo"}
                        </span>
                      </button>

                      {designPreview && (
                        <img
                          src={designPreview}
                          alt="Preview"
                          className="w-10 h-10 rounded-lg object-cover border border-[#E5C282]/40"
                        />
                      )}
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-white/75 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={designPopular}
                        onChange={(e) => setDesignPopular(e.target.checked)}
                        className="accent-[#E5C282] w-3.5 h-3.5"
                      />
                      <span>Show in Popular</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={uploadingDesign}
                    className="w-full py-2.5 rounded-xl bg-[#E5C282] text-[#0A0A0D] text-xs font-semibold uppercase tracking-[0.16em] hover:brightness-105 transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {uploadingDesign ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Uploading Design...</span>
                      </>
                    ) : (
                      <span>Save &amp; Publish Design</span>
                    )}
                  </button>
                </form>

                {/* Existing Uploaded Designs List */}
                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/50 font-medium">
                    Live Studio Designs ({designs.length})
                  </p>

                  {loadingDesigns && designs.length === 0 ? (
                    <p className="text-xs text-white/45 text-center py-6">
                      Loading designs...
                    </p>
                  ) : designs.length === 0 ? (
                    <p className="text-xs text-white/45 text-center py-6 bg-[#18181F] rounded-2xl border border-white/[0.06]">
                      No designs uploaded yet. Use the form above to add your
                      first design.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {designs.map((d) => {
                        const catObj = CATEGORIES.find(
                          (c) => c.id === d.category_id
                        );
                        return (
                          <div
                            key={d.id}
                            className="flex items-center gap-3 p-3 rounded-2xl bg-[#18181F] border border-white/[0.08]"
                          >
                            <img
                              src={d.image_url}
                              alt={d.title}
                              className="w-14 h-14 rounded-xl object-contain bg-black/60 border border-white/10 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-mono text-[#E5C282]">
                                  {d.code}
                                </span>
                                {d.popular && (
                                  <Star className="w-3 h-3 text-[#E5C282] fill-[#E5C282]" />
                                )}
                              </div>
                              <p className="text-xs font-medium text-white truncate">
                                {d.title}
                              </p>
                              <p className="text-[10px] text-white/45 truncate">
                                {catObj?.title || d.category_id} · {d.tag}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={deletingDesignId === d.id}
                              onClick={() => handleDeleteDesign(d)}
                              className="p-2 rounded-xl bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-400/20 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                              title="Delete design"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}