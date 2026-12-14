import joblib
import pandas as pd
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Initialize the API
app = FastAPI(title="Diabetes Two-Tier Stacking API")

# Allow the React frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize defaults to prevent crashes if loading fails
preprocessor = None
level1_models = {}
meta_learner = None
meta_learner_name = "Unknown"

# Load your custom model bundle
print("Loading Two-Tier Pipeline bundle...")
try:
    bundle = joblib.load('diabetes_two_tier_model.pkl')
    preprocessor = bundle.get("preprocessor")
    level1_models = bundle.get("level1_models", {})
    meta_learner = bundle.get("meta_learner")
    meta_learner_name = bundle.get("meta_learner_name", "Unknown")
    print(f"Loaded successfully! Active Meta-Learner: {meta_learner_name}")
except Exception as e:
    print(f"Error loading model: {e}")

# Define the exact inputs the model expects
class PatientData(BaseModel):
    Pregnancies: float
    Glucose: float
    BloodPressure: float
    SkinThickness: float
    Insulin: float
    BMI: float
    DiabetesPedigreeFunction: float
    Age: float

@app.get("/")
def read_root():
    return {"status": "API is live", "model_loaded": meta_learner_name}

@app.post("/predict")
def predict_diabetes(data: PatientData):
    # 1. Convert incoming web JSON data
    input_df = pd.DataFrame([data.model_dump()])
    
    # 2. Preprocess (Handles biological zeros and feature engineering)
    X_prep = preprocessor.transform(input_df)
    
    # 3. Generate Level-1 Out-of-Fold Probabilities
    l1_probas = []
    for name, model in level1_models.items():
        if hasattr(model, "predict_proba"):
            prob = model.predict_proba(X_prep)[:, 1]
        else:
            prob = model.predict(X_prep, verbose=0).flatten()
        l1_probas.append(prob)
    
    # Stack them into the Meta-Feature Matrix
    X_meta = np.column_stack(l1_probas) if len(l1_probas) > 0 else np.zeros((1, 1))
    
    # 4 & 5. Final Inference with Built-in Fail-Safe
    if meta_learner is None:
        # FAIL-SAFE: If the meta-learner failed to load, use Soft-Voting
        final_prob = float(np.mean(X_meta))
    else:
        # If it's a Neural Network
        if "LSTM" in meta_learner_name or "GRU" in meta_learner_name or "ANN" in meta_learner_name:
            X_meta = X_meta.reshape((X_meta.shape[0], X_meta.shape[1], 1))
            final_prob = float(meta_learner.predict(X_meta, verbose=0).flatten()[0])
        # If it's XGBoost / Scikit-Learn
        else:
            final_prob = float(meta_learner.predict_proba(X_meta)[:, 1][0])
            
    # Apply your optimal 0.46 operational threshold
    prediction = int(final_prob >= 0.46) 
    
    # Send the result back to the React frontend
    return {
        "prediction": prediction,
        "probability": final_prob,
        "risk_level": "HIGH RISK (DIABETIC)" if prediction == 1 else "LOW RISK (NON-DIABETIC)"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)