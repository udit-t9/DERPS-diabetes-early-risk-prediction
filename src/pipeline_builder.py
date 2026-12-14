import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier
from sklearn.experimental import enable_iterative_imputer  # noqa
from sklearn.impute import IterativeImputer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import PowerTransformer
from imblearn.pipeline import Pipeline as ImbPipeline
from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier

import tensorflow as tf
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Dense, Dropout, LSTM, GRU, Input
from tensorflow.keras.optimizers import Adam

SEED = 42
tf.random.set_seed(SEED)
np.random.seed(SEED)

class BiologicallyImpossibleZerosHandler(BaseEstimator, TransformerMixin):
    def __init__(self, zero_columns=None):
        if zero_columns is None:
            self.zero_columns = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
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


class AdvancedClinicalFeatureEngineer(BaseEstimator, TransformerMixin):
    def fit(self, X, y=None):
        return self

    def transform(self, X):
        X_copy = X.copy()
        X_copy["HOMA_IR_Proxy"] = (X_copy["Glucose"] * X_copy["Insulin"]) / 405.0
        X_copy["Insulin_Glucose_Ratio"] = X_copy["Insulin"] / (X_copy["Glucose"] + 1e-6)
        X_copy["BMI_Age_Index"] = X_copy["BMI"] * X_copy["Age"]
        X_copy["Glucose_Age_Ratio"] = X_copy["Glucose"] / (X_copy["Age"] + 1e-6)
        X_copy["MAP"] = X_copy["BloodPressure"] + (1 / 3) * X_copy["BloodPressure"]
        X_copy["Pedigree_Age_Interaction"] = X_copy["DiabetesPedigreeFunction"] * X_copy["Age"]
        X_copy["High_Glucose_Risk"] = (X_copy["Glucose"] > 140).astype(int)
        X_copy["High_BMI_Risk"] = (X_copy["BMI"] > 30).astype(int)
        return X_copy


def get_preprocessor():
    """Preprocessing pipeline with iterative MICE imputer and SMOTE."""
    return ImbPipeline([
        ("zeros_handler", BiologicallyImpossibleZerosHandler()),
        ("feature_engineer", AdvancedClinicalFeatureEngineer()),
        ("imputer", IterativeImputer(max_iter=25, random_state=SEED)),
        ("transformer", PowerTransformer(method="yeo-johnson")),
        ("smote", SMOTE(random_state=SEED))
    ])


def get_level1_models():
    """All base models used in Stack Level-1."""
    return {
        "Extra Trees": ExtraTreesClassifier(n_estimators=400, max_depth=8, random_state=SEED, n_jobs=-1),
        "Random Forest": RandomForestClassifier(n_estimators=400, max_depth=8, random_state=SEED, n_jobs=-1),
        "CatBoost": CatBoostClassifier(iterations=300, depth=4, learning_rate=0.03, verbose=0, random_seed=SEED),
        "LightGBM": LGBMClassifier(n_estimators=200, max_depth=4, learning_rate=0.03, random_state=SEED, verbose=-1),
        "XGBoost": XGBClassifier(n_estimators=200, max_depth=3, learning_rate=0.03, subsample=0.8, random_state=SEED),
        "Logistic Regression": LogisticRegression(C=0.8, max_iter=1000, random_state=SEED)
    }


def build_ann_meta_learner(input_dim):
    """Feed-Forward Neural Network (ANN) Level-2 Meta-Learner."""
    model = Sequential([
        Input(shape=(input_dim,)),
        Dense(32, activation="relu"),
        Dropout(0.2),
        Dense(16, activation="relu"),
        Dense(1, activation="sigmoid")
    ])
    model.compile(optimizer=Adam(learning_rate=0.005), loss="binary_crossentropy", metrics=["accuracy"])
    return model


def build_lstm_meta_learner(input_dim):
    """LSTM Level-2 Meta-Learner."""
    model = Sequential([
        Input(shape=(input_dim, 1)),
        LSTM(32, return_sequences=False),
        Dropout(0.2),
        Dense(16, activation="relu"),
        Dense(1, activation="sigmoid")
    ])
    model.compile(optimizer=Adam(learning_rate=0.005), loss="binary_crossentropy", metrics=["accuracy"])
    return model


def build_gru_meta_learner(input_dim):
    """GRU Level-2 Meta-Learner."""
    model = Sequential([
        Input(shape=(input_dim, 1)),
        GRU(32, return_sequences=False),
        Dropout(0.2),
        Dense(16, activation="relu"),
        Dense(1, activation="sigmoid")
    ])
    model.compile(optimizer=Adam(learning_rate=0.005), loss="binary_crossentropy", metrics=["accuracy"])
    return model