"use client";

import React from "react";
import { ShieldCheck, UserCheck, Store, Activity, Database, CheckCircle2 } from "lucide-react";

interface NavbarProps {
  activeTab: "customer" | "merchant" | "analyst" | "registry";
  setActiveTab: (tab: "customer" | "merchant" | "analyst" | "registry") => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("customer")}>
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm ring-1 ring-slate-800">
              <ShieldCheck className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-xl tracking-tight text-slate-900">RiskPilot</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                  AI Risk Engine
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Defensive Payment Risk Platform</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-1 sm:space-x-2 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setActiveTab("customer")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "customer"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <UserCheck className="w-4 h-4 text-sky-600" />
              <span>Customer Verification</span>
            </button>

            <button
              onClick={() => setActiveTab("merchant")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "merchant"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Store className="w-4 h-4 text-indigo-600" />
              <span>Merchant Portal</span>
            </button>

            <button
              onClick={() => setActiveTab("analyst")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "analyst"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Risk Analyst Hub</span>
            </button>

            <button
              onClick={() => setActiveTab("registry")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "registry"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Database className="w-4 h-4 text-amber-600" />
              <span>Verified Registry</span>
            </button>
          </nav>

          {/* Right Status */}
          <div className="hidden md:flex items-center space-x-3">
            <div className="flex items-center space-x-2 text-xs font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Online • Held-Out Test Evaluated</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
