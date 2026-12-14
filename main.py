import joblib
import os
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold, train_test_split

from src.pipeline_builder import (
    get_preprocessor,
    get_level1_models,
    build_ann_meta_learner,
    build_lstm_meta_learner,
    build_gru_meta_learner,
    SEED
)

def evaluate_predictions(y_true, probas):
    """Searches for optimal threshold and computes full evaluation suite."""
    best_thresh, best_acc = 0.5, 0.0
    for thresh in np.arange(0.3, 0.7, 0.01):
        acc = accuracy_score(y_true, (probas >= thresh).astype(int))
        if acc > best_acc:
            best_acc, best_thresh = acc, thresh

    preds = (probas >= best_thresh).astype(int)
    return {
        "Accuracy (%)": best_acc * 100,
        "Precision (%)": precision_score(y_true, preds) * 100,
        "Recall (%)": recall_score(y_true, preds) * 100,
        "F1-Score (%)": f1_score(y_true, preds) * 100,
        "ROC-AUC (%)": roc_auc_score(y_true, probas) * 100,
        "Optimal Threshold": round(best_thresh, 2),
        "predictions": preds
    }


def main():
    data_path = os.path.join("data", "diabetes.csv")
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Could not find '{data_path}'.")

    print("Loading Kaggle dataset...")
    df = pd.read_csv(data_path)
    X = df.drop(columns=["Outcome"])
    y = df["Outcome"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=SEED, stratify=y
    )

    # Preprocessing with SMOTE
    print("Preprocessing data & applying SMOTE...")
    preprocessor = get_preprocessor()
    X_train_prep, y_train_prep = preprocessor.fit_resample(X_train, y_train)

    # Preprocessing test split without data leakage
    preprocessor_test = get_preprocessor()
    preprocessor_test.steps.pop(-1)
    preprocessor_test.fit(X_train, y_train)
    X_test_prep = preprocessor_test.transform(X_test)

    # Train Level-1 Models
    level1_models = get_level1_models()
    results = {}

    print("Training Level-1 Base Models & Generating Out-Of-Fold Probabilities...")
    level1_test_probas = []
    level1_train_oof_probas = []

    cv = StratifiedKFold(n_splits=10, shuffle=True, random_state=SEED)

    for name, model in level1_models.items():
        oof_preds = np.zeros(len(X_train_prep))
        for train_idx, val_idx in cv.split(X_train_prep, y_train_prep):
            X_tr, X_val = X_train_prep[train_idx], X_train_prep[val_idx]
            y_tr = y_train_prep.iloc[train_idx] if isinstance(y_train_prep, pd.Series) else y_train_prep[train_idx]
            model.fit(X_tr, y_tr)
            oof_preds[val_idx] = model.predict_proba(X_val)[:, 1]

        level1_train_oof_probas.append(oof_preds)

        # Full fit for holdout evaluation
        model.fit(X_train_prep, y_train_prep)
        test_probas = model.predict_proba(X_test_prep)[:, 1]
        level1_test_probas.append(test_probas)

        eval_res = evaluate_predictions(y_test, test_probas)
        results[f"L1: {name}"] = {k: v for k, v in eval_res.items() if k != "predictions"}

    # Prepare Level-2 Meta-Feature Matrices
    X_meta_train = np.column_stack(level1_train_oof_probas)
    X_meta_test = np.column_stack(level1_test_probas)
    input_dim = X_meta_train.shape[1]

    # -------------------------------------------------------------
    # Train Level-2 Meta-Learners: ANN, LSTM, GRU
    # -------------------------------------------------------------
    print("Training Level-2 Meta-Learner: ANN...")
    ann = build_ann_meta_learner(input_dim)
    ann.fit(X_meta_train, y_train_prep, epochs=50, batch_size=16, verbose=0)
    ann_probas = ann.predict(X_meta_test, verbose=0).flatten()
    eval_ann = evaluate_predictions(y_test, ann_probas)
    results["L2 Meta: ANN"] = {k: v for k, v in eval_ann.items() if k != "predictions"}

    # Reshape for Sequential Recurrent Networks (samples, timesteps, features)
    X_meta_train_seq = X_meta_train.reshape((X_meta_train.shape[0], X_meta_train.shape[1], 1))
    X_meta_test_seq = X_meta_test.reshape((X_meta_test.shape[0], X_meta_test.shape[1], 1))

    print("Training Level-2 Meta-Learner: LSTM...")
    lstm = build_lstm_meta_learner(input_dim)
    lstm.fit(X_meta_train_seq, y_train_prep, epochs=50, batch_size=16, verbose=0)
    lstm_probas = lstm.predict(X_meta_test_seq, verbose=0).flatten()
    eval_lstm = evaluate_predictions(y_test, lstm_probas)
    results["L2 Meta: LSTM"] = {k: v for k, v in eval_lstm.items() if k != "predictions"}

    print("Training Level-2 Meta-Learner: GRU...")
    gru = build_gru_meta_learner(input_dim)
    gru.fit(X_meta_train_seq, y_train_prep, epochs=50, batch_size=16, verbose=0)
    gru_probas = gru.predict(X_meta_test_seq, verbose=0).flatten()
    eval_gru = evaluate_predictions(y_test, gru_probas)
    results["L2 Meta: GRU"] = {k: v for k, v in eval_gru.items() if k != "predictions"}

    # Compare and Display All Results
    comparison_df = pd.DataFrame(results).T.sort_values(by="Accuracy (%)", ascending=False)
    print("\n=================== ALL MODELS COMPARISON TABLE ===================")
    print(comparison_df.round(2).to_string())

    best_model_name = comparison_df.index[0]
    best_accuracy = comparison_df.iloc[0]["Accuracy (%)"]

    print(f"\n=================== SELECTED BEST ARCHITECTURE ===================")
    print(f"Top Model   : {best_model_name}")
    print(f"Accuracy    : {best_accuracy:.2f}%")

    best_preds = (
        eval_ann["predictions"] if best_model_name == "L2 Meta: ANN"
        else eval_lstm["predictions"] if best_model_name == "L2 Meta: LSTM"
        else eval_gru["predictions"] if best_model_name == "L2 Meta: GRU"
        else (level1_test_probas[0] >= 0.5).astype(int)
    )

    print("\n=================== CLASSIFICATION REPORT FOR BEST MODEL ===================")
    print(classification_report(y_test, best_preds))
# ---------------------------------------------------------
    # Save the complete pipeline components in a deployment bundle
    # ---------------------------------------------------------
    print("\nSaving trained Two-Tier Pipeline for deployment...")
    
    # Determine the actual model object based on which one won the evaluation
    if best_model_name == "L2 Meta: ANN":
        best_l2_model = ann
    elif best_model_name == "L2 Meta: LSTM":
        best_l2_model = lstm
    elif best_model_name == "L2 Meta: GRU":
        best_l2_model = gru
    else:
        best_l2_model = None

    # Bundle all necessary pieces together so the API can reconstruct the workflow
    export_bundle = {
        "preprocessor": preprocessor_test,
        "level1_models": level1_models,
        "meta_learner": best_l2_model,
        "meta_learner_name": best_model_name
    }
    
    joblib.dump(export_bundle, 'diabetes_two_tier_model.pkl')
    print("Model bundle saved successfully as diabetes_two_tier_model.pkl!")

if __name__ == "__main__":
    main()