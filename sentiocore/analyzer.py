# Import the four Cython modules we built
from sentiocore._core.preprocessor import tokenize, batch_tokenize
from sentiocore._core.features import vectorize, batch_vectorize
from sentiocore._core.inference import predict, batch_predict
from sentiocore._core.entity import extract_entities, batch_extract_entities


class Analyzer:
    """The main class that ties everything together."""

    def __init__(self):
        # When Analyzer() is created, load the model files into memory
        # so that the first analyze() call is fast
        from sentiocore._core.features import load_vectorizer
        from sentiocore._core.inference import load_model
        load_vectorizer()
        load_model()
        print("Analyzer is ready!")

    def analyze(self, text):
        # Check if the input is a string
        if not isinstance(text, str):
            raise TypeError("Input must be a string")

        # Check if the input is empty
        if text.strip() == "":
            return {
                "text": text,
                "sentiment": "neutral",
                "score": 0.0,
                "entities": [],
                "tokens": []
            }

        # Step 1: Clean the text and split into tokens
        tokens = tokenize(text)

        # Step 2: Convert tokens into TF-IDF numbers
        vector = vectorize(tokens)

        # Step 3: Run the trained model to get sentiment
        prediction = predict(vector)

        # Step 4: Find entities (products, amounts, actions)
        entities = extract_entities(text)

        # Step 5: Bundle everything into one dictionary and return it
        result = {
            "text": text,
            "sentiment": prediction["sentiment"],
            "score": prediction["score"],
            "entities": entities,
            "tokens": tokens
        }
        return result

    def batch_analyze(self, texts):
        # Check if the input is a list
        if not isinstance(texts, list):
            raise TypeError("Input must be a list of strings")

        # Empty list returns empty list
        if len(texts) == 0:
            return []

        # Run all four steps for the entire batch at once
        token_lists = batch_tokenize(texts)
        vectors = batch_vectorize(token_lists)
        predictions = batch_predict(vectors)
        entity_lists = batch_extract_entities(texts)

        # Build one result dictionary per input text
        results = []
        for i in range(len(texts)):
            one_result = {
                "text": texts[i],
                "sentiment": predictions[i]["sentiment"],
                "score": predictions[i]["score"],
                "entities": entity_lists[i],
                "tokens": token_lists[i]
            }
            results.append(one_result)

        return results