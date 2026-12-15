import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, RotateCcw, CloudCheck, Lock } from "lucide-react";
import WelcomePage from "./pages/WelcomePage";
import CategoriesPage from "./pages/CategoriesPage";
import OrderBuilderPage from "./pages/OrderBuilderPage";
import AmbientBackground from "./components/AmbientBackground";
import StudioOrdersModal from "./components/StudioOrdersModal";

export default function App() {
  const [customer, setCustomer] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [preselectedDesign, setPreselectedDesign] = useState(null);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [isDeskUnlocked, setIsDeskUnlocked] = useState(false);

  const currentStep = !customer
    ? "welcome"
    : submittedOrder
    ? "success"
    : !selectedCategory
    ? "categories"
    : "builder";

  // Push a browser history entry whenever step changes
  const pushNavState = useCallback((nextState) => {
    if (typeof window === "undefined") return;
    window.history.pushState(nextState, "", window.location.href);
  }, []);

  // Ensure initial history state exists
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.history.state?.step) {
      window.history.replaceState(
        {
          step: "welcome",
          customer: null,
          category: null,
          design: null,
          order: null,
        },
        "",
        window.location.href
      );
    }

    const handlePopState = (event) => {
      const state = event.state;
      if (!state) {
        setSubmittedOrder(null);
        setSelectedCategory(null);
        setPreselectedDesign(null);
        setCustomer(null);
        return;
      }

      setCustomer(state.customer || null);
      setSelectedCategory(state.category || null);
      setPreselectedDesign(state.design || null);
      setSubmittedOrder(state.order || null);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleContinueCustomer = (data) => {
    setCustomer(data);
    setSelectedCategory(null);
    setPreselectedDesign(null);
    setSubmittedOrder(null);
    pushNavState({
      step: "categories",
      customer: data,
      category: null,
      design: null,
      order: null,
    });
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setPreselectedDesign(null);
    setSubmittedOrder(null);
    pushNavState({
      step: "builder",
      customer,
      category,
      design: null,
      order: null,
    });
  };

  const handleSelectDesignDirect = (category, design) => {
    setSelectedCategory(category);
    setPreselectedDesign(design);
    setSubmittedOrder(null);
    pushNavState({
      step: "builder",
      customer,
      category,
      design,
      order: null,
    });
  };

  const handleOrderSubmitted = (orderData) => {
    setSubmittedOrder(orderData);
    pushNavState({
      step: "success",
      customer,
      category: selectedCategory,
      design: preselectedDesign,
      order: orderData,
    });
  };

  const handleNewOrder = () => {
    setSubmittedOrder(null);
    setSelectedCategory(null);
    setPreselectedDesign(null);
    pushNavState({
      step: "categories",
      customer,
      category: null,
      design: null,
      order: null,
    });
  };

  return (
    <div className="relative min-h-screen bg-[#0A0A0D] text-white">
      {/* Minimal Studio Glow ONLY on Homepage */}
      {currentStep === "welcome" && <AmbientBackground />}

      {/* Subtle Studio Desk Trigger at Top-Right */}
      <button
        type="button"
        onClick={() => setOrdersModalOpen(true)}
        className="fixed top-4 right-4 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-[10px] uppercase tracking-[0.16em] text-white/40 hover:text-white/80 transition-colors cursor-pointer"
        title="Studio Staff Orders Desk"
      >
        <Lock className="w-2.5 h-2.5 text-[#E5C282]/80" />
        <span>Desk</span>
      </button>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {currentStep === "welcome" ? (
            <WelcomePage
              key="welcome"
              onContinue={handleContinueCustomer}
            />
          ) : currentStep === "success" ? (
            <motion.div
              key="order-success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex items-center justify-center px-5 py-12 bg-[#0A0A0D]"
            >
              <div className="w-full max-w-md bg-[#141419] rounded-3xl border border-white/[0.12] p-7 sm:p-9 shadow-2xl text-center">
                <div className="w-14 h-14 rounded-full bg-[#E5C282]/15 border border-[#E5C282]/30 text-[#E5C282] flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-7 h-7" />
                </div>

                <p className="text-[11px] uppercase tracking-[0.22em] text-[#E5C282] font-medium mb-1">
                  Order Sent Successfully
                </p>
                <h2 className="font-serif text-3xl text-white mb-2">
                  Thank you, {submittedOrder.customer.name}
                </h2>
                <p className="text-xs text-white/55 mb-4">
                  Please share this token number at Shree Shyam Photo Studio.
                </p>

                {submittedOrder.savedToCloud && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-[11px] mb-5">
                    <CloudCheck className="w-3.5 h-3.5" />
                    <span>HD Photos & Order Saved Live</span>
                  </div>
                )}

                {/* Token Card */}
                <div className="rounded-2xl bg-[#0C0C10] border border-[#E5C282]/30 py-4 px-5 mb-6">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">
                    Your Order Token
                  </p>
                  <p className="font-serif text-3xl tracking-wider text-[#E5C282] mt-1">
                    #{submittedOrder.tokenNumber}
                  </p>
                </div>

                {/* Order Summary */}
                <div className="text-left text-xs space-y-2.5 border-t border-b border-white/[0.08] py-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-white/50">Category</span>
                    <span className="font-medium text-white">
                      {submittedOrder.category.title}
                    </span>
                  </div>
                  {submittedOrder.selectedDesign && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Studio Design</span>
                      <span className="font-medium text-[#E5C282]">
                        {submittedOrder.selectedDesign.id} ·{" "}
                        {submittedOrder.selectedDesign.title}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-white/50">Photos Uploaded</span>
                    <span className="font-medium text-white">
                      {submittedOrder.photos.length} HD file(s)
                    </span>
                  </div>
                  {submittedOrder.frame && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Frame & Size</span>
                      <span className="font-medium text-white">
                        {submittedOrder.frame.name} · {submittedOrder.size.label}
                      </span>
                    </div>
                  )}
                  {submittedOrder.mugType && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Mug Style</span>
                      <span className="font-medium text-white">
                        {submittedOrder.mugType.label}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-white/50">Quantity</span>
                    <span className="font-medium text-white">
                      {submittedOrder.quantity}
                    </span>
                  </div>
                  {submittedOrder.instructions && (
                    <div className="pt-2 border-t border-white/[0.08]">
                      <span className="text-white/50 block mb-1">Notes</span>
                      <p className="text-white/80 leading-relaxed">
                        {submittedOrder.instructions}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleNewOrder}
                  className="w-full py-3.5 rounded-xl bg-white text-[#0A0A0D] text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 hover:bg-white/90 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Place Another Order
                </button>
              </div>
            </motion.div>
          ) : currentStep === "categories" ? (
            <CategoriesPage
              key="categories"
              customer={customer}
              onSelectCategory={handleSelectCategory}
              onSelectDesignDirect={handleSelectDesignDirect}
            />
          ) : (
            <OrderBuilderPage
              key="order-builder"
              customer={customer}
              category={selectedCategory}
              initialDesign={preselectedDesign}
              onSubmitOrder={handleOrderSubmitted}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Studio Admin Orders Modal */}
      <StudioOrdersModal
        open={ordersModalOpen}
        onClose={() => setOrdersModalOpen(false)}
        isUnlocked={isDeskUnlocked}
        onUnlock={() => setIsDeskUnlocked(true)}
      />
    </div>
  );
}