# cython: language_level=3
"""
SentioCore entity tagger.
Identifies products, money amounts, and action words in text.
Pure regex + dictionary lookup — no ML model needed.
"""

import re


# ─────────────────────────────────────────────
# PRODUCT keywords — common product types and brands
# ─────────────────────────────────────────────
cdef set PRODUCT_KEYWORDS = {
    # Electronics
    "iphone", "ipad", "macbook", "laptop", "phone", "tablet",
    "kindle", "earbuds", "headphones", "speaker", "monitor",
    "keyboard", "mouse", "charger", "cable", "battery",
    "tv", "television", "camera", "watch", "smartwatch",
    # Common product nouns
    "product", "item", "device", "gadget", "package",
    "order", "shipment", "delivery", "purchase",
    # Brands
    "amazon", "apple", "samsung", "google", "sony", "lg",
    "microsoft", "kindle", "nintendo", "xbox", "playstation",
    # Apparel/general
    "shirt", "shoes", "bag", "jacket", "watch", "clothing",
}


# ─────────────────────────────────────────────
# ACTION keywords — what the customer wants to do
# ─────────────────────────────────────────────
cdef set ACTION_KEYWORDS = {
    "refund", "return", "replace", "exchange", "cancel",
    "buy", "purchase", "order", "ship", "deliver",
    "complain", "review", "recommend", "report",
    "fix", "repair", "support", "help", "contact",
    "upgrade", "downgrade", "subscribe", "unsubscribe",
}


# ─────────────────────────────────────────────
# AMOUNT pattern — money expressions
# ─────────────────────────────────────────────
# Matches: $50, $1,000, $19.99, USD 100, 50 dollars, etc.
cdef object _AMOUNT_PATTERN = re.compile(
    r'(?:'
    r'\$\s?\d+(?:[,.]\d+)*'                       # $50, $1,000, $19.99
    r'|\d+\s*(?:dollars?|usd|eur|gbp|inr|rs)\b'  # 50 dollars, 100 USD
    r'|(?:rs|usd|eur)\s*\.?\s*\d+(?:[,.]\d+)*'   # Rs. 500, USD 100
    r')',
    re.IGNORECASE
)


def extract_entities(str text):
    """
    Extract entities from text.

    Args:
        text: Raw input text (string)

    Returns:
        List of dicts, each like {"text": "...", "type": "PRODUCT|AMOUNT|ACTION"}
    """
    cdef list entities = []
    cdef str lower_text = text.lower()
    cdef str word

    # 1. Find AMOUNT entities (regex-based)
    for match in _AMOUNT_PATTERN.finditer(text):
        entities.append({
            "text": match.group(0),
            "type": "AMOUNT"
        })

    # 2. Find PRODUCT and ACTION entities (word-based)
    # Tokenize by splitting on non-letters
    cdef list words = re.findall(r'[a-z]+', lower_text)

    for word in words:
        if word in PRODUCT_KEYWORDS:
            entities.append({"text": word, "type": "PRODUCT"})
        elif word in ACTION_KEYWORDS:
            entities.append({"text": word, "type": "ACTION"})

    return entities


def batch_extract_entities(list texts):
    """
    Extract entities from many texts at once.

    Args:
        texts: List of strings

    Returns:
        List of entity lists (one per input)
    """
    cdef str text
    cdef list results = []

    for text in texts:
        results.append(extract_entities(text))

    return results