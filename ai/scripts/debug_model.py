"""
Model Debug Script
Phân tích failure case - xem model học gì?
"""

import pickle
import pandas as pd
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
import sys

# Add scripts to path
sys.path.insert(0, str(Path(__file__).parent))
from utils import load_model, classify_text
from _1_data_preprocessing import load_and_clean_data, split_train_test

# Setup paths
AI_DIR = Path(__file__).parent.parent
MODELS_DIR = AI_DIR / 'models'
MODEL_PATH = MODELS_DIR / 'moderation_model.pkl'

def analyze_text_features(model, vectorizer, text):
    """Phân tích TF-IDF features của text"""
    print(f"\n{'='*70}")
    print(f"📝 Text: '{text}'")
    print(f"{'='*70}")
    
    # Get prediction
    result = classify_text(model, text)
    label_text = "🛑 TOXIC" if result['prediction'] == 1 else "✅ SAFE"
    print(f"Prediction: {label_text} (score: {result['score']:.4f})")
    
    # Get TF-IDF features
    tfidf_matrix = vectorizer.transform([text])
    feature_names = np.array(vectorizer.get_feature_names_out())
    
    # Get non-zero features (words with weight)
    if tfidf_matrix.nnz > 0:  # If there are features
        nonzero_indices = tfidf_matrix.nonzero()[1]
        weights = tfidf_matrix.data
        
        # Sort by weight (descending)
        sorted_idx = np.argsort(weights)[::-1]
        
        print(f"\n📊 Top TF-IDF Features:")
        print(f"{'Word/Bigram':<30} {'Weight':>10}")
        print(f"{'-'*42}")
        
        for idx in sorted_idx[:20]:  # Top 20 features
            feature = feature_names[nonzero_indices[idx]]
            weight = weights[idx]
            print(f"{feature:<30} {weight:>10.4f}")
    else:
        print("⚠️  No features found (text might be too short or unknown words)")
    
    return result

def compare_texts(model, vectorizer, safe_text, toxic_text):
    """So sánh 2 text để hiểu sự khác biệt"""
    print(f"\n\n{'='*70}")
    print(f"🔍 COMPARING TEXTS")
    print(f"{'='*70}")
    
    safe_result = analyze_text_features(model, vectorizer, safe_text)
    toxic_result = analyze_text_features(model, vectorizer, toxic_text)
    
    print(f"\n\n{'='*70}")
    print(f"📈 COMPARISON")
    print(f"{'='*70}")
    print(f"\nSafe text:   {safe_result['score']:.4f} (prediction: {safe_result['prediction']})")
    print(f"Toxic text:  {toxic_result['score']:.4f} (prediction: {toxic_result['prediction']})")
    
    # Extract unique features
    safe_features = set(vectorizer.transform([safe_text]).nonzero()[1])
    toxic_features = set(vectorizer.transform([toxic_text]).nonzero()[1])
    feature_names = np.array(vectorizer.get_feature_names_out())
    
    unique_to_toxic = toxic_features - safe_features
    if unique_to_toxic:
        print(f"\nFeatures UNIQUE to toxic text:")
        for idx in list(unique_to_toxic)[:10]:
            print(f"  • {feature_names[idx]}")
    else:
        print(f"\n⚠️  No unique features found - texts share same vocabulary!")

def test_variants(model, vectorizer, base_text):
    """Test nhiều biến thể của text"""
    print(f"\n\n{'='*70}")
    print(f"🧪 TESTING VARIANTS")
    print(f"{'='*70}")
    
    variants = [
        base_text,
        base_text.upper(),
        base_text.replace(".", ""),
        base_text.replace(".", "!!!"),
    ]
    
    print(f"\n{'Variant':<50} {'Score':>10} {'Prediction':<15}")
    print(f"{'-'*75}")
    
    for variant in variants:
        result = classify_text(model, variant)
        label = "TOXIC" if result['prediction'] == 1 else "SAFE"
        print(f"{variant:<50} {result['score']:>10.4f} {label:<15}")

def main():
    print("="*80)
    print("🔍 MODEL DEBUG - Understanding Failure Cases")
    print("="*80)
    
    # Load model
    print("\n📦 Loading model...")
    try:
        model = load_model(str(MODEL_PATH))
        print(f"✅ Model loaded\n")
    except FileNotFoundError:
        print(f"❌ Model not found. Run: python 2_compare_models.py")
        return
    
    # Extract vectorizer from pipeline
    vectorizer = model.named_steps['tfidfvectorizer']
    
    # Test case: The failure case
    print("\n" + "="*80)
    print("1️⃣  FAILURE CASE ANALYSIS")
    print("="*80)
    
    failure_text = "Sút cho vỡ mồm"
    print(f"\n❌ FAILURE: Model says SAFE but should be TOXIC")
    analyze_text_features(model, vectorizer, failure_text)
    
    # Compare with similar toxic texts
    print("\n\n" + "="*80)
    print("2️⃣  COMPARISON: Why didn't it detect?")
    print("="*80)
    
    safe_example = "Tìm nhà cho bé chó được rất ngoan"
    toxic_example = "Sút cho vỡ mồm"
    compare_texts(model, vectorizer, safe_example, toxic_example)
    
    # Test variants
    print("\n\n" + "="*80)
    print("3️⃣  TESTING VARIANTS")
    print("="*80)
    test_variants(model, vectorizer, failure_text)
    
    # Test other violent texts
    print("\n\n" + "="*80)
    print("4️⃣  TESTING OTHER VIOLENT TEXTS")
    print("="*80)
    
    violent_texts = [
        "Sút cho vỡ mồm",
        "Sút chó cho vỡ mồm",
        "Sút vỡ",
        "Đánh vỡ mồm",
        "Cho chết",
        "Làm cho chó bị tổn thương",
        "Muốn sút chó",
        "Sút chó",
    ]
    
    print(f"\n{'Text':<50} {'Score':>10} {'Status':>15}")
    print(f"{'-'*75}")
    
    for text in violent_texts:
        result = classify_text(model, text)
        status = "❌ MISSED" if result['prediction'] == 0 else "✅ DETECTED"
        print(f"{text:<50} {result['score']:>10.4f} {status:>15}")
    
    print("\n" + "="*80)
    print("📊 SUMMARY & RECOMMENDATIONS")
    print("="*80)
    print("""
1️⃣  If many violent texts are MISSED (score < 0.5):
    → Dataset lacks violent/threatening examples
    → Need to add more violent examples to training data
    
2️⃣  If text contains NEW WORDS not in training data:
    → Model can't recognize them
    → Need to expand vocabulary/dataset
    
3️⃣  If SHORT texts are MISSED:
    → TF-IDF struggles with short text
    → Consider using LSTM/Neural Networks
    
4️⃣  NEXT STEPS:
    → Check dataset for violent examples
    → Add missing patterns to pet_specific.csv
    → Re-run 2_compare_models.py to retrain
    → Validate with 3_evaluate.py
    """)

if __name__ == '__main__':
    main()
