# RiskPilot — Pitch Script, Demo Guide & Defense Handbook
**Razorpay AI Buildathon | Track 02: AI Risk Manager**

> *"Verify before you pay. Check available identity evidence, evaluate transaction risk, and verify suspicious payment requests before money leaves your account."*

---

## ⚡ 1. 30-Second Elevator Pitch

> *"Every day, millions of Indians receive calls or messages saying: 'Your EMI is overdue, pay now to avoid a bank freeze' or 'Your power bill is unpaid, pay immediately.' Today, banking fraud defenses operate post-facto—after money leaves the account. 
> 
> **RiskPilot** is the missing pre-payment defensive layer for the consumer. Before transferring money, a consumer inputs the request details. RiskPilot verifies claimed merchant identity against demonstration records, evaluates behavioral transaction risk via machine learning, and gives a grounded, 4-part AI explanation with actionable advice. RiskPilot turns passive consumers into active fraud defenders."*

---

## ⏱️ 2. 2-Minute Shortened Pitch

> *"Good morning judges. In India's fast-growing digital payments ecosystem, social engineering scams—impersonating NBFC recovery agents, utility bill collectors, and delivery services—cause thousands of crores in customer losses annually.
> 
> Current defenses protect banks and payment rails after the transaction. But the consumer making the payment has zero tools to answer: **'Can I verify who they claim to represent before I pay?'**
> 
> **RiskPilot** fills this critical gap with a strict defensive principle: **Verify. Detect. Explain. Protect.**
> 
> **How it works:**
> 1. **Identity & Risk Separation**: First, RiskPilot checks if the payee identifier matches official records in our demonstration registry. Second, an ML Gradient Boosting model evaluates behavioral transaction risk—such as amount anomalies, velocity bursts, and urgency language.
> 2. **Grounded AI Explanation**: Rather than an opaque score, our evidence-grounded AI gives a structured 4-part summary detailing what was verified, what could not be verified, detected risk signals, and exact steps to confirm before paying.
> 3. **Cost-Sensitive Optimization**: In financial fraud, missing a scam costs ₹8,500 on average, while a false alert costs only ₹350 in customer friction. Our model threshold is mathematically optimized to achieve 95.48% recall, reducing expected financial loss by ₹37.22 Lakhs on evaluation data.
> 
> RiskPilot never asks for OTPs or PINs. It is strictly defensive, transparent, and ready to empower millions of users to verify before they pay."*

---

## 🎙️ 3. 5-Minute Full Pitch Script

### [0:00 – 0:45] The Problem: The Unprotected Pre-Payment Moment
*"Good morning judges. Picture this common scenario: You receive an urgent SMS at 8:00 PM: 'Dear consumer, your electricity bill of ₹4,290 is overdue. Pay immediately to UPI address `power.disconnect.urgent@demo-psp` to avoid a blackout tonight at 9:30 PM.'
Or a phone call: 'I am calling from Bajaj Finserv recovery desk. Your EMI is overdue. Pay right now to avoid a legal notice.'

What choice does an ordinary consumer have in that moment? None. Today’s fraud systems operate at the bank or aggregator rail level—blocking accounts *after* chargebacks occur or flagging accounts *after* millions are lost. But for the consumer standing with their UPI app open, there is no tool to verify identity before money leaves their account.

We built **RiskPilot** to solve this exact problem."*

### [0:45 – 1:30] Core Solution & Architectural Philosophy
*"RiskPilot is an AI Payment Risk & Pre-Verification Platform designed under four core principles: **Verify. Detect. Explain. Protect.**

First, **Safety**: RiskPilot is strictly defensive. It never asks for, accepts, or stores OTPs, UPI PINs, CVVs, or banking credentials.

Second, **Architectural Separation**: We separate **Identity Verification** from **Behavioral Transaction Risk**. Verifying who someone claims to be is a registry lookup; evaluating whether a payment request is suspicious requires machine learning.

Third, **Grounded Explainability**: Consumers don't understand raw probability floats like `0.874`. RiskPilot uses a grounded AI Risk Analyst to synthesize structured evidence into plain-language advice: what was verified, what was unverified, detected risk signals, and exact steps to take."*

### [1:30 – 3:30] Live Product Demonstration
*(Transition to live demo — follow the Screen-by-Screen guide in Section 4)*

### [3:30 – 4:15] Machine Learning & Cost-Sensitive Economics
*"Let’s look under the hood at our machine learning engine. We trained a Gradient Boosting Classifier on a 25,000-sample probabilistic synthetic dataset modeling Indian payment fraud distributions.

In payment fraud, class imbalance is standard and error costs are highly asymmetric. A False Negative (missing an impersonation scam) costs an average consumer **₹8,500**. A False Positive (a verification alert) costs **₹350** in mild friction.

By sweeping decision thresholds on our 15% validation split ($3,750$ samples), we selected a cost-optimal operating threshold of **0.050**. Evaluated once on our frozen 15% held-out test set ($3,750$ samples), this operating point achieves **95.48% Recall**, catching 549 out of 575 fraud attempts and reducing overall expected economic loss from ₹48.88 Lakhs down to ₹11.65 Lakhs—an estimated **₹37.22 Lakh Loss Reduction**."*

### [4:15 – 5:00] Conclusion & Summary
*"To summarize: RiskPilot brings fraud defense to the consumer's pre-payment moment. It combines demonstration registry verification, cost-optimized ML risk scoring, and evidence-grounded AI explanations into a seamless, multi-role platform for consumers, merchants, and risk analysts.

Thank you! We are excited to take your questions."*

---

## 🖥️ 4. Screen-by-Screen Demo Sequence & Click-by-Click Narration

| Step | Screen / View | Action / Click | What to Say / Highlight |
| :---: | :--- | :--- | :--- |
| **1** | **Customer Verification Tab** | Open Homepage (`http://localhost:3000`) | *"Here is the primary consumer interface. Immediately, you see our core headline: **'Verify Before You Pay'** and our prominent Safety Notice reminding users never to enter credentials."* |
| **2** | **Scenario A Preset** | Click **Scenario A (Bajaj EMI)** button | *"Let's test Scenario A. A customer receives a routine EMI reminder from Bajaj Finserv requesting ₹8,450 to `bajajfinserv-demo@riskpilot`. We click 'Evaluate Payment Request'."* |
| **3** | **Scenario A Outcome** | View Verification Card | *"Notice the result: **VERIFIED IDENTITY + LOW RISK** (Score: 14%). The payment handle matches our demonstration registry, and no velocity or amount anomalies exist."* |
| **4** | **Scenario B Preset** | Click **Scenario B (Fake Recovery Spoof)** button | *"Now, let's test Scenario B: A fraudster calls claiming to be Bajaj Finserv recovery desk, asking for payment to `bajaj.recovery.desk99@demo-psp` with coercive legal threat language. We click Evaluate."* |
| **5** | **Scenario B Outcome & Signals** | View Card & Click **"Inspect Evidence Signals"** | *"Result: **UNABLE TO VERIFY + HIGH RISK** (Score: 88.5%). Opening the Evidence Modal reveals the exact breakdown: brand spoofing pattern detected, personal handle, and coercive urgency keywords."* |
| **6** | **Scenario C Preset (Hero Demo)** | Click **Scenario C (Midnight Surge ★)** button | *"Now for our Hero Demo, Scenario C. A customer gets a bulk catering request for Swiggy at 2:30 AM for ₹28,500 from a new device."* |
| **7** | **Scenario C Outcome** | View Card & Grounded AI Summary | *"Look closely: Identity Status reads **VERIFIED** because `swiggy-demo@riskpilot` is in the registry. But overall status is **VERIFY BEFORE PAYING** (Score: 72%). This proves our core architecture: **Identity and Transaction Risk are separate dimensions**."* |
| **8** | **Merchant Dashboard Tab** | Click **"Merchant Portal"** in top Nav | *"Switching to the Merchant Portal: Merchants like Bajaj Finserv or Swiggy can track aggregate inbound customer verification volume, 7-day risk trends, and amount at risk."* |
| **9** | **Analyst Dashboard Tab** | Click **"Risk Analyst Hub"** in top Nav | *"Next, the Risk Analyst Hub. Here, risk teams review flagged transactions, inspect feature importances, and record ground-truth analyst feedback (Confirmed Fraud / False Positive)."* |
| **10** | **Cost Simulator & Policy** | Scroll to **Cost Simulator & Risk Policy** | *"Analysts can interactively adjust FP/FN costs to see threshold curves re-optimize in real-time, and toggle deterministic policy rules like spoof detection and velocity caps."* |
| **11** | **Registry Browser Tab** | Click **"Registry Browser"** in top Nav | *"Finally, the **RiskPilot Demonstration Registry**. Explicitly labeled as a controlled demonstration reference, users and analysts can search verified merchant handles, domains, and support numbers."* |

---

## 🔬 5. Technical Explanation of the Machine Learning Architecture

```text
Feature Extraction (14 Features)
 ├── Amount & Amount Deviation Z-Score
 ├── Velocity (1-Hour & 24-Hour counters)
 ├── Context (New Device, First-time Payee, Hour of Day, Weekend)
 ├── Merchant Status (Is Unverified Merchant)
 └── Text & Geo Anomaly Heuristics (Spoof Score, Urgency Score, IP Anomaly)
       │
       ▼
Gradient Boosting Decision Trees (Scikit-Learn)
 ├── 100 Estimators, Max Depth = 4, Learning Rate = 0.10
 └── Computes Continuous Probability P(Fraud | Features)
       │
       ▼
Cost-Sensitive Operating Threshold (Selected @ 0.050)
 └── Maps P(Fraud) → Discrete Decision & Continuous Risk Score (0–100)
```

1. **Feature Engineering**: 14 structured signals combining numeric transaction properties (amount, Z-score, velocity), categorical context (new device, time of day), registry status, and heuristic NLP scores (VPA spoof score, coercive urgency score).
2. **Model Selection**: Gradient Boosting (`sklearn.ensemble.GradientBoostingClassifier`) outperformed Logistic Regression baseline in capturing non-linear interactions between hour of day, device fingerprint, and amount anomalies.
3. **Continuous Scoring**: Model probabilities are normalized to a continuous Risk Score ($0 \text{ to } 100$) and mapped to discrete risk tiers (`LOW`: $<35$, `MEDIUM`: $35-69$, `HIGH`: $\ge 70$).

---

## 💰 6. Explanation of the Cost-Sensitive Threshold Optimization

In standard machine learning applications, a default classification threshold of $0.500$ is assumed. However, in payment risk management, **error costs are heavily asymmetric**:

$$\text{Cost}_{\text{FN}} = \text{₹8,500 (Average financial loss from missed fraud attempt)}$$
$$\text{Cost}_{\text{FP}} = \text{₹350 (Customer friction / verification step-up cost)}$$

$$\text{Expected Loss} = (\text{FP} \times 350) + (\text{FN} \times 8500)$$

```text
Threshold Sweep on Validation Set (3,750 samples):
 ├── Threshold 0.500 → FP = 106,  FN = 441 → Expected Loss = ₹37.86 Lakhs (Low Recall: 23.30%)
 └── Threshold 0.050 → FP = 2698, FN = 26  → Expected Loss = ₹11.65 Lakhs (High Recall: 95.48%)
```

**Why 0.050?**
By setting the decision threshold to $0.050$, the engine acts as an aggressive defensive shield, capturing **95.48% of all fraud attempts** ($\text{FN} = 26$). The business trade-off accepts more false verification alerts ($\text{FP} = 2,698$) because verifying a legitimate transaction costs only ₹350, whereas failing to alert a victim costs ₹8,500.

---

## 📊 7. Explanation of Synthetic Data & Provenance

- **Dataset Name**: `RiskPilot Probabilistic Synthetic Dataset` ($25,000$ transactions).
- **Generation Method**: Built using a probabilistic latent risk utility model incorporating continuous log-normal payment amounts, diurnal Gaussian noise, and unobserved stochastic context noise $\epsilon \sim \mathcal{N}(0, 1.35^2)$.
- **Why Synthetic Data Was Used**: Real-world bank payment logs and fraud records contain sensitive PII, customer account details, and financial telemetry that are strictly confidential and unavailable for public hackathon prototypes.
- **Methodology Validation**: The synthetic dataset allows us to demonstrate end-to-end mathematical rigor, feature pipeline engineering, cost-sensitive optimization, and API/UI integration. Metrics are presented as **methodology validation** rather than claims of production model calibration.

---

## 🛡️ 8. Judge FAQ & Defense Handbook

### Q1: "Why synthetic data?"
> **Strong Answer**: Real payment and fraud datasets contain highly sensitive customer PII and proprietary banking telemetry, making them unavailable for public hackathon prototypes. We therefore generated a probabilistic synthetic dataset ($25,000$ records) modeling Indian fraud dynamics. We explicitly treat the resulting metrics as **methodology validation** for our pipeline, threshold search, and API architecture rather than a claim of production model calibration.

### Q2: "Why is precision only 16.91%?"
> **Strong Answer**: The selected operating threshold ($0.050$) intentionally prioritizes recall because our cost model reflects the severe asymmetry of fraud: a missed scam (False Negative) costs a consumer ₹8,500, whereas a false verification alert (False Positive) costs only ₹350 in minor friction. Under this cost ratio, sweeping thresholds on our validation set selected $0.050$, yielding **95.48% Recall** and saving ₹37.22 Lakhs in expected losses. This is a cost-sensitive prototype operating point, not a claim that the model is production-calibrated.

### Q3: "Why would a verified merchant still be high risk?"
> **Strong Answer**: Identity and transaction risk are separate dimensions. Demonstrating that a payment handle like `swiggy-demo@riskpilot` belongs to a verified merchant confirms identity, but it does *not* guarantee that a specific transaction is safe. As demonstrated in Scenario C, if a payment request occurs at 2:30 AM from an unobserved device with a 10x amount spike, behavioral transaction risk is high (e.g., account takeover or employee credential compromise). RiskPilot correctly flags this as `VERIFIED IDENTITY + HIGH TRANSACTION RISK`.

### Q4: "Does RiskPilot access RBI/NPCI/bank data?"
> **Strong Answer**: No. RiskPilot operates strictly as a defensive prototype using a controlled demonstration registry (`RiskPilot Demonstration Registry`). It deliberately does not claim access to live NPCI central mapper databases, bank host systems, or private credit bureau data. In a production deployment, this registry layer would interface with merchant-provided verification APIs or authorized aggregator directories.

### Q5: "Is the AI deciding whether something is fraud?"
> **Strong Answer**: No. The deterministic rule engine and ML model calculate the numerical risk score, probability, and feature evidence. The AI Risk Analyst layer functions strictly as a grounded natural language generator. It ingests the structured evidence signals and formats them into a transparent, 4-part summary (*What was verified, What was unverified, Detected signals, Actionable advice*) without hallucinating external facts.

---

### Additional Technical Questions

### Q6: "How do you prevent AI hallucinations in the explanations?"
> **Strong Answer**: The AI Risk Analyst service uses a structured, evidence-grounded template engine (`AIRiskAnalyst` class) that strictly binds to active verification flags. It only mentions signals (like VPA spoofing or urgency language) if the corresponding boolean flags in the `VerificationEvidence` schema are set to `True`. If no risk flags are present, it falls back to neutral verification statements.

### Q7: "How would RiskPilot integrate into a live payment gateway like Razorpay?"
> **Strong Answer**: RiskPilot can be deployed as a pre-checkout SDK widget or API plugin. When a user clicks 'Pay via UPI' or receives a payment link, the application calls RiskPilot's `/api/v1/verify/payment-request` endpoint. If high risk or unverified identity is detected, the SDK presents an inline verification modal advising the user before opening their UPI PSP app.

### Q8: "What happens if fraudsters change their spoofing patterns?"
> **Strong Answer**: RiskPilot includes an **Analyst Feedback Loop** endpoint (`/api/v1/analyst/feedback`) where human fraud analysts log ground-truth dispositions (*Confirmed Fraud*, *False Positive*). In production, these analyst labels continuously update the training dataset to retrain the Gradient Boosting model, while dynamic Risk Policy Rules can be toggled instantly in the Analyst Hub without re-deploying code.

---

## 📋 Quick Deliverables Sitemap

- 📄 [README.md](file:///d:/Razorpay/README.md): Project Architecture & Quickstart
- 📄 [docs/MODEL_CARD.md](file:///d:/Razorpay/docs/MODEL_CARD.md): ML Model Architecture & Split Protocol
- 📄 [docs/PHASE_3_AUDIT_REPORT.md](file:///d:/Razorpay/docs/PHASE_3_AUDIT_REPORT.md): Mathematical Audit & Confusion Matrix Proofs
- 📄 [docs/FINAL_DEMO_CHECKLIST.md](file:///d:/Razorpay/docs/FINAL_DEMO_CHECKLIST.md): Final Pre-Demo Verification Steps
