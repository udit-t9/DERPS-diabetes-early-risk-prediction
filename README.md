# DERPS - Diabetes Early-Risk Prediction System
A full-stack clinical decision support application that predicts early-stage diabetes risk using a **Two-Tier Stacking Ensemble** and **Deep Neural Meta-Learning**.

**Repository:** [github.com/udit-t9/DERPS-diabetes-early-risk-prediction](https://github.com/udit-t9/DERPS-diabetes-early-risk-prediction)

---

## What is DERPS?
Diabetes is a silent chronic epidemic where early screening saves lives. Traditional clinical ML tools rely on standalone models (like a single Random Forest or SVM), which suffer from individual algorithmic bias and dangerously low recall—missing at-risk patients.

**DERPS solves this.** Instead of trusting a single algorithm, the system uses a **Two-Tier Stacking Architecture**. Six diverse Level-1 machine learning models independently analyze a patient's clinical biometrics and generate honest out-of-fold probability scores. A Level-2 Deep Neural Meta-Learner (**GRU / ANN / LSTM**) then learns how to weigh and combine those predictions, achieving **91.6% accuracy**, **0.961 ROC-AUC**, and **88.9% recall** on unseen test data.

---

## Key Features
- **Two-Tier Stacking Ensemble:** Pipelines 6 Level-1 classifiers (Logistic Regression, Random Forest, Extra Trees, XGBoost, LightGBM, CatBoost) into a Level-2 Deep Neural Meta-Learner (GRU best model, +5.9% accuracy over the best standalone classifier).
- **Clinical Threshold Optimization:** Operational cutoff calibrated to **0.46** using ROC curve analysis and Youden's J statistic to maximize sensitivity and minimize false negatives.
- **Leak-Free Preprocessing Pipeline:** Handles biological zeros via MICE-style iterative imputation, engineers 5 clinical interaction features (HOMA-IR proxy, Insulin-to-Glucose ratio, BMI × Age, MAP proxy, High-Risk flags), and applies scaling + SMOTE strictly on training data.
- **Fail-Safe Inference Engine:** Built-in Soft-Voting fallback inside FastAPI guarantees zero-downtime predictions if Level-2 neural weights fail to initialize.
- **Interactive Clinical Dashboard:** Responsive Glassmorphism UI featuring a real-time risk probability gradient, biometric impact indicators, actionable clinical recommendations, and a built-in Clinical Data Dictionary.

---

## 🛠️ The Tech Stack & Architecture
The project is split into a decoupled React frontend and a Python FastAPI inference engine:

### Frontend (The Face)
- **Framework:** React with Vite for a fast, optimized client environment.
- **Styling & UI:** Tailwind CSS with Shadcn-inspired Glassmorphism components and Lucide React icons.
- **API Communication:** Axios for asynchronous clinical inference requests.
- **Hosting:** Deployed via Vercel with integrated Git CI/CD pipelines.

### Backend & ML Engine (The Brain)
- **Core Framework:** Python FastAPI served with Uvicorn for high-performance
