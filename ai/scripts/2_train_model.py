"""
Training Script
Chỉ huấn luyện mô hình (dữ liệu được xử lý sẵn)
"""

import pandas as pd
import numpy as np
import pickle
from pathlib import Path
from sklearn.svm import LinearSVC
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import accuracy_score, classification_report
import sys

# Add scripts to path
sys.path.insert(0, str(Path(__file__).parent))
from _1_data_preprocessing import load_and_clean_data, split_train_test

# Setup paths
SCRIPT_DIR = Path(__file__).parent
AI_DIR = SCRIPT_DIR.parent
MODELS_DIR = AI_DIR / 'models'

# Ensure models directory exists
MODELS_DIR.mkdir(exist_ok=True)

def main():
    print("="*80)
    print("📋 BƯỚC 1-4: DATA PREPROCESSING")
    print("="*80)
    print("⏳ Loading and preprocessing data...\n")
    
    # 1-4. LOAD & PREPROCESS DATA
    df = load_and_clean_data()
    train_df_balanced, X_test, y_test = split_train_test(df)
    
    print("="*80)
    print("🧠 BƯỚC 5: TRAIN MODEL (Huấn luyện mô hình)")
    print("="*80)
    
    # 5. TRAIN MODEL
    print("\n⚙️  Khởi tạo model SVM với TF-IDF vectorization...")
    print("   • Vectorizer: TF-IDF (ngram_range=(1,2), max_features=100K)")
    print("   • Classifier: LinearSVC với CalibratedClassifierCV")
    print("   • Class weight: balanced (tự động cân bằng trọng số)\n")
    print("🔄 Đang huấn luyện model...")
    
    vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=100000)
    svm = LinearSVC(class_weight='balanced', dual='auto')
    model = make_pipeline(vectorizer, CalibratedClassifierCV(svm))
    
    model.fit(train_df_balanced['text'], train_df_balanced['label'])
    
    print("✅ Model đã được huấn luyện thành công!\n")
    
    # 6. LƯU MODEL
    with open(MODELS_DIR / 'moderation_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    print("="*80)
    print("💾 LƯU MODEL")
    print("="*80)
    print(f"✅ Model saved successfully")
    print(f"   📁 Location: {MODELS_DIR / 'moderation_model.pkl'}")
    model_size = (MODELS_DIR / 'moderation_model.pkl').stat().st_size / 1024
    print(f"   Size: {model_size:.1f} KB")
    print(f"\n📊 Training summary:")
    print(f"   • Training samples: {len(train_df_balanced)}")
    print(f"   • Test samples: {len(X_test)}")
    print(f"\n💡 Next: python 3_evaluate.py")

if __name__ == '__main__':
    main()