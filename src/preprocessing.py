import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin

class BiologicallyImpossibleZerosHandler(BaseEstimator, TransformerMixin):
    """Replaces biologically impossible zero values with NaN for imputation."""
    
    def __init__(self, zero_columns=None):
        if zero_columns is None:
            self.zero_columns = [
                "Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"
            ]
        else:
            self.zero_columns = zero_columns

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        X_copy = X.copy()
        for col in self.zero_columns:
            if col in X_copy.columns:
                X_copy[col] = X_copy[col].replace(0, np.nan)
        return X_copy


class ClinicalFeatureEngineer(BaseEstimator, TransformerMixin):
    """Engineers clinical interaction terms to amplify predictive signals."""
    
    def fit(self, X, y=None):
        return self

    def transform(self, X):
        X_copy = X.copy()
        
        # Clinical interaction: Insulin to Glucose Ratio (epsilon prevents div by 0)
        X_copy["Insulin_Glucose_Ratio"] = X_copy["Insulin"] / (X_copy["Glucose"] + 1e-6)
        
        # Clinical interaction: BMI and Age composite index
        X_copy["BMI_Age_Index"] = X_copy["BMI"] * X_copy["Age"]
        
        # Clinical risk proxy: Glucose to Age ratio
        X_copy["Glucose_Age_Ratio"] = X_copy["Glucose"] / (X_copy["Age"] + 1e-6)
        
        return X_copy