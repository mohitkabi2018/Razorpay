"use client";

import React from "react";
import { X, CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, Shield, ArrowRight } from "lucide-react";
import { PaymentVerificationResponse } from "../lib/types";

interface EvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: PaymentVerificationResponse | null;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({ isOpen, onClose, result }) => {
  if (!isOpen || !result) return null;

  const { evidence, claimed_org, payment_identifier, risk_score, model_contributions } = result;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-sky-600" />
            <h3 className="text-lg font-bold text-slate-900">Verification & Signal Evidence</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Identity & Registry Match Summary */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Registry Identity Audit
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-xs text-slate-500 block">Claimed Organization</span>
                <span className="font-semibold text-slate-900">{claimed_org}</span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-xs text-slate-500 block">Supplied Identifier</span>
                <span className="font-mono text-xs font-semibold text-slate-900">{payment_identifier}</span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-xs text-slate-500 block">Demonstration Registry Match</span>
                <div className="flex items-center space-x-1.5 mt-0.5">
                  {evidence.merchant_in_registry ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-emerald-700">
                        {evidence.registry_merchant_name || "Found"}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertOctagon className="w-4 h-4 text-rose-600" />
                      <span className="font-semibold text-rose-700">Not Found in Registry</span>
                    </>
                  )}
                </div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-xs text-slate-500 block">Identifier Authorization</span>
                <div className="flex items-center space-x-1.5 mt-0.5">
                  {!evidence.vpa_brand_mismatch && evidence.merchant_in_registry ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-emerald-700">Authorized Official VPA</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span className="font-semibold text-amber-700">
                        {evidence.vpa_spoof_pattern ? "Spoof Pattern Detected" : "Unverified / Personal VPA"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {evidence.verified_identifiers && evidence.verified_identifiers.length > 0 && (
              <div className="pt-2">
                <span className="text-xs text-slate-500 block mb-1">Official Authorized VPAs on Record:</span>
                <div className="flex flex-wrap gap-1.5">
                  {evidence.verified_identifiers.map((vpa, idx) => (
                    <span key={idx} className="font-mono text-xs bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                      {vpa}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Detailed Risk Signal Checklist */}
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Deterministic Signal Evaluation
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center space-x-3">
                  {evidence.merchant_in_registry ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <div>
                    <span className="text-sm font-medium text-slate-900">Entity Registry Verification</span>
                    <p className="text-xs text-slate-500">Cross-referenced against RBI/NPCI demo registry records</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${evidence.merchant_in_registry ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                  {evidence.merchant_in_registry ? "MATCHED" : "UNMATCHED"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center space-x-3">
                  {!evidence.vpa_spoof_pattern ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <div>
                    <span className="text-sm font-medium text-slate-900">VPA Brand Spoofing Heuristic</span>
                    <p className="text-xs text-slate-500">Detects brand names placed in personal UPI provider handles</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${!evidence.vpa_spoof_pattern ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                  {evidence.vpa_spoof_pattern ? "SPOOF DETECTED" : "PASS"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center space-x-3">
                  {!evidence.urgency_language_flag ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  )}
                  <div>
                    <span className="text-sm font-medium text-slate-900">Coercive Urgency Analysis</span>
                    <p className="text-xs text-slate-500">Detects high-pressure cues (disconnect, arrest, legal notice)</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${!evidence.urgency_language_flag ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                  {evidence.urgency_language_flag ? "URGENCY DETECTED" : "NORMAL"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center space-x-3">
                  {!evidence.amount_deviation_flag ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  )}
                  <div>
                    <span className="text-sm font-medium text-slate-900">Amount Historical Distribution</span>
                    <p className="text-xs text-slate-500">Compares amount to expected category ticket sizes</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${!evidence.amount_deviation_flag ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                  {evidence.amount_deviation_flag ? "HIGH DEVIATION" : "EXPECTED RANGE"}
                </span>
              </div>
            </div>
          </div>

          {/* Model Feature Contributions */}
          {model_contributions && model_contributions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                ML Model Feature Contributions
              </h4>
              <div className="space-y-2">
                {model_contributions.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg text-xs">
                    <span className="font-medium text-slate-800">{c.label}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-500 font-mono">{String(c.value)}</span>
                      <span className={`font-bold px-1.5 py-0.5 rounded font-mono ${
                        c.impact === "INCREASES_RISK" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {c.score_delta > 0 ? `+${c.score_delta}` : c.score_delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Close Evidence Audit
          </button>
        </div>
      </div>
    </div>
  );
};
