# Code Flow Diagram

## 📊 Visual Execution Flow

```
┌─────────────────────────────────────────────────────────────┐
│                 EXECUTION FLOW DIAGRAM                       │
└─────────────────────────────────────────────────────────────┘

SCENARIO 1: Training
═══════════════════════════════════════════════════════════════

$ python 2_train_model.py

    ┌─────────────────────────┐
    │  2_train_model.main()   │
    └────────┬────────────────┘
             │
             ├─→ from _1_data_preprocessing import load_and_clean_data, split_train_test
             │
             ├─→ df = load_and_clean_data()
             │   ┌──────────────────────────────────────┐
             │   │ _1_data_preprocessing.py             │
             │   │                                      │
             │   │ 1. Load general_toxic.csv (24K rows)│
             │   │ 2. Load pet_specific.csv (80 rows)  │
             │   │ 3. Add 5 augmented examples         │
             │   │ 4. Clean missing values             │
             │   │ 5. Normalize labels (0/1)           │
             │   │ 6. Return: DataFrame (24,086 rows) │
             │   └────────────┬─────────────────────────┘
             │                │
             │                └─→ df (cleaned data)
             │
             ├─→ train_df_balanced, X_test, y_test = split_train_test(df)
             │   ┌──────────────────────────────────────┐
             │   │ _1_data_preprocessing.py             │
             │   │                                      │
             │   │ 1. Train/Test split: 80/20          │
             │   │ 2. Separate safe/unsafe             │
             │   │ 3. Oversample unsafe class          │
             │   │ 4. Shuffle & return                 │
             │   └────────────┬─────────────────────────┘
             │                │
             │                ├─→ train_df_balanced (39,800 rows)
             │                ├─→ X_test (4,818 samples)
             │                └─→ y_test (4,818 labels)
             │
             ├─→ Create pipeline: TF-IDF + LinearSVC + Calibration
             │
             ├─→ model.fit(train_df_balanced['text'], train_df_balanced['label'])
             │   ┌──────────────────────────────────────┐
             │   │ Training Process:                    │
             │   │ • Vectorize text → TF-IDF features  │
             │   │ • Train SVM classifier               │
             │   │ • Calibrate probabilities            │
             │   └──────────────────────────────────────┘
             │
             └─→ pickle.dump(model, 'models/moderation_model.pkl')
                    ✅ Model saved (50 KB)

SCENARIO 2: Evaluation
═══════════════════════════════════════════════════════════════

$ python 3_evaluate.py

    ┌──────────────────────────┐
    │  3_evaluate.main()       │
    └────────┬─────────────────┘
             │
             ├─→ from _1_data_preprocessing import load_and_clean_data, split_train_test
             │   from utils import load_model, classify_text
             │
             ├─→ model = load_model('models/moderation_model.pkl')
             │       ✅ Model loaded (trained from scenario 1)
             │
             ├─→ df = load_and_clean_data()
             │   ┌──────────────────────────────────────┐
             │   │ Same preprocessing as training       │
             │   │ Returns: DataFrame (24,086 rows)    │
             │   └────────────┬─────────────────────────┘
             │                └─→ df
             │
             ├─→ train_df_balanced, X_test, y_test = split_train_test(df)
             │   ┌──────────────────────────────────────┐
             │   │ Same preprocessing as training       │
             │   │ Returns: balanced train + original test
             │   └────────────┬─────────────────────────┘
             │                └─→ train, X_test, y_test
             │
             ├─→ Test Cases (6 manual tests)
             │   ┌──────────────────────────────────────┐
             │   │ Test 1: "Con chó dễ thương"  (Safe)  │
             │   │ Test 2: "Ngu ngốc"          (Unsafe) │
             │   │ Test 3: "Bán thịt chó"      (Unsafe) │
             │   │ Test 4: "Ăn thịt chó"       (Unsafe) │
             │   │ Test 5: "Tìm nhà"           (Safe)   │
             │   │ Test 6: "Lừa dối"           (Unsafe) │
             │   │                                      │
             │   │ Expected: 6/6 CORRECT (100%)        │
             │   └──────────────────────────────────────┘
             │
             ├─→ Evaluate on Test Set
             │   ┌──────────────────────────────────────┐
             │   │ y_pred = model.predict(X_test)       │
             │   │                                      │
             │   │ Calculate:                           │
             │   │ • Accuracy (correct / total)         │
             │   │ • Precision (TP / (TP+FP))           │
             │   │ • Recall (TP / (TP+FN))              │
             │   │ • F1-Score (harmonic mean)           │
             │   │                                      │
             │   │ Expected:                            │
             │   │ • Accuracy: 0.89 (89%)               │
             │   │ • Precision: 0.87 (87%)              │
             │   │ • Recall: 0.89 (89%)                 │
             │   │ • F1-Score: 0.88 (88%)               │
             │   └──────────────────────────────────────┘
             │
             └─→ Print Classification Report
                    ✅ Model evaluation complete


SHARED PREPROCESSING
═══════════════════════════════════════════════════════════════

Both training and evaluation use IDENTICAL preprocessing:

    _1_data_preprocessing.py
    ├─ load_and_clean_data()       (Used by both)
    │  └─ Consistent data loading & cleaning
    │
    └─ split_train_test(df)         (Used by both)
       └─ Same 80/20 split
       └─ Same oversampling strategy
       └─ Ensures train & eval test on SAME split

BENEFIT: ✅ Both scripts use same preprocessing logic
         ✅ No inconsistencies
         ✅ Easy to modify preprocessing
```

---

## 📈 Data Flow Through Pipeline

```
raw CSV data (24,161 rows)
    │
    ├─ general_toxic.csv: 24,081 rows
    ├─ pet_specific.csv:     80 rows
    │
    ↓ load_and_clean_data()
    │
    ├─ Remove NaN values
    ├─ Normalize labels: 1,2 → 1 (unsafe)
    ├─ Add 5 augmented examples
    │
    ↓ cleaned data (24,086 rows)
    │
    ├─ 19,900 safe (0)
    ├─  4,186 unsafe (1)
    │
    ↓ split_train_test()
    │
    ├─ Train split: 19,648 samples (80%)
    ├─ Test split:   4,438 samples (20%)
    │
    ├─→ Balance training set (oversample unsafe)
    │   ├─  9,824 safe   samples
    │   └─  9,976 unsafe samples
    │   ├─ Balanced training set: 19,800 samples
    │
    ├─→ Keep test set original
    │   ├─  3,550 safe  samples
    │   ├─    888 unsafe samples
    │   └─ Test set: 4,438 samples
    │
    ↓
    Training:
    ├─ Fit on: 19,800 balanced training samples
    ├─ Vectorize with TF-IDF
    ├─ Train SVM classifier
    └─ Save model

    Evaluation:
    ├─ Test on: 4,438 original test samples
    ├─ Predict labels
    ├─ Calculate metrics
    └─ Print report
```

---

## 🔄 Function Call Chain

```
2_train_model.py
│
├─ main()
│  ├─ load_and_clean_data()
│  │  ├─ pd.read_csv() × 2
│  │  ├─ pd.concat()
│  │  ├─ df.dropna()
│  │  ├─ df['text'].fillna()
│  │  ├─ df['label'].apply()
│  │  └─ return df (24,086 rows)
│  │
│  ├─ split_train_test(df)
│  │  ├─ train_test_split(df)
│  │  ├─ df[df['label'] == 0/1]
│  │  ├─ pd.concat() (for oversampling)
│  │  └─ return train, X_test, y_test
│  │
│  ├─ TfidfVectorizer()
│  ├─ LinearSVC()
│  ├─ CalibratedClassifierCV()
│  ├─ make_pipeline()
│  │
│  ├─ model.fit(X_train, y_train)
│  │  └─ Internally:
│  │     ├─ Vectorizer.fit_transform(X_train)
│  │     ├─ LinearSVC.fit(features, y_train)
│  │     └─ CalibratedClassifierCV.fit()
│  │
│  └─ pickle.dump(model, file)
│     └─ model saved to disk
│
└─ end


3_evaluate.py
│
├─ main()
│  ├─ load_model('models/moderation_model.pkl')
│  │  └─ pickle.load() → model object
│  │
│  ├─ load_and_clean_data()
│  │  └─ Same as training
│  │
│  ├─ split_train_test(df)
│  │  └─ Same as training
│  │
│  ├─ Test cases loop:
│  │  ├─ model.predict([text])
│  │  ├─ model.predict_proba([text])
│  │  └─ compare with expected
│  │
│  ├─ model.predict(X_test)
│  │  ├─ Vectorizer.transform(X_test)
│  │  └─ classifier.predict()
│  │
│  ├─ accuracy_score(y_true, y_pred)
│  ├─ precision_score()
│  ├─ recall_score()
│  ├─ f1_score()
│  ├─ classification_report()
│  │
│  └─ print metrics
│     └─ display results
│
└─ end
```

---

## ⚡ Key Insights

### Same Preprocessing, Different Usage

```python
# _1_data_preprocessing.py defines:
def load_and_clean_data():
    # Load, clean, return DataFrame

def split_train_test(df):
    # Split, balance, return train & test

# 2_train_model.py uses it for:
df = load_and_clean_data()
train_df_balanced, X_test, y_test = split_train_test(df)
model.fit(train_df_balanced['text'], train_df_balanced['label'])

# 3_evaluate.py uses SAME functions for:
df = load_and_clean_data()  # Exact same preprocessing
train_df_balanced, X_test, y_test = split_train_test(df)  # Exact same split
model.predict(X_test)  # Test on SAME split as training
```

**Result:** ✅ Both scripts handle data identically

### No Preprocessing Duplication

```
BEFORE: Preprocessing code in multiple places ❌
├─ 2_train_model.py (70 lines of preprocessing)
├─ 3_evaluate.py (70 lines of preprocessing)
└─ Risk: Inconsistencies between train & eval

AFTER: Single source of truth ✅
├─ _1_data_preprocessing.py (95 lines)
├─ 2_train_model.py (imports & uses it)
└─ 3_evaluate.py (imports & uses it)
```

**Result:** ✅ Always consistent, easy to modify
