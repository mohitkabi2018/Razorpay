"use client";

import React, { useState, useEffect } from "react";
import {
  Database,
  Search,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Phone,
  Globe,
  CreditCard,
  Building,
  Info,
  Layers,
  Sparkles
} from "lucide-react";
import { VerifiedMerchant } from "../lib/types";
import { searchRegistry } from "../lib/api";

export const RegistryBrowserView: React.FC = () => {
  const [merchants, setMerchants] = useState<VerifiedMerchant[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadRegistry();
  }, [selectedCategory]);

  const loadRegistry = async () => {
    setLoading(true);
    try {
      const data = await searchRegistry(searchTerm || undefined, selectedCategory || undefined);
      setMerchants(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadRegistry();
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          RiskPilot Demonstration Registry
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Controlled synthetic reference database of verified corporate payment identifiers, domains, and phone handles.
        </p>
      </div>

      {/* Controlled Registry Notice Alert */}
      <div className="p-4 bg-sky-50/80 rounded-2xl border border-sky-200 flex items-start space-x-3 text-xs">
        <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-sky-950 block">Controlled Demonstration Reference Notice</span>
          <p className="text-sky-900 leading-relaxed">
            This registry contains controlled demonstration records to showcase RiskPilot's identity matching and fraud detection capabilities.
            RiskPilot does not claim universal access to live commercial banking networks. Absence of an identifier from this registry triggers safety verification warnings prior to payment.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
      >
        <div className="flex items-center space-x-2 flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search demonstration records by name, demo VPA, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent focus:outline-none text-slate-900 font-medium"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold w-full sm:w-auto"
          >
            <option value="">All Demonstration Sectors</option>
            <option value="Lending">Lending & Financial Services</option>
            <option value="Food">Food & Quick Commerce</option>
            <option value="E-Commerce">E-Commerce</option>
            <option value="Utilities">Utilities & Power</option>
            <option value="Banking">Banking & Cards</option>
            <option value="Telecom">Telecom & Broadband</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors shrink-0"
          >
            Search Demo Records
          </button>
        </div>
      </form>

      {/* Registry Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {merchants.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-100 uppercase tracking-wider block w-fit mb-1">
                    {m.category}
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                    {m.legal_name}
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center space-x-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>DEMO VERIFIED</span>
                </span>
              </div>

              {/* Notes */}
              {m.notes && (
                <p className="text-xs text-slate-500 line-clamp-2">{m.notes}</p>
              )}

              {/* Verified VPAs */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-600 flex items-center space-x-1">
                  <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  <span>Demonstration Registered VPAs:</span>
                </span>
                <div className="flex flex-wrap gap-1">
                  {m.verified_payment_ids.map((vpa, idx) => (
                    <span
                      key={idx}
                      className="font-mono text-[11px] font-semibold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200"
                    >
                      {vpa}
                    </span>
                  ))}
                </div>
              </div>

              {/* Domains & Phones */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center space-x-1">
                    <Globe className="w-3 h-3" />
                    <span>Demo Domains</span>
                  </span>
                  {m.verified_domains.map((d, i) => (
                    <span key={i} className="block text-slate-700 font-mono text-[11px]">
                      {d}
                    </span>
                  ))}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center space-x-1">
                    <Phone className="w-3 h-3" />
                    <span>Demo Desk Phone</span>
                  </span>
                  {m.verified_phone_numbers.map((p, i) => (
                    <span key={i} className="block text-slate-700 font-medium text-[11px]">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Source */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span className="truncate max-w-[200px]">{m.verification_source}</span>
              <span className="font-mono">Reference: {m.merchant_id}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
