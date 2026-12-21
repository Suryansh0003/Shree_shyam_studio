import { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  RotateCcw,
  CloudCheck,
  Lock,
  MoreVertical,
  Sliders,
} from "lucide-react";
import WelcomePage from "./pages/WelcomePage";
import CategoriesPage from "./pages/CategoriesPage";
import OrderBuilderPage from "./pages/OrderBuilderPage";
import ToolsPage from "./pages/ToolsPage";
import StudioOrdersModal from "./components/StudioOrdersModal";

export default function App() {
  const [customer, setCustomer] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [preselectedDesign, setPreselectedDesign] = useState(null);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [showTools, setShowTools] = useState(
    () => typeof window !== "undefined" && window.location.hash === "#tools"
  );
  const [initialToolTab, setInitialToolTab] = useState("exam");
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [isDeskUnlocked, setIsDeskUnlocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const currentStep = showTools
    ? "tools"
    : !customer
    ? "welcome"
    : submittedOrder
    ? "success"
    : !selectedCategory
    ? "categories"
    : "builder";

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [currentStep, selectedCategory?.id, preselectedDesign?.id]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  const pushNavState = useCallback((nextState) => {
    if (typeof window === "undefined") return;
    window.history.pushState(nextState, "", window.location.href);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isInitialTools = window.location.hash === "#tools";

    if (!window.history.state?.step) {
      window.history.replaceState(
        {
          step: isInitialTools ? "tools" : "welcome",
          customer: null,
          category: null,
          design: null,
          order: null,
          showTools: isInitialTools,
          openedTools: false,
          toolTab: "exam",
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
        setShowTools(false);
        return;
      }

      setCustomer(state.customer || null);
      setSelectedCategory(state.category || null);
      setPreselectedDesign(state.design || null);
      setSubmittedOrder(state.order || null);
      setShowTools(Boolean(state.showTools));
      if (state.toolTab) setInitialToolTab(state.toolTab);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleContinueCustomer = (data) => {
    setCustomer(data);
    setSelectedCategory(null);
    setPreselectedDesign(null);
    setSubmittedOrder(null);
    setShowTools(false);
    pushNavState({
      step: "categories",
      customer: data,
      category: null,
      design: null,
      order: null,
      showTools: false,
      openedTools: false,
    });
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setPreselectedDesign(null);
    setSubmittedOrder(null);
    setShowTools(false);
    pushNavState({
      step: "builder",
      customer,
      category,
      design: null,
      order: null,
      showTools: false,
      openedTools: false,
    });
  };

  const handleSelectDesignDirect = (category, design) => {
    setSelectedCategory(category);
    setPreselectedDesign(design);
    setSubmittedOrder(null);
    setShowTools(false);
    pushNavState({
      step: "builder",
      customer,
      category,
      design,
      order: null,
      showTools: false,
      openedTools: false,
    });
  };

  const handleOrderSubmitted = (orderData) => {
    setSubmittedOrder(orderData);
    setShowTools(false);
    pushNavState({
      step: "success",
      customer,
      category: selectedCategory,
      design: preselectedDesign,
      order: orderData,
      showTools: false,
      openedTools: false,
    });
  };

  const handleNewOrder = () => {
    setSubmittedOrder(null);
    setSelectedCategory(null);
    setPreselectedDesign(null);
    setShowTools(false);
    pushNavState({
      step: "categories",
      customer,
      category: null,
      design: null,
      order: null,
      showTools: false,
      openedTools: false,
    });
  };

  const handleOpenTools = (tabId = "exam") => {
    const safeTab = typeof tabId === "string" ? tabId : "exam";
    setInitialToolTab(safeTab);
    if (showTools) return;
    setShowTools(true);
    pushNavState({
      step: "tools",
      customer,
      category: selectedCategory,
      design: preselectedDesign,
      order: submittedOrder,
      showTools: true,
      openedTools: true,
      toolTab: safeTab,
    });
  };

  const handleCloseTools = () => {
    if (typeof window !== "undefined" && window.history.state?.openedTools) {
      window.history.back();
      return;
    }

    setShowTools(false);
    if (typeof window !== "undefined" && window.location.hash === "#tools") {
      const fallbackStep = !customer
        ? "welcome"
        : submittedOrder
        ? "success"
        : !selectedCategory
        ? "categories"
        : "builder";
      window.history.replaceState(
        {
          step: fallbackStep,
          customer,
          category: selectedCategory,
          design: preselectedDesign,
          order: submittedOrder,
          showTools: false,
          openedTools: false,
        },
        "",
        window.location.pathname + window.location.search
      );
    }
  };

  const isLightPage = currentStep === "tools" || currentStep === "welcome";

  return (
    <div
      className={`relative min-h-screen ${
        isLightPage ? "bg-[#F7F5F0] text-[#191815]" : "bg-[#0A0A0D] text-white"
      }`}
    >
      {/* Subtle 3-Dots Studio Menu at Top-Right */}
      <div ref={menuRef} className="fixed top-3.5 right-3.5 z-40">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="More options"
          aria-expanded={menuOpen}
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md ${
            isLightPage
              ? "bg-white/90 hover:bg-white border-[#E2DDD2] text-[#4C4840] hover:text-[#191815]"
              : "bg-white/[0.05] hover:bg-white/[0.12] border-white/[0.1] text-white/60 hover:text-white"
          }`}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {menuOpen && (
          <div className="mt-2 w-48 rounded-2xl bg-[#16161D] border border-white/[0.14] shadow-2xl p-1.5 text-right text-white">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                if (showTools) {
                  handleCloseTools();
                } else {
                  handleOpenTools("exam");
                }
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-white/85 hover:bg-white/[0.08] hover:text-[#E5C282] transition-colors cursor-pointer"
            >
              <span>{showTools ? "Back to Studio" : "Free Photo Tools"}</span>
              <Sliders className="w-3.5 h-3.5 text-[#E5C282]" />
            </button>

            <div className="my-1 border-t border-white/[0.08]" />

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setOrdersModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-white/85 hover:bg-white/[0.08] hover:text-[#E5C282] transition-colors cursor-pointer"
            >
              <span>Studio Desk</span>
              <Lock className="w-3.5 h-3.5 text-[#E5C282]" />
            </button>
          </div>
        )}
      </div>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {currentStep === "tools" ? (
            <ToolsPage
              key="tools"
              initialTab={initialToolTab}
              onBack={handleCloseTools}
            />
          ) : currentStep === "welcome" ? (
            <WelcomePage
              key="welcome"
              onContinue={handleContinueCustomer}
              onOpenTools={handleOpenTools}
            />
          ) : currentStep === "success" ? (
            <motion.div
              key="order-success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex items-center justify-center px-5 py-12 bg-[#0A0A0D] text-white"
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
                    <span>HD Photos &amp; Order Saved Live</span>
                  </div>
                )}

                <div className="rounded-2xl bg-[#0C0C10] border border-[#E5C282]/30 py-4 px-5 mb-6">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">
                    Your Order Token
                  </p>
                  <p className="font-serif text-3xl tracking-wider text-[#E5C282] mt-1">
                    #{submittedOrder.tokenNumber}
                  </p>
                </div>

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
                      <span className="text-white/50">Frame &amp; Size</span>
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
              onOpenTools={() => handleOpenTools("exam")}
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

      <StudioOrdersModal
        open={ordersModalOpen}
        onClose={() => setOrdersModalOpen(false)}
        isUnlocked={isDeskUnlocked}
        onUnlock={() => setIsDeskUnlocked(true)}
      />
    </div>
  );
}