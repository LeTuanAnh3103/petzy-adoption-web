"""
Deep Learning Training Script - LSTM Model
Huấn luyện mô hình LSTM cho moderation
"""

import pandas as pd
import numpy as np
import pickle
import json
import time
from pathlib import Path
from tensorflow import keras
from tensorflow.keras import layers, Sequential
from tensorflow.keras.preprocessing.text import Tokenizer
from tensorflow.keras.preprocessing.sequence import pad_sequences
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report

# Setup paths
SCRIPT_DIR = Path(__file__).parent
AI_DIR = SCRIPT_DIR.parent
DATA_DIR = AI_DIR / 'data'
MODELS_DIR = AI_DIR / 'models'
MODELS_DIR.mkdir(exist_ok=True)

DATA_PATH = DATA_DIR / 'pet_moderation_data.csv'
MODEL_PATH = MODELS_DIR / 'moderation_dl.h5'
TOKENIZER_PATH = MODELS_DIR / 'tokenizer_dl.pkl'
CONFIG_PATH = MODELS_DIR / 'dl_config.json'

# Hyperparameters
MAX_WORDS = 10000  # Vocabulary size
MAX_LEN = 100      # Max sequence length
EMBEDDING_DIM = 128
LSTM_UNITS = 64
BATCH_SIZE = 32
EPOCHS = 20
VALIDATION_SPLIT = 0.2

def load_and_preprocess_data():
    """Load and preprocess data"""
    print("="*80)
    print("📋 LOADING DATA")
    print("="*80)
    
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Data file not found: {DATA_PATH}")
    
    print(f"\n⏳ Loading {DATA_PATH.name}...")
    df = pd.read_csv(DATA_PATH)
    print(f"✅ Loaded {len(df)} samples")
    
    print(f"\n📊 Label distribution:")
    print(f"   • Safe (0): {len(df[df['label']==0])}")
    print(f"   • Toxic (1): {len(df[df['label']==1])}")
    
    return df

def tokenize_and_pad(texts, labels):
    """Tokenize text and pad sequences"""
    print("\n" + "="*80)
    print("🔤 TOKENIZATION & PADDING")
    print("="*80)
    
    print(f"\n⏳ Creating tokenizer (max_words={MAX_WORDS})...")
    tokenizer = Tokenizer(num_words=MAX_WORDS, oov_token="<OOV>")
    tokenizer.fit_on_texts(texts)
    print(f"✅ Tokenizer created")
    print(f"   • Vocabulary size: {len(tokenizer.word_index)}")
    
    print(f"\n⏳ Converting text to sequences...")
    sequences = tokenizer.texts_to_sequences(texts)
    print(f"✅ Converted {len(sequences)} texts to sequences")
    
    print(f"\n⏳ Padding sequences (max_len={MAX_LEN})...")
    X = pad_sequences(sequences, maxlen=MAX_LEN, padding='post')
    print(f"✅ Padded sequences shape: {X.shape}")
    
    print(f"\n📝 Sample sequences:")
    for i in range(min(2, len(sequences))):
        print(f"   Text: {texts.iloc[i][:60]}...")
        print(f"   Sequence: {X[i][:20]}...")
    
    return tokenizer, X

def build_lstm_model():
    """Build LSTM model"""
    print("\n" + "="*80)
    print("🧠 BUILDING LSTM MODEL")
    print("="*80)
    
    print(f"\n⚙️  Model architecture:")
    print(f"   • Embedding: {EMBEDDING_DIM} dimensions")
    print(f"   • LSTM: {LSTM_UNITS} units")
    print(f"   • Dropout: 0.5")
    print(f"   • Dense: 32 units")
    print(f"   • Output: Binary classification\n")
    
    model = Sequential([
        layers.Embedding(
            input_dim=MAX_WORDS,
            output_dim=EMBEDDING_DIM,
            input_length=MAX_LEN,
            name='embedding'
        ),
        layers.Dropout(0.2),
        layers.LSTM(LSTM_UNITS, return_sequences=True, name='lstm_1'),
        layers.Dropout(0.2),
        layers.LSTM(LSTM_UNITS // 2, name='lstm_2'),
        layers.Dropout(0.2),
        layers.Dense(32, activation='relu', name='dense_1'),
        layers.Dropout(0.5),
        layers.Dense(1, activation='sigmoid', name='output')
    ])
    
    model.compile(
        optimizer='adam',
        loss='binary_crossentropy',
        metrics=['accuracy']
    )
    
    print("✅ Model built successfully")
    print("\nModel summary:")
    model.summary()
    
    return model

def train_model(model, X_train, y_train, X_val, y_val):
    """Train LSTM model"""
    print("\n" + "="*80)
    print("🚀 TRAINING MODEL")
    print("="*80)
    
    print(f"\nTraining data: {X_train.shape}")
    print(f"Validation data: {X_val.shape}")
    print(f"Batch size: {BATCH_SIZE}")
    print(f"Epochs: {EPOCHS}\n")
    
    start_time = time.time()
    
    history = model.fit(
        X_train, y_train,
        batch_size=BATCH_SIZE,
        epochs=EPOCHS,
        validation_data=(X_val, y_val),
        verbose=1
    )
    
    training_time = time.time() - start_time
    
    print(f"\n✅ Training completed in {training_time:.2f}s")
    print(f"\nFinal metrics:")
    print(f"   • Train loss: {history.history['loss'][-1]:.4f}")
    print(f"   • Train accuracy: {history.history['accuracy'][-1]:.4f}")
    print(f"   • Val loss: {history.history['val_loss'][-1]:.4f}")
    print(f"   • Val accuracy: {history.history['val_accuracy'][-1]:.4f}")
    
    return history, training_time

def evaluate_model(model, X_test, y_test, X_val, y_val):
    """Evaluate model performance"""
    print("\n" + "="*80)
    print("📊 EVALUATION")
    print("="*80)
    
    # Validation set metrics
    print("\n✅ Validation Set:")
    y_val_pred = (model.predict(X_val) > 0.5).astype('int32').flatten()
    val_acc = accuracy_score(y_val, y_val_pred)
    val_prec = precision_score(y_val, y_val_pred, zero_division=0)
    val_rec = recall_score(y_val, y_val_pred, zero_division=0)
    val_f1 = f1_score(y_val, y_val_pred, zero_division=0)
    
    print(f"   • Accuracy: {val_acc:.4f}")
    print(f"   • Precision: {val_prec:.4f}")
    print(f"   • Recall: {val_rec:.4f}")
    print(f"   • F1-Score: {val_f1:.4f}")
    
    # Test set metrics
    print("\n✅ Test Set:")
    y_test_pred = (model.predict(X_test) > 0.5).astype('int32').flatten()
    test_acc = accuracy_score(y_test, y_test_pred)
    test_prec = precision_score(y_test, y_test_pred, zero_division=0)
    test_rec = recall_score(y_test, y_test_pred, zero_division=0)
    test_f1 = f1_score(y_test, y_test_pred, zero_division=0)
    
    print(f"   • Accuracy: {test_acc:.4f}")
    print(f"   • Precision: {test_prec:.4f}")
    print(f"   • Recall: {test_rec:.4f}")
    print(f"   • F1-Score: {test_f1:.4f}")
    
    print(f"\nClassification Report (Test Set):")
    print(classification_report(y_test, y_test_pred, target_names=['Safe ✅', 'Toxic 🛑']))
    
    return test_acc

def main():
    print("="*80)
    print("🚀 DEEP LEARNING MODERATION MODEL - LSTM")
    print("="*80)
    
    # Load data
    df = load_and_preprocess_data()
    
    # Split data
    texts = df['text']
    labels = df['label'].values
    
    X_temp, X_test, y_temp, y_test = train_test_split(
        texts, labels,
        test_size=0.2,
        random_state=42,
        stratify=labels
    )
    
    X_train, X_val, y_train, y_val = train_test_split(
        X_temp, y_temp,
        test_size=VALIDATION_SPLIT,
        random_state=42,
        stratify=y_temp
    )
    
    print(f"\n📊 Data split:")
    print(f"   • Train: {len(X_train)} ({len(X_train)/len(texts)*100:.1f}%)")
    print(f"   • Validation: {len(X_val)} ({len(X_val)/len(texts)*100:.1f}%)")
    print(f"   • Test: {len(X_test)} ({len(X_test)/len(texts)*100:.1f}%)")
    
    # Tokenize & pad
    tokenizer, X_all = tokenize_and_pad(texts, labels)
    X_train_seq = X_all[:len(X_train)]
    X_val_seq = X_all[len(X_train):len(X_train)+len(X_val)]
    X_test_seq = X_all[len(X_train)+len(X_val):]
    
    # Build model
    model = build_lstm_model()
    
    # Train model
    history, training_time = train_model(model, X_train_seq, y_train, X_val_seq, y_val)
    
    # Evaluate model
    test_acc = evaluate_model(model, X_test_seq, y_test, X_val_seq, y_val)
    
    # Save model
    print("\n" + "="*80)
    print("💾 SAVING MODEL")
    print("="*80)
    
    print(f"\n⏳ Saving Keras model...")
    model.save(MODEL_PATH)
    print(f"✅ Saved to: {MODEL_PATH}")
    
    print(f"\n⏳ Saving tokenizer...")
    with open(TOKENIZER_PATH, 'wb') as f:
        pickle.dump(tokenizer, f)
    print(f"✅ Saved to: {TOKENIZER_PATH}")
    
    # Save config
    config = {
        'max_words': MAX_WORDS,
        'max_len': MAX_LEN,
        'embedding_dim': EMBEDDING_DIM,
        'lstm_units': LSTM_UNITS,
        'test_accuracy': float(test_acc),
        'training_time': float(training_time),
        'model_type': 'LSTM',
        'framework': 'TensorFlow/Keras'
    }
    
    with open(CONFIG_PATH, 'w') as f:
        json.dump(config, f, indent=2)
    print(f"✅ Saved config to: {CONFIG_PATH}")
    
    print("\n" + "="*80)
    print("✅ DEEP LEARNING MODEL TRAINING COMPLETE!")
    print("="*80)
    print(f"\n📊 Final Results:")
    print(f"   • Model: LSTM with 2 layers")
    print(f"   • Test Accuracy: {test_acc:.4f} ({test_acc*100:.2f}%)")
    print(f"   • Training Time: {training_time:.2f}s")
    print(f"   • Files saved:")
    print(f"     - Model: {MODEL_PATH}")
    print(f"     - Tokenizer: {TOKENIZER_PATH}")
    print(f"     - Config: {CONFIG_PATH}")
    
    print(f"\n💡 Next: python evaluate_dl_model.py")

if __name__ == '__main__':
    main()
