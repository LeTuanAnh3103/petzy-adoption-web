# Separation of Concerns - Visual Guide

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                       BEFORE (Mixed)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  2_train_model.py (EVERYTHING)                                  │
│  ├─ Load CSV files           } Steps 1-4                        │
│  ├─ Clean data               }                                  │
│  ├─ Split & balance          }                                  │
│  ├─ Train model              } Step 5                           │
│  ├─ Test on examples         } Step 6                           │
│  └─ Print metrics            }                                  │
│                                                                   │
│  Problems:                                                        │
│  ❌ Hard to reuse preprocessing                                  │
│  ❌ Can't test preprocessing independently                       │
│  ❌ Can't run evaluation without training                        │
│  ❌ Mixing data/training/evaluation concerns                     │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

```
┌──────────────────────────────────────────────────────────────────┐
│                   AFTER (Separated)                              │
├──────────────────────────────────────────────────────────────────┤
│                                                                    │
│  _1_data_preprocessing.py           2_train_model.py            │
│  ┌─────────────────────────────┐   ┌──────────────────────────┐ │
│  │ def load_and_clean_data()   │   │ from _1_data_...         │ │
│  │  ├─ Load CSV               │   │ import load_and_clean    │ │
│  │  ├─ Add augments           │   │        split_train_test  │ │
│  │  ├─ Clean & normalize      │   │                          │ │
│  │  └─ → DataFrame            │   │ 1. Call preprocessing    │ │
│  │                             │   │ 2. Train SVM             │ │
│  │ def split_train_test(df)    │   │ 3. Save model            │ │
│  │  ├─ Train/test split       │   └──────────────────────────┘ │
│  │  ├─ Oversample unsafe      │                                │
│  │  └─ → train, test sets     │            ↓                    │
│  └─────────────────────────────┘   moderation_model.pkl         │
│            ↑                                 ↑                   │
│            │                                 │                  │
│            └─────────────┬───────────────────┘                  │
│                          │                                       │
│                          ↓                                       │
│                   3_evaluate.py                                 │
│                   ┌─────────────────────────┐                   │
│                   │ 1. Load model           │                   │
│                   │ 2. Load test data       │                   │
│                   │ 3. Test cases           │                   │
│                   │ 4. Print metrics        │                   │
│                   └─────────────────────────┘                   │
│                                                                    │
│  Benefits:                                                        │
│  ✅ Clear separation of concerns                                 │
│  ✅ Reusable preprocessing functions                             │
│  ✅ Independent testing                                          │
│  ✅ Easy to debug                                                │
│  ✅ Easy to modify one part                                      │
│                                                                    │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow

```
CSV Files
│
├─ general_toxic.csv (24K rows)
├─ pet_specific.csv (80+ rows)
└─ Augmented examples (5 rows)
│
↓ _1_data_preprocessing.py
│ load_and_clean_data()
│
├─ Remove NaN values
├─ Normalize labels (0/1)
├─ Clean text
└─ Returns: DataFrame (24,086 rows)
│
↓ split_train_test()
│
├─ 80/20 split
├─ Oversample unsafe class
│
├─→ train_df_balanced (balanced training set)
└─→ X_test, y_test (original test set)
│
├─→ Used by: 2_train_model.py
│   │
│   ├─ Create SVM model
│   ├─ Train on balanced data
│   ├─ Save model.pkl
│   │
│   └─→ moderation_model.pkl
│
└─→ Used by: 3_evaluate.py
    │
    ├─ Load model.pkl
    ├─ Run 6 test cases
    ├─ Predict on test set
    │
    └─→ Print:
        ├─ Test case accuracy (6/6)
        ├─ Overall accuracy (89%)
        ├─ Precision/Recall/F1
        └─ Classification report
```

## Function Dependencies

```
_1_data_preprocessing.py
├─ load_and_clean_data()
│  ├─ pandas.read_csv()
│  ├─ pd.concat()
│  └─ → DataFrame
│
└─ split_train_test(df)
   ├─ train_test_split()
   ├─ pd.concat() (for oversampling)
   └─ → train_df_balanced, X_test, y_test

2_train_model.py
├─ from _1_data_preprocessing import load_and_clean_data, split_train_test
├─ df = load_and_clean_data()
├─ train_df_balanced, X_test, y_test = split_train_test(df)
├─ TfidfVectorizer()
├─ LinearSVC()
├─ make_pipeline()
├─ model.fit()
└─ pickle.dump()

3_evaluate.py
├─ from _1_data_preprocessing import load_and_clean_data, split_train_test
├─ from utils import load_model, classify_text
├─ df = load_and_clean_data()
├─ train_df_balanced, X_test, y_test = split_train_test(df)
├─ model = load_model()
├─ model.predict()
└─ Print metrics
```

## Execution Flow

```
Option 1: Run complete pipeline
┌────────────────────────┐
│ python 2_train_model.py│  ← Calls preprocessing internally
│                        │
│ 1. Load CSV           │
│ 2. Clean data         │
│ 3. Split & balance    │
│ 4. Train SVM          │
│ 5. Save model         │
└───────────┬────────────┘
            ↓
       moderation_model.pkl
            ↓
┌────────────────────────┐
│ python 3_evaluate.py   │  ← Uses model + preprocessing
│                        │
│ 1. Load model          │
│ 2. Load test data      │
│ 3. Run test cases      │
│ 4. Print metrics       │
└────────────────────────┘


Option 2: Run preprocessing standalone (optional)
┌────────────────────────────────┐
│ python _1_data_preprocessing.py │
│                                │
│ Just shows data stats:          │
│ - 24,086 rows after cleaning   │
│ - 80/20 split                  │
│ - After balancing: 39,800 rows │
└───────────┬────────────────────┘
            ↓
         (for inspection only)
```

## Responsibility Matrix

| Step | File                       | Responsibility  | Output                   |
| ---- | -------------------------- | --------------- | ------------------------ |
| 1-2  | `_1_data_preprocessing.py` | Load & Clean    | Clean DataFrame          |
| 3-4  | `_1_data_preprocessing.py` | Split & Balance | train_df, X_test, y_test |
| 5    | `2_train_model.py`         | Train Model     | moderation_model.pkl     |
| 6    | `3_evaluate.py`            | Evaluate        | Metrics & Report         |

## Key Improvements

### Before

```python
# Everything in one file - hard to understand
python 2_train_model.py  # Does 1-6 in one go
```

### After

```python
# Clear separation - easy to understand
_1_data_preprocessing.py  # Steps 1-4: Load, Clean, Split, Balance
2_train_model.py          # Step 5:    Train
3_evaluate.py             # Step 6:    Evaluate
```

### Code Reuse

```python
# Same preprocessing used in both training and evaluation
from _1_data_preprocessing import load_and_clean_data, split_train_test

# In 2_train_model.py:
df = load_and_clean_data()
train_df_balanced, X_test, y_test = split_train_test(df)
model.fit(train_df_balanced['text'], train_df_balanced['label'])

# In 3_evaluate.py:
df = load_and_clean_data()
train_df_balanced, X_test, y_test = split_train_test(df)
model.predict(X_test)
```

This ensures consistent preprocessing in both workflows!
