"""
Hàm helper & utilities cho AI system
"""

import pandas as pd
import numpy as np
import pickle
from pathlib import Path


def load_data(data_path):
    """Load CSV data"""
    return pd.read_csv(data_path)


def save_model(model, filepath):
    """Save trained model to pickle"""
    with open(filepath, 'wb') as f:
        pickle.dump(model, f)
    print(f"✅ Model saved to {filepath}")


def load_model(filepath):
    """Load trained model from pickle"""
    with open(filepath, 'rb') as f:
        model = pickle.load(f)
    print(f"✅ Model loaded from {filepath}")
    return model


def classify_text(model, text, threshold=0.5):
    """
    Classify text as Safe (0) or Unsafe (1)
    
    Args:
        model: Trained sklearn pipeline
        text: Text to classify (str)
        threshold: Probability threshold (default 0.5)
    
    Returns:
        {
            'text': text,
            'prediction': 0/1,
            'score': float (0-1),
            'label': 'DUYỆT' or 'CHẶN',
            'confidence': float
        }
    """
    pred = model.predict([text])[0]
    score = model.predict_proba([text])[0][1]  # Probability of class 1
    
    return {
        'text': text,
        'prediction': pred,
        'score': round(score, 4),
        'label': '🛑 CHẶN' if pred == 1 else '✅ DUYỆT',
        'confidence': round(score if pred == 1 else 1 - score, 4)
    }


def batch_classify(model, texts):
    """Classify multiple texts"""
    results = []
    for text in texts:
        results.append(classify_text(model, text))
    return results


def print_results(result):
    """Pretty print classification result"""
    print(f"Text: '{result['text']}'")
    print(f"Score: {result['score']:.2f}")
    print(f"Label: {result['label']}")
    print(f"Confidence: {result['confidence']:.2f}\n")
