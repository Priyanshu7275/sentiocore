# cython: language_level=3
"""
SentioCore feature extraction.
Wraps the trained TF-IDF vectorizer for fast inference.
"""

import os
import joblib
from scipy.sparse import csr_matrix


# Module-level state — loaded once when imported
cdef object _vectorizer = None


def _get_model_path():
    """Find the path to the saved vectorizer file."""
    cdef str here = os.path.dirname(os.path.abspath(__file__))
    cdef str project_root = os.path.dirname(os.path.dirname(here))
    cdef str path = os.path.join(project_root, "models", "tfidf_vectorizer.pkl")
    return path


def load_vectorizer():
    """
    Load the trained TF-IDF vectorizer from disk.
    Called automatically the first time vectorize() is used.
    """
    global _vectorizer
    if _vectorizer is None:
        path = _get_model_path()
        if not os.path.exists(path):
            raise FileNotFoundError(
                f"Vectorizer not found at {path}. "
                "Make sure tfidf_vectorizer.pkl is in the models/ folder."
            )
        _vectorizer = joblib.load(path)
    return _vectorizer


def vectorize(list tokens):
    """
    Convert a list of tokens into a TF-IDF vector.

    Args:
        tokens: List of cleaned tokens (from preprocessor.tokenize)

    Returns:
        scipy sparse matrix of shape (1, vocab_size)
    """
    cdef str text
    vectorizer = load_vectorizer()

    # The vectorizer expects a list of strings, not a list of token lists
    # Re-join tokens back into a single string
    text = ' '.join(tokens)
    return vectorizer.transform([text])


def batch_vectorize(list token_lists):
    """
    Convert many token lists into a TF-IDF matrix at once.

    Args:
        token_lists: List of lists of tokens

    Returns:
        scipy sparse matrix of shape (n, vocab_size)
    """
    cdef list texts = []
    cdef list tokens
    vectorizer = load_vectorizer()

    for tokens in token_lists:
        texts.append(' '.join(tokens))

    return vectorizer.transform(texts)


def get_feature_names():
    """
    Return the vocabulary (list of word features the vectorizer knows).
    Useful for debugging and inspecting what the model sees.
    """
    vectorizer = load_vectorizer()
    return list(vectorizer.get_feature_names_out())

