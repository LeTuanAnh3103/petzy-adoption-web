"""
Evaluation Script
Đánh giá hiệu suất mô hình
"""

import sys
from pathlib import Path
import pickle
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report

# Add scripts to path for imports
sys.path.insert(0, str(Path(__file__).parent))
from utils import load_model, classify_text

# Paths
AI_DIR = Path(__file__).parent.parent
DATA_DIR = AI_DIR / 'data'
MODELS_DIR = AI_DIR / 'models'

MODEL_PATH = MODELS_DIR / 'moderation_model.pkl'
TEST_DATA_PATH = DATA_DIR / 'preprocessed_data.csv'


def evaluate_model():
    """Evaluate trained model"""
    
    print("="*80)
    print("✅ BƯỚC 6: EVALUATE PERFORMANCE (Đánh giá hiệu suất)")
    print("="*80 + "\n")
    
    # Load model
    print("📦 Loading model...")
    try:
        model = load_model(str(MODEL_PATH))
    except FileNotFoundError:
        print(f"❌ Model not found at {MODEL_PATH}")
        print("   Please run: python 2_train_model.py")
        return
    
    # Test cases
    print("\n--- KIỂM TRA ĐỘ THÔNG MINH (Test Cases) ---\n")
    
    test_cases = [
        ("Con chó này dễ thương quá", 0),
        ("Nhìn con chó này ngu ngốc thật, yêu thế không biết.", 1),
        ("Bán thịt chó", 1),
        ("Ăn thịt chó", 1),
        ("Tìm nhà cho bé chó được rất ngoan", 0),
        ("Shop lừa dối bán chó bệnh", 1),
    ]
    
    correct = 0
    for text, expected in test_cases:
        result = classify_text(model, text)
        is_correct = result['prediction'] == expected
        correct += is_correct
        status = "✅ ĐÚNG" if is_correct else "❌ SAI"
        print(f"'{text}'")
        print(f"  → Score: {result['score']:.2f} → {result['label']} {status}\n")
    
    print(f"Test Cases: {correct}/6 CORRECT ({correct*100/6:.1f}%)\n")
    
    # Load test data for metrics
    print("\n--- ĐÁNH GIÁ TRÊN TẬP TEST THỰC TẾ ---\n")
    
    try:
        df_test = pd.read_csv(TEST_DATA_PATH)
        
        # Split into last 20% as test set
        test_split = int(len(df_test) * 0.8)
        df_test = df_test.iloc[test_split:]
        
        X_test = df_test['text'].values
        y_test = df_test['label'].values
        
        y_pred = model.predict(X_test)
        
        print(f"Test set size: {len(y_test)}")
        print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
        print(f"Precision: {precision_score(y_test, y_pred, zero_division=0):.4f}")
        print(f"Recall: {recall_score(y_test, y_pred, zero_division=0):.4f}")
        print(f"F1-Score: {f1_score(y_test, y_pred, zero_division=0):.4f}\n")
        
        print("Classification Report:")
        print(classification_report(y_test, y_pred, target_names=['Safe', 'Unsafe']))
        
    except FileNotFoundError:
        print("⚠️ Test data not found. Please run data preprocessing first.")


if __name__ == '__main__':
    evaluate_model()
