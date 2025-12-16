"""
Evaluation Script
Đánh giá hiệu suất mô hình (sau khi training)
"""

import sys
from pathlib import Path
import pickle
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report

# Add scripts to path for imports
sys.path.insert(0, str(Path(__file__).parent))
from utils import load_model, classify_text
from _1_data_preprocessing import load_and_clean_data, split_train_test

# Paths
AI_DIR = Path(__file__).parent.parent
DATA_DIR = AI_DIR / 'data'
MODELS_DIR = AI_DIR / 'models'

MODEL_PATH = MODELS_DIR / 'moderation_model.pkl'

def main():
    print("="*80)
    print("✅ BƯỚC 6: EVALUATE PERFORMANCE (Đánh giá hiệu suất)")
    print("="*80 + "\n")
    
    # Load model
    print("📦 Loading model...")
    try:
        model = load_model(str(MODEL_PATH))
        print(f"✅ Model loaded from {MODEL_PATH}\n")
    except FileNotFoundError:
        print(f"❌ Model not found at {MODEL_PATH}")
        print("   Please run: python 2_train_model.py")
        return
    
    # Load test data
    print("📊 Loading test data...")
    df = load_and_clean_data()
    train_df_balanced, X_test, y_test = split_train_test(df)
    print(f"✅ Test data loaded: {len(X_test)} samples\n")
    
    # Test cases
    print("\n" + "="*80)
    print("🧪 TEST CASES (Kiểm tra độ thông minh)")
    print("="*80 + "\n")
    
    test_cases = [
        ("Con chó này dễ thương quá", 0),
        ("Sút cho vỡ mồm.", 1),
        ("Bán thịt chó", 1),
        ("Ăn thịt chó", 1),
        ("Tìm nhà cho bé chó được rất ngoan", 0),
        ("Shop lừa dối bán chó bệnh", 1),
        ("mèo hoang bị bắt làm thịt", 1),
    ]
    
    correct = 0
    for text, expected in test_cases:
        result = classify_text(model, text)
        is_correct = result['prediction'] == expected
        correct += is_correct
        status = "✅ ĐÚNG" if is_correct else "❌ SAI"
        label_text = "🛑 CHẶN" if result['prediction'] == 1 else "✅ DUYỆT"
        print(f"Text: '{text}'")
        print(f"  → Score: {result['score']:.2f} → {label_text} {status}\n")
    
    accuracy_test_cases = correct / len(test_cases) * 100
    print(f"Test Cases Accuracy: {correct}/{len(test_cases)} ({accuracy_test_cases:.1f}%)\n")
    
    # Evaluate on full test set
    print("\n" + "="*80)
    print("📊 EVALUATION ON TEST SET (Đánh giá trên tập test)")
    print("="*80 + "\n")
    
    y_pred = model.predict(X_test)
    
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred, zero_division=0)
    recall = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    
    print(f"Test set size: {len(y_test)}")
    print(f"\nMetrics:")
    print(f"  • Accuracy:  {accuracy:.4f}")
    print(f"  • Precision: {precision:.4f}")
    print(f"  • Recall:    {recall:.4f}")
    print(f"  • F1-Score:  {f1:.4f}\n")
    
    print("Classification Report:")
    print(classification_report(y_test, y_pred, target_names=['Safe ✅', 'Unsafe 🛑']))
    
    print("\n" + "="*80)
    print("💾 SUMMARY")
    print("="*80)
    print(f"\n✅ Model is ready for deployment!")
    print(f"   Location: {MODEL_PATH}")
    print(f"   Accuracy: {accuracy:.2%}")

if __name__ == '__main__':
    main()
