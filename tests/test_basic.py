"""Basic smoke tests + speed test for SentioCore."""

import sys
import os
import time
import pytest

# Add project root to Python path so we can find sentiocore
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sentiocore import Analyzer


@pytest.fixture(scope="module")
def analyzer():
    return Analyzer()


def test_positive_sentiment(analyzer):
    result = analyzer.analyze("Amazing product! Best ever!")
    assert "positive" in result["sentiment"].lower()


def test_negative_sentiment(analyzer):
    result = analyzer.analyze("Terrible. Broken. Want refund.")
    assert "negative" in result["sentiment"].lower()


def test_result_structure(analyzer):
    result = analyzer.analyze("Good product")
    assert "sentiment" in result
    assert "score" in result
    assert "entities" in result


def test_empty_input(analyzer):
    result = analyzer.analyze("")
    assert result["sentiment"] == "neutral"


def test_invalid_input_raises(analyzer):
    with pytest.raises(TypeError):
        analyzer.analyze(123)


def test_speed(analyzer):
    """Latency must be ≤ 8ms per text (problem statement target)."""
    
    for _ in range(3):
        analyzer.analyze("warm up")
    
    texts = [
        "Great product, loved it!",
        "Terrible quality, broken on arrival.",
        "Average, nothing special.",
    ] * 17
    
    start = time.perf_counter()
    for text in texts:
        analyzer.analyze(text)
    elapsed = time.perf_counter() - start
    
    avg_ms = (elapsed / len(texts)) * 1000
    
    print(f"\n  📊 Average latency: {avg_ms:.2f} ms per text")
    print(f"  📊 Target: ≤ 8.00 ms")
    
    assert avg_ms < 8.0, f"Too slow: {avg_ms:.2f}ms (target: 8ms)"
    