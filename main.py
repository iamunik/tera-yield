from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import uvicorn

app = FastAPI(
    title="Nigeria Crop Yield Prediction API with Explainability",
    description="API to predict crop yield and return exact feature contributions.",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    pipeline = joblib.load('best_crop_yield_model.pkl')
    preprocessor = pipeline.named_steps['preprocessor']
    model = pipeline.named_steps['regressor']
except Exception as e:
    raise RuntimeError(f"Failed to load the model. Error: {str(e)}")

class PredictionRequest(BaseModel):
    State: str
    Region: str
    Crop_Type: str
    Soil_Type: str
    Temperature: float
    Rainfall: float
    Weather_Condition: str
    N: float
    P: float
    K: float
    Fertilizer_Usage: float
    Irrigation_Usage: float
    Days_to_Harvest: int
    Pest_Infestation: str

@app.get("/")
def read_root():
    return {"status": "running", "message": "Explainable Crop Yield API is active!"}

@app.post("/predict")
def predict_yield(data: PredictionRequest):
    try:
        input_dict = data.dict()
        input_df = pd.DataFrame([input_dict])

        # 1. Standard prediction
        prediction = pipeline.predict(input_df)[0]

        # 2. Compute Explainability / Feature Contributions
        # Transform input
        X_trans = preprocessor.transform(input_df)
        if hasattr(X_trans, "toarray"):
            X_trans = X_trans.toarray()

        # Retrieve feature names
        cat_encoder = preprocessor.named_transformers_['cat']
        categorical_cols = ['State', 'Region', 'Crop_Type', 'Soil_Type', 'Weather_Condition', 'Pest_Infestation']
        numerical_cols = ['Temperature', 'Rainfall', 'N', 'P', 'K', 'Fertilizer_Usage', 'Irrigation_Usage', 'Days_to_Harvest']
        encoded_cat_cols = cat_encoder.get_feature_names_out(categorical_cols).tolist()
        all_features = numerical_cols + encoded_cat_cols

        # Calculate contribution (value * coefficient)
        coefficients = model.coef_
        contributions = {}

        for feat, val, coef in zip(all_features, X_trans[0], coefficients):
            contrib_val = val * coef
            # Filter out insignificant near-zero impacts for cleaner API outputs
            if abs(contrib_val) > 0.01:
                contributions[feat] = round(float(contrib_val), 4)

        # Sort by absolute impact
        sorted_explanations = dict(sorted(contributions.items(), key=lambda item: abs(item[1]), reverse=True))

        return {
            "crop_yield_prediction": round(float(prediction), 4),
            "model_bias_intercept": round(float(model.intercept_), 4),
            "feature_contributions": sorted_explanations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)