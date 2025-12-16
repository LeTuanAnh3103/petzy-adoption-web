"""
Model Comparison Script
So sánh nhiều models, chọn tốt nhất
"""

import pandas as pd
import numpy as np
import pickle
import time
from pathlib import Path
from sklearn.svm import LinearSVC
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import sys

# Add scripts to path
sys.path.insert(0, str(Path(__file__).parent))
from _1_data_preprocessing import load_and_clean_data, split_train_test

# Setup paths
SCRIPT_DIR = Path(__file__).parent
AI_DIR = SCRIPT_DIR.parent
MODELS_DIR = AI_DIR / 'models'
MODELS_DIR.mkdir(exist_ok=True)

def train_and_evaluate_model(name, model_pipeline, X_train, y_train, X_test, y_test):
    """Train và evaluate một model"""
    print(f"\n{'='*60}")
    print(f"🧠 Training: {name}")
    print(f"{'='*60}")
    
    start_time = time.time()
    
    try:
        # Train
        print("⏳ Training...")
        model_pipeline.fit(X_train, y_train)
        training_time = time.time() - start_time
        print(f"✅ Training time: {training_time:.2f}s")
        
        # Predict
        print("⏳ Predicting...")
        y_pred = model_pipeline.predict(X_test)
        
        # Metrics
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, zero_division=0)
        recall = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        
        # Model size (in memory)
        import sys
        model_size = sys.getsizeof(pickle.dumps(model_pipeline)) / 1024  # KB
        
        results = {
            'name': name,
            'accuracy': accuracy,
            'precision': precision,
            'recall': recall,
            'f1': f1,
            'training_time': training_time,
            'model_size_kb': model_size,
            'model': model_pipeline
        }
        
        print(f"\n📊 Results:")
        print(f"   • Accuracy:  {accuracy:.4f} ({accuracy*100:.2f}%)")
        print(f"   • Precision: {precision:.4f}")
        print(f"   • Recall:    {recall:.4f}")
        print(f"   • F1-Score:  {f1:.4f}")
        print(f"   • Training time: {training_time:.2f}s")
        print(f"   • Model size: {model_size:.1f} KB")
        
        return results
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return None


def main():
    print("="*80)
    print("🔍 MODEL COMPARISON & SELECTION")
    print("="*80)
    
    # Load & preprocess data
    print("\n📋 Loading data...")
    df = load_and_clean_data()
    train_df, X_test, y_test = split_train_test(df)
    X_train = train_df['text']
    y_train = train_df['label']
    
    print(f"✅ Data loaded:")
    print(f"   • Train: {len(X_train)} samples")
    print(f"   • Test: {len(X_test)} samples")
    
    # Vectorizer (shared by all models)
    vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=100000)
    
    # Define models to compare
    models_to_test = [
        (
            "LinearSVC (Current)",
            make_pipeline(
                vectorizer,
                CalibratedClassifierCV(LinearSVC(class_weight='balanced', dual='auto'))
            )
        ),
        (
            "Logistic Regression",
            make_pipeline(
                vectorizer,
                LogisticRegression(max_iter=1000, class_weight='balanced')
            )
        ),
        (
            "Naive Bayes",
            make_pipeline(
                vectorizer,
                MultinomialNB(alpha=0.1)
            )
        ),
        (
            "Random Forest",
            make_pipeline(
                vectorizer,
                RandomForestClassifier(n_estimators=100, max_depth=20, class_weight='balanced', n_jobs=-1)
            )
        ),
    ]
    
    # Train & evaluate all models
    results_list = []
    for model_name, model_pipeline in models_to_test:
        results = train_and_evaluate_model(
            model_name,
            model_pipeline,
            X_train, y_train,
            X_test, y_test
        )
        if results:
            results_list.append(results)
    
    # Compare results
    print("\n" + "="*80)
    print("📊 COMPARISON RESULTS")
    print("="*80)
    
    results_df = pd.DataFrame([
        {
            'Model': r['name'],
            'Accuracy': f"{r['accuracy']:.4f}",
            'Precision': f"{r['precision']:.4f}",
            'Recall': f"{r['recall']:.4f}",
            'F1-Score': f"{r['f1']:.4f}",
            'Train Time (s)': f"{r['training_time']:.2f}",
            'Size (KB)': f"{r['model_size_kb']:.1f}"
        }
        for r in results_list
    ])
    
    print("\n" + results_df.to_string(index=False))
    
    # Select best model (by F1 score)
    best_result = max(results_list, key=lambda x: x['f1'])
    
    print("\n" + "="*80)
    print("🏆 BEST MODEL SELECTED")
    print("="*80)
    print(f"\n✅ Model: {best_result['name']}")
    print(f"   • Accuracy: {best_result['accuracy']:.4f} ({best_result['accuracy']*100:.2f}%)")
    print(f"   • Precision: {best_result['precision']:.4f}")
    print(f"   • Recall: {best_result['recall']:.4f}")
    print(f"   • F1-Score: {best_result['f1']:.4f}")
    print(f"   • Training time: {best_result['training_time']:.2f}s")
    print(f"   • Model size: {best_result['model_size_kb']:.1f} KB")
    
    # Save best model
    model_path = MODELS_DIR / 'moderation_model.pkl'
    with open(model_path, 'wb') as f:
        pickle.dump(best_result['model'], f)
    
    print(f"\n💾 Model saved to: {model_path}")
    
    # Save comparison results
    csv_path = MODELS_DIR / 'model_comparison.csv'
    results_df.to_csv(csv_path, index=False)
    print(f"📊 Comparison results saved to: {csv_path}")
    
    print("\n" + "="*80)
    print("💡 Next: python 3_evaluate.py")
    print("="*80)

if __name__ == '__main__':
    main()
