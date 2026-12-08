import os
import json
import joblib
import pandas as pd

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


# Find the project folder
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "models")


# Load trained models
rf_model = joblib.load(os.path.join(MODEL_DIR, "random_forest.pkl"))
iso_model = joblib.load(os.path.join(MODEL_DIR, "isolation_forest.pkl"))
scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.pkl"))

# Load threshold
with open(os.path.join(MODEL_DIR, "best_threshold.json"), "r") as file:
    threshold = json.load(file)["threshold"]

# Load feature names
with open(os.path.join(MODEL_DIR, "feature_names.json"), "r") as file:
    feature_names = json.load(file)


# Create FastAPI application
app = FastAPI(
    title="Fraud Detection API",
    description="API for credit card fraud and anomaly detection",
    version="1.0"
)


# Allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Transaction input
class Transaction(BaseModel):
    Time: float
    Amount: float

    V1: float
    V2: float
    V3: float
    V4: float
    V5: float
    V6: float
    V7: float
    V8: float
    V9: float
    V10: float
    V11: float
    V12: float
    V13: float
    V14: float
    V15: float
    V16: float
    V17: float
    V18: float
    V19: float
    V20: float
    V21: float
    V22: float
    V23: float
    V24: float
    V25: float
    V26: float
    V27: float
    V28: float


@app.get("/")
def home():
    return {
        "message": "Fraud Detection API is running!",
        "status": "active"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "models_loaded": True
    }


@app.post("/predict")
def predict_fraud(transaction: Transaction):

    try:
        # Convert transaction into a DataFrame
        transaction_data = pd.DataFrame(
            [transaction.model_dump()]
        )

        # Keep features in the training order
        transaction_data = transaction_data[feature_names]

        # Scale Time and Amount
        transaction_data[["Time", "Amount"]] = scaler.transform(
            transaction_data[["Time", "Amount"]]
        )

        # Random Forest prediction
        fraud_probability = float(
            rf_model.predict_proba(transaction_data)[0][1]
        )

        fraud_prediction = int(
            fraud_probability >= threshold
        )

        # Isolation Forest prediction
        anomaly_result = int(
            iso_model.predict(transaction_data)[0] == -1
        )

        return {
            "fraud_prediction": fraud_prediction,
            "fraud_status": (
                "Fraudulent" if fraud_prediction == 1 else "Legitimate"
            ),
            "fraud_probability": round(fraud_probability, 4),
            "threshold": round(threshold, 4),
            "anomaly_detected": bool(anomaly_result),
            "anomaly_status": (
                "Unusual Transaction" if anomaly_result
                else "Normal Transaction"
            )
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )