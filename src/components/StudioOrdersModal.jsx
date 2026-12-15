import { useEffect, useState } from "react";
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
} from "lucide-react";
import {
  fetchStudioOrders,
  updateOrderStatus,
  deleteOrder,
} from "../lib/studioCloud";

const STUDIO_PIN = "2003";

export default function StudioOrdersModal({
  open,
  onClose,
  isUnlocked,
  onUnlock,
}) {
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchStudioOrders();
      setOrders(data);
    } catch (err) {
      setError(err?.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && isUnlocked) {
      loadOrders();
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
      `Delete order #${order.token_number} (${order.customer_name}) permanently from Studio Desk?`
    );
    if (!confirmed) return;

    setDeletingId(order.id);
    setError("");
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
    } catch (err) {
      setError(err?.message || "Could not delete order.");
    } finally {
      setDeletingId(null);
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
            className="w-full max-w-3xl max-h-[86vh] bg-[#121217] border border-white/[0.12] rounded-3xl flex flex-col overflow-hidden shadow-2xl text-white"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5C282] font-medium">
                  Shree Shyam Studio Desk
                </p>
                <h3 className="font-serif text-xl text-white">
                  {isUnlocked
                    ? `Live Customer Orders (${orders.length})`
                    : "Studio Access Locked"}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {isUnlocked && (
                  <button
                    type="button"
                    onClick={loadOrders}
                    className="p-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors cursor-pointer"
                    title="Refresh orders"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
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
                    Only studio staff can view customer orders and HD photos.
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
            ) : (
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {error && (
                  <p className="text-xs text-red-300 bg-red-500/10 border border-red-400/25 rounded-2xl px-4 py-3">
                    {error}
                  </p>
                )}

                {loading && orders.length === 0 ? (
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

                          {/* Status Selector + Delete Button */}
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
                              disabled={deletingId === order.id}
                              onClick={() => handleDeleteOrder(order)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-red-400/25 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer disabled:opacity-40"
                              title="Delete order"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>
                                {deletingId === order.id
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

                        {/* Customer HD Photos Grid */}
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
                                  title="Open / Download Original HD Photo"
                                >
                                  <Download className="w-4 h-4 text-[#E5C282]" />
                                  <span>HD Photo</span>
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Selected Frame Design Grid */}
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
                                    alt={d.designTitle || "Selected Frame Design"}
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
                                    title="Open / Download Selected Frame Design"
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
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}