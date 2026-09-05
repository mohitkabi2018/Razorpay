"use client";

import React, { useState } from "react";
import { Navbar } from "../components/Navbar";
import { CustomerVerificationView } from "../components/CustomerVerificationView";
import { MerchantDashboardView } from "../components/MerchantDashboardView";
import { AnalystDashboardView } from "../components/AnalystDashboardView";
import { RegistryBrowserView } from "../components/RegistryBrowserView";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"customer" | "merchant" | "analyst" | "registry">("customer");
  const [analystInitialTxnId, setAnalystInitialTxnId] = useState<string | null>(null);

  const handleNavigateToAnalyst = (txnId: string) => {
    setAnalystInitialTxnId(txnId);
    setActiveTab("analyst");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-sky-500 selection:text-white">
      {/* Navigation */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === "customer" && (
          <CustomerVerificationView onNavigateToAnalyst={handleNavigateToAnalyst} />
        )}

        {activeTab === "merchant" && (
          <MerchantDashboardView />
        )}

        {activeTab === "analyst" && (
          <AnalystDashboardView initialTxnId={analystInitialTxnId} />
        )}

        {activeTab === "registry" && (
          <RegistryBrowserView />
        )}
      </main>

      {/* Professional Fintech Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800">RiskPilot</span>
            <span>•</span>
            <span>Razorpay AI Buildathon Track 02: AI Risk Manager</span>
          </div>
          <div className="text-center sm:text-right space-y-0.5">
            <p className="font-semibold text-slate-700">"Verify. Detect. Explain. Protect."</p>
            <p className="text-[11px] text-slate-400">
              Strictly defensive security • Evidence-grounded AI explanations • Zero synthetic metrics fabrication
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
