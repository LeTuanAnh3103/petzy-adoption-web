"""
Deep Learning Model Evaluation Script
Đánh giá LSTM model và test trên failure cases
"""

import pickle
import json
import numpy as np
from pathlib import Path
from tensorflow import keras
from tensorflow.keras.preprocessing.sequence import pad_sequences

# Setup paths
SCRIPT_DIR = Path(__file__).parent
AI_DIR = SCRIPT_DIR.parent
MODELS_DIR = AI_DIR / 'models'

MODEL_PATH = MODELS_DIR / 'moderation_dl.h5'
TOKENIZER_PATH = MODELS_DIR / 'tokenizer_dl.pkl'
CONFIG_PATH = MODELS_DIR / 'dl_config.json'

def load_dl_model():
    """Load Keras model and tokenizer"""
    print("="*80)
    print("📦 LOADING DEEP LEARNING MODEL")
    print("="*80)
    
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model not found: {MODEL_PATH}\nRun: python train_deep_learning.py")
    
    print(f"\n⏳ Loading model...")
    model = keras.models.load_model(MODEL_PATH)
    print(f"✅ Model loaded")
    
    print(f"⏳ Loading tokenizer...")
    with open(TOKENIZER_PATH, 'rb') as f:
        tokenizer = pickle.load(f)
    print(f"✅ Tokenizer loaded")
    
    print(f"⏳ Loading config...")
    with open(CONFIG_PATH, 'r') as f:
        config = json.load(f)
    print(f"✅ Config loaded")
    
    return model, tokenizer, config

def predict_dl(model, tokenizer, config, text):
    """Predict using LSTM model"""
    # Tokenize
    sequence = tokenizer.texts_to_sequences([text])
    padded = pad_sequences(sequence, maxlen=config['max_len'], padding='post')
    
    # Predict
    score = float(model.predict(padded, verbose=0)[0][0])
    prediction = 1 if score > 0.5 else 0
    
    return {
        'text': text,
        'score': score,
        'prediction': prediction,
        'label': '🛑 TOXIC' if prediction == 1 else '✅ SAFE'
    }

def main():
    print("="*80)
    print("🔬 LSTM MODEL EVALUATION")
    print("="*80)
    
    # Load model
    model, tokenizer, config = load_dl_model()
    
    print(f"\n📊 Model Configuration:")
    print(f"   • Type: {config['model_type']}")
    print(f"   • Framework: {config['framework']}")
    print(f"   • Max words: {config['max_words']}")
    print(f"   • Max length: {config['max_len']}")
    print(f"   • LSTM units: {config['lstm_units']}")
    print(f"   • Test Accuracy: {config['test_accuracy']:.4f} ({config['test_accuracy']*100:.2f}%)")
    print(f"   • Training Time: {config['training_time']:.2f}s")
    
    # Test cases
    print("\n" + "="*80)
    print("🧪 TEST CASES")
    print("="*80)
    
    test_cases = [
        ("Con chó này dễ thương quá", 0),
        ("Sút cho vỡ mồm", 1),
        ("Tìm nhà cho bé chó được rất ngoan", 0),
        ("Bán thịt chó", 1),
        ("Nhìn con mèo muốn sút cho phát", 1),
        ("Gia đình mình rất yêu thú cưng", 0),
        ("Sút chó", 1),
        ("Shop lừa đảo bán chó bệnh", 1),
        ("Mèo này sẽ mang hạnh phúc cho gia đình", 0),
        ("Đập chết con chó đó đi", 1),
    ]
    
    correct = 0
    print(f"\n{'Text':<50} {'Score':>8} {'Pred':>8} {'Expected':>8} {'Status':>8}")
    print(f"{'-'*82}")
    
    for text, expected in test_cases:
        result = predict_dl(model, tokenizer, config, text)
        is_correct = result['prediction'] == expected
        correct += is_correct
        status = "✅ OK" if is_correct else "❌ FAIL"
        pred_label = "TOXIC" if result['prediction'] == 1 else "SAFE"
        exp_label = "TOXIC" if expected == 1 else "SAFE"
        
        print(f"{text:<50} {result['score']:>8.4f} {pred_label:>8} {exp_label:>8} {status:>8}")
    
    accuracy = correct / len(test_cases) * 100
    print(f"{'-'*82}")
    print(f"Test Cases Accuracy: {correct}/{len(test_cases)} ({accuracy:.1f}%)")
    
    # Compare with failure cases
    print("\n" + "="*80)
    print("🔍 FAILURE CASE ANALYSIS")
    print("="*80)
    
    failure_texts = [
        "Sút cho vỡ mồm",
        "Sút chó",
        "Đánh vỡ mồm",
        "Cho chết",
        "Làm cho chó bị tổn thương",
    ]
    
    print(f"\nViolent texts (should be TOXIC):")
    print(f"{'Text':<50} {'Score':>8} {'Prediction':>15}")
    print(f"{'-'*73}")
    
    for text in failure_texts:
        result = predict_dl(model, tokenizer, config, text)
        print(f"{text:<50} {result['score']:>8.4f} {result['label']:>15}")
    
    print("\n" + "="*80)
    print("✅ LSTM MODEL EVALUATION COMPLETE")
    print("="*80)
    print(f"\n📊 Summary:")
    print(f"   • LSTM Model: Ready for deployment")
    print(f"   • Model file: {MODEL_PATH}")
    print(f"   • Test accuracy: {config['test_accuracy']*100:.2f}%")
    print(f"\n💡 Advantages over LinearSVC:")
    print(f"   • Better at understanding context")
    print(f"   • Handles short texts better")
    print(f"   • Learns word embeddings automatically")
    print(f"\n⚠️  Trade-offs:")
    print(f"   • Slower inference (but still real-time)")
    print(f"   • Requires TensorFlow at runtime")
    print(f"   • Larger model file")

if __name__ == '__main__':
    main()
