# RiskPilot — AI Payment Risk & Verification Platform
**Razorpay AI Buildathon | Track 02: AI Risk Manager**

> **"Verify before you pay. Check available identity evidence, evaluate transaction risk, and verify suspicious payment requests before money leaves your account."**

---

## 1. Executive Summary

In India's fast-growing digital payments ecosystem, millions of consumers receive daily calls, SMS messages, and WhatsApp requests claiming to be from banks, NBFCs, utility providers, or delivery platforms:
> *"Hello, I am calling from Bajaj Finserv recovery desk. Your loan EMI is overdue. Pay immediately to this UPI VPA to avoid a bank freeze."*

Existing fraud defenses operate almost exclusively from the **merchant or banking rail perspective** (post-facto chargebacks, settlement freezes, network fraud blocks). The **ordinary consumer** has had no defensive tool to answer:
> **"Someone is asking me to make a payment. Can I verify who they claim to represent before I pay?"**

**RiskPilot** provides that missing defensive layer for the consumer before payment initiation.

---

## 2. Core Philosophy: "Verify. Detect. Explain. Protect."

```text
Traditional Fraud Detectors
→ Returns an opaque risk score with no explanation

RiskPilot
→ Verifies claimed merchant identity against demonstration records
→ Evaluates behavioral transaction risk using defensive ML models
→ Explains the exact evidence signals behind the risk score
→ Quantifies cost-sensitive economic trade-offs
→ Recommends defensive, actionable steps before funds leave the account
```

> **Safety Notice:** RiskPilot is strictly defensive. It never asks for, accepts, or stores OTP, UPI PIN, CVV, passwords, full card numbers, or banking credentials.

---

## 3. Architecture

```text
                           Customer / User
                                  │
                                  ▼
                   Next.js Web Application (React 19 + Tailwind)
                                  │
                                  │ REST API
                                  ▼
                     FastAPI Backend Service
                                  │
      ┌───────────────────────────┴───────────────────────────┐
      ▼                                                       ▼
Verification Engine                                    ML Risk Engine
 (Registry Matching & Spoof Heuristics)         (Gradient Boosting Classifier)
      │                                                       │
      │ ┌─────────────────────────────────────────────────────┘
      ▼ ▼
Evidence Aggregation Layer
      │
      ▼
Grounded AI Risk Analyst
 (Structured Evidence Explanation & Recommendation)
      │
      ▼
Relational Data Store (SQLite / PostgreSQL)
 ├── Demonstration Registry
 ├── Transaction Audit Log
 └── Analyst Ground-Truth Feedback Loop
```

---

## 4. User Roles & Demonstration Workflows

### 🧑‍💼 Role 1: Customer (Primary User)
1. Receive a payment request or caller claim.
2. Enter claimed organization, payment VPA, phone, amount, and message received.
3. **1-Click Pitch Demonstration Presets (Scenarios A through E)** for immediate testing.
4. Review visual outcome: **VERIFIED**, **VERIFY BEFORE PAYING**, **HIGH RISK**, or **UNABLE TO VERIFY**.
5. Inspect exact signals in the **Evidence Signal Modal**.
6. Follow the **Grounded AI Recommendation** before sending funds.

### 🏢 Role 2: Merchant Portal
- Track inbound customer verification requests and aggregate risk volume.
- Monitor 7-day risk distribution and estimated amount at risk (₹).
- Inspect flagged payment requests requiring customer callback or verification.

### 🔬 Role 3: Risk Analyst Hub
- **Investigations Dossier**: Triage transactions, review feature signals, and record ground-truth analyst dispositions (*Confirmed Fraud*, *Confirmed Risk*, *False Positive*, *Needs Investigation*).
- **Model Performance & Provenance**: Inspect the validation-selected operating point ($0.050$), held-out confusion matrix, and feature importances.
- **Cost-Sensitive Economic Simulation**: Interactively evaluate false-positive vs false-negative financial trade-offs.
- **Risk Policy Engine**: Real-time toggles for deterministic rules (spoof filters, coercion language flags, burst velocity limits).

---

## 5. Machine Learning Methodology & Evaluation

### Dataset Provenance & Split
- **Dataset**: `RiskPilot Probabilistic Synthetic Dataset` ($25,000$ transactions).
- **Methodology**: Probabilistic latent risk utility model with natural class overlap and unobserved context noise $\epsilon \sim \mathcal{N}(0, 1.35^2)$.
- **Strict Split Protocol**:
  - **Train Set (70%)**: $17,500$ samples — used for model training only.
  - **Validation Set (15%)**: $3,750$ samples — used for threshold optimization.
  - **Held-Out Test Set (15%)**: $3,750$ samples — isolated and evaluated strictly once post-freeze.

### Benchmark Comparison (Held-Out Test Set, $N = 3,750$)

| Model Architecture | Operating Threshold | Precision | Recall | F1 Score | Accuracy | ROC-AUC | PR-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression (Baseline)** | 0.500 | 35.38% | 66.09% | 46.09% | 76.88% | 77.64% | 46.14% |
| **Gradient Boosting (Default Ref)** | 0.500 | 55.83% | 23.30% | 32.88% | 85.41% | 77.41% | 45.14% |
| **Gradient Boosting (Cost-Optimized)** | **0.050** | **16.91%** | **95.48%** | **28.73%** | **27.36%** | **77.41%** | **45.14%** |

### Selected Operating Point Table (Threshold = 0.050)

```text
FINAL HELD-OUT TEST OPERATING POINT

Dataset:
RiskPilot Probabilistic Synthetic Dataset

Evaluation Set:
Held-Out Test

Sample Count:
3,750

Threshold:
0.050 (Selected exclusively on Validation Set)

Precision:
16.91%

Recall:
95.48%

F1:
28.73%

Accuracy:
27.36%

Specificity:
15.02%

False Positive Rate:
84.98%

False Negative Rate:
4.52%

True Negatives:
477

False Positives:
2,698

False Negatives:
26

True Positives:
549
```

> **Transparency Note on High Recall:** The operating threshold ($0.050$) intentionally prioritizes recall ($95.48\%$) because the financial and social cost of a missed scam ($\text{Cost}_{\text{FN}} = \text{₹8,500}$) is substantially higher than the friction cost of a false alert ($\text{Cost}_{\text{FP}} = \text{₹350}$).

---

## 6. Cost-Sensitive Economic Analysis

All financial figures reflect modeled assumptions on the synthetic evaluation dataset:

$$\text{Expected Loss} = (\text{FP} \times 350) + (\text{FN} \times 8500)$$

```text
1. Unmitigated Baseline (Zero-Intervention)
   All 575 test fraud attempts succeed:
   Estimated Loss: ₹48.88 Lakhs

2. Default 0.50 Threshold Strategy
   FP = 106, FN = 441:
   Estimated Loss: ₹37.86 Lakhs

3. Selected 0.050 Cost-Optimized Strategy
   FP = 2,698, FN = 26:
   Estimated Loss: ₹11.65 Lakhs

Estimated Loss Reduction vs Unmitigated: ₹37.22 Lakhs
Estimated Loss Reduction vs Default 0.50: ₹26.20 Lakhs
```

---

## 7. Demonstration Pitch Scenarios

| Scenario | Claimed Org | Recipient Identifier | Expected Risk | Final Outcome | Key Insight |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A: Registered Demo EMI** | Bajaj Finserv | `bajajfinserv-demo@riskpilot` | LOW (14%) | **VERIFIED IDENTITY + LOW RISK** | Matches registered demonstration records. |
| **B: Fake Recovery Spoof** | Bajaj Finserv | `bajaj.recovery.desk99@demo-psp` | HIGH (88%) | **UNABLE TO VERIFY + HIGH RISK** | Personal handle using brand spoofing keywords. |
| **C: Midnight Surge ★** | Swiggy | `swiggy-demo@riskpilot` | HIGH (72%) | **VERIFIED IDENTITY + HIGH RISK** | **Hero Demo**: Identity is verified, but transaction risk is high due to midnight 10x burst. |
| **D: Routine Order** | Zomato | `zomato-demo@riskpilot` | LOW (8%) | **VERIFIED IDENTITY + LOW RISK** | Normal everyday order behavior. |
| **E: Power Bill Threat** | Tata Power | `power.disconnect.urgent@demo-psp` | HIGH (91%) | **UNABLE TO VERIFY + HIGH RISK** | Coercive blackout phishing threat to personal VPA. |

---

## 8. AI Risk Analyst & Explainability

The AI explanation layer operates strictly on structured deterministic evidence:
1. **What was verified**: Structural VPA validity, demonstration registry matching.
2. **What could not be verified**: Recipient absence from demonstration records, unverified caller identity.
3. **Detected risk signals**: Brand keyword spoofing, coercive language, amount deviations, velocity spikes.
4. **Actionable guidance**: Clear instructions on independent confirmation via official published support channels.

---

## 9. RiskPilot Demonstration Registry

- Labeled throughout as the **RiskPilot Demonstration Registry**.
- Contains controlled synthetic demonstration records (`bajajfinserv-demo@riskpilot`, `swiggy-demo@riskpilot`, `tatapower-demo@riskpilot`).
- **Clear Disclaimer**: Does not claim universal access to live commercial banking networks or NPCI records.

---

## 10. Local Setup & Execution

### Prerequisites
- Python $\ge$ 3.10
- Node.js $\ge$ 18.0.0

### 1. Start FastAPI Backend
```powershell
# In repository root
py -3.12 -m venv .venv
.\.venv\Scripts\pip install -r backend/requirements.txt

# Run dataset generation & audited training
.\.venv\Scripts\python ml/training/generate_dataset.py
.\.venv\Scripts\python ml/training/train_model.py

# Start API server
$env:PYTHONPATH="d:/Razorpay/backend;d:/Razorpay"
.\.venv\Scripts\uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```
*API Swagger Documentation*: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Start Next.js Frontend
```powershell
cd frontend
npm install
npm run dev
```
*Web Application*: [http://localhost:3000](http://localhost:3000)

### 3. Run Automated Pytest Suite
```powershell
$env:PYTHONPATH="d:/Razorpay/backend;d:/Razorpay"
.\.venv\Scripts\pytest -q
```
*Result*: `11 passed in ~5.2s`

### 4. Run Production Build
```powershell
cd frontend
npm run build
```
*Result*: `Compiled successfully with 0 errors`

---

## 11. Project Limitations & Ethical Safeguards

1. **Synthetic Data**: Developed and evaluated on synthetic payment data modeling Indian consumer fraud patterns. Real production deployment requires historical transaction telemetry.
2. **Demonstration Registry**: The registry is a controlled demonstration reference and does not encompass all live commercial VPAs in India.
3. **Distribution Shift**: Attacker strategies evolve rapidly. Production systems require drift monitoring and human-in-the-loop analyst feedback.
4. **Identity vs Authorization**: Demonstrating registry presence verifies registered identity, not that a specific phone call was legitimately authorized.

---

## 12. Deliverables & Documentation Index

- 📄 [docs/MODEL_CARD.md](file:///d:/Razorpay/docs/MODEL_CARD.md): Comprehensive ML Model Card.
- 📄 [docs/PHASE_3_AUDIT_REPORT.md](file:///d:/Razorpay/docs/PHASE_3_AUDIT_REPORT.md): Mathematical & Empirical Audit Report.
- 📄 [docs/FINAL_DEMO_CHECKLIST.md](file:///d:/Razorpay/docs/FINAL_DEMO_CHECKLIST.md): Verification Checklist.
- 🐳 [Dockerfile](file:///d:/Razorpay/Dockerfile) & [docker-compose.yml](file:///d:/Razorpay/docker-compose.yml): Production containerization configs.
