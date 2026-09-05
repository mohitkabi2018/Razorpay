# RiskPilot — Final Submission & Demo Checklist
**Razorpay AI Buildathon | Track 02: AI Risk Manager**

---

## 📋 Comprehensive Verification Checklist

### 1. System Infrastructure & Health
- [x] Backend server starts cleanly without warnings: `uvicorn app.main:app`
- [x] Frontend Next.js server starts cleanly: `npm run dev` / `npm run build`
- [x] Swagger OpenAPI documentation loads at `http://127.0.0.1:8000/docs`
- [x] Database initial seeding runs automatically on first launch

---

### 2. Customer Experience & 5 Demonstration Scenarios
- [x] Homepage hero immediately displays: **"Verify Before You Pay"**
- [x] Customer safety warning is prominent: *"Never enter your OTP, UPI PIN, CVV, password, or banking credentials into RiskPilot."*
- [x] **Scenario A (Registered Demo EMI)**: Matches demonstration registry, reports `VERIFIED IDENTITY + LOW RISK`.
- [x] **Scenario B (Fake Agent Spoof)**: Unregistered handle with brand keyword, reports `UNABLE TO VERIFY + HIGH RISK`.
- [x] **Scenario C (Hero Demo - Midnight Anomaly)**: Merchant identity matched in demo registry, but anomalous midnight surge triggers `VERIFIED IDENTITY + HIGH TRANSACTION RISK`.
- [x] **Scenario D (Routine Order)**: Routine lunch payment, reports `VERIFIED IDENTITY + LOW RISK`.
- [x] **Scenario E (Power Bill Threat)**: Coercive blackout threat to personal VPA, reports `UNABLE TO VERIFY + HIGH RISK`.
- [x] Evidence signals panel opens and displays exact signal breakdown.
- [x] Grounded AI Explanation provides structured 4-part summary (*What was verified*, *What could not be verified*, *Risk signals*, *Actionable advice*).

---

### 3. Merchant & Analyst Hubs
- [x] **Merchant Portal**: Displays total transactions, amount at risk, daily 7-day risk trend, and flagged queue.
- [x] **Analyst Investigations**: Filter by risk level/status, view signal dossier, and record analyst ground-truth feedback.
- [x] **Model Provenance Card**: Displays 25k dataset, 70/15/15 split, and validation threshold selection protocol.
- [x] **Model Performance Table**: Shows Baseline (Logistic Regression) vs Final (Gradient Boosting).
- [x] **Operating Point Table (0.050)**: Shows Precision (16.91%), Recall (95.48%), F1 (28.73%), Accuracy (27.36%), Specificity (15.02%), FPR (84.98%), FNR (4.52%).
- [x] **Confusion Matrix**: Displays exact held-out counts (TN=477, FP=2698, FN=26, TP=549, Total=3,750).
- [x] **Cost Model Analysis**: Displays Unmitigated (₹48.88L) vs Default 0.50 (₹37.86L) vs Cost-Optimized (₹11.65L) with transparent labeling.
- [x] **Risk Policy Rules**: Real-time toggle for spoof detection, coercion language flags, and velocity caps.

---

### 4. Registry Browser
- [x] Labeled clearly as **RiskPilot Demonstration Registry**.
- [x] Search filters by merchant name, demo VPA, and category.
- [x] Status badge explicitly reads `DEMO VERIFIED`.
- [x] Clear disclaimer that registry is a controlled demonstration reference.

---

### 5. Technical Rigor & Code Integrity
- [x] All 11 automated pytest tests pass: `pytest -q`
- [x] Next.js production build passes with 0 errors: `npm run build`
- [x] No secrets, passwords, or live banking credentials exist in the repository.
- [x] `.env.example` provided.
- [x] Model Card created: `docs/MODEL_CARD.md`.
- [x] Phase 3 Audit Report created: `docs/PHASE_3_AUDIT_REPORT.md`.
- [x] Comprehensive `README.md` complete with architecture diagram.
