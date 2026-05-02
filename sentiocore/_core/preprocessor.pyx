## this is use to preprocess the input given by use 
# cython: language_level=3
"""
SentioCore preprocessor
Tokenizes text for sentiment analysis.
Compiled to C for performance — invisible to library users.
"""

import re

cdef set STOPWORDS = {
    "i", "me", "my", "myself", "we", "our", "ours", "ourselves",
    "you", "your", "yours", "yourself", "yourselves",
    "he", "him", "his", "himself", "she", "her", "hers", "herself",
    "it", "its", "itself", "they", "them", "their", "theirs", "themselves",
    "what", "which", "who", "whom", "this", "that", "these", "those",
    "am", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "having", "do", "does", "did", "doing",
    "a", "an", "the", "and", "or", "if", "because", "as", "until", "while",
    "of", "at", "by", "for", "with", "about", "between", "into", "through",
    "during", "before", "after", "above", "below", "to", "from",
    "up", "down", "in", "out", "on", "off", "over", "under",
    "again", "further", "then", "once", "here", "there", "when", "where",
    "why", "how", "all", "any", "both", "each", "few", "more", "most",
    "other", "some", "such", "own", "same", "so", "than", "too", "very",
    "can", "will", "just", "should", "now"
}

# Regex pattern compiled once at module load — much faster than recompiling per call
cdef object _CLEAN_PATTERN = re.compile(r'[^a-z\s]')


def tokenize(str text):
    """
    Tokenize a string for sentiment analysis.

    Args:
        text: Raw input text (string)

    Returns:
        List of cleaned tokens (lowercase, no punctuation, no stopwords)
    """
    cdef str cleaned
    cdef list tokens
    cdef list filtered
    cdef str t

    # 1. Lowercase + replace non-letters with spaces
    cleaned = _CLEAN_PATTERN.sub(' ', text.lower())

    # 2. Split on whitespace
    tokens = cleaned.split()

    # 3. Filter: keep words longer than 1 char and not stopwords
    filtered = [t for t in tokens if len(t) > 1 and t not in STOPWORDS]

    return filtered


def batch_tokenize(list texts):
    """
    Tokenize many texts at once. Useful for the /batch API endpoint.

    Args:
        texts: List of strings

    Returns:
        List of token lists
    """
    cdef str text
    cdef list results = []

    for text in texts:
        results.append(tokenize(text))

    return results