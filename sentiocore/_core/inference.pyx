# cython: language_level=3
"""
SentioCore inference module.
Loads the trained sentiment model and runs predictions.
"""

import os
import joblib


# Module-level state — loaded once when imported
cdef object _model = None


def _get_model_path():
    """Find the path to the saved sentiment model."""
    cdef str here = os.path.dirname(os.path.abspath(__file__))
    cdef str project_root = os.path.dirname(os.path.dirname(here))
    cdef str path = os.path.join(project_root, "models", "sentiment_model.pkl")
    return path


def load_model():
    """Load the trained sentiment model from disk (lazy + cached)."""
    global _model
    if _model is None:
        path = _get_model_path()
        if not os.path.exists(path):
            raise FileNotFoundError(
                f"Model not found at {path}. "
                "Make sure sentiment_model.pkl is in the models/ folder."
            )
        _model = joblib.load(path)
    return _model


def predict(vector):
    """
    Predict sentiment from a TF-IDF vector.

    Args:
        vector: scipy sparse matrix from features.vectorize()

    Returns:
        dict with 'sentiment' (str) and 'score' (float between 0 and 1)
    """
    model = load_model()

    # Get the predicted label: "positive" or "negative"
    cdef str label = str(model.predict(vector)[0])

    # Get confidence score
    cdef double score
    if hasattr(model, "predict_proba"):
        # Logistic Regression has probabilities
        probs = model.predict_proba(vector)[0]
        score = float(max(probs))
    else:
        # LinearSVC uses decision_function instead
        decision = model.decision_function(vector)[0]
        # Convert to a 0-1 score using sigmoid
        import math
        score = 1.0 / (1.0 + math.exp(-abs(decision)))

    return {
        "sentiment": label,
        "score": round(score, 4),
    }


def batch_predict(vectors):
    """
    Predict sentiment for many vectors at once.

    Args:
        vectors: scipy sparse matrix from features.batch_vectorize()

    Returns:
        list of dicts (one per input)
    """
    model = load_model()
    cdef list results = []

    labels = model.predict(vectors)

    if hasattr(model, "predict_proba"):
        probs_array = model.predict_proba(vectors)
        for i in range(len(labels)):
            results.append({
                "sentiment": str(labels[i]),
                "score": round(float(max(probs_array[i])), 4),
            })
    else:
        import math
        decisions = model.decision_function(vectors)
        for i in range(len(labels)):
            score = 1.0 / (1.0 + math.exp(-abs(decisions[i])))
            results.append({
                "sentiment": str(labels[i]),
                "score": round(score, 4),
            })

    return results