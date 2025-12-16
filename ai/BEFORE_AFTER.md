# Before & After Comparison

## Code Structure Comparison

### ❌ BEFORE: Everything in one file

```
2_train_model.py (211 lines)
├─ Print: "BƯỚC 1: COLLECT DATA"
├─ Load CSV files
├─ Print: "BƯỚC 2: CLEAN DATA"
├─ Clean data
├─ Print: "BƯỚC 3: SPLIT DATA"
├─ Split 80/20
├─ Print: "BƯỚC 4: BALANCE DATA"
├─ Oversample
├─ Print: "BƯỚC 5: TRAIN MODEL"
├─ Train SVM
├─ Print: "BƯỚC 6: EVALUATE PERFORMANCE"
├─ Test cases
├─ Calculate metrics
└─ Save model
```

**Problems:**

- Hard to understand flow
- Can't reuse preprocessing
- Can't run evaluation without training
- Mixing data, training, evaluation concerns

---

### ✅ AFTER: Separated concerns

```
_1_data_preprocessing.py (95 lines)
├─ def load_and_clean_data():
│  ├─ Load CSV
│  ├─ Clean data
│  └─ return DataFrame
│
└─ def split_train_test(df):
   ├─ Split 80/20
   ├─ Oversample
   └─ return train, test

2_train_model.py (45 lines)
├─ from _1_data_preprocessing import ...
├─ df = load_and_clean_data()
├─ train_df, X_test, y_test = split_train_test(df)
├─ Create SVM model
├─ Train model
└─ Save model

3_evaluate.py (70 lines)
├─ from _1_data_preprocessing import ...
├─ Load model
├─ df = load_and_clean_data()
├─ train_df, X_test, y_test = split_train_test(df)
├─ Test cases (6)
├─ Calculate metrics
└─ Print report
```

**Benefits:**

- ✅ Clear separation of concerns
- ✅ Reusable preprocessing functions
- ✅ Can test each part independently
- ✅ Easy to understand and maintain

---

## Code Examples

### BEFORE: Manual preprocessing in training script

```python
# 2_train_model.py - Mix of everything

# Load data (Steps 1-2)
df_big = pd.read_csv(DATA_DIR / 'general_toxic.csv')
df_small = pd.read_csv(DATA_DIR / 'pet_specific.csv')
# ... 20+ lines of cleaning ...

# Split data (Step 3)
X_train, X_test, y_train, y_test = train_test_split(...)
# ... 10+ lines of printing ...

# Balance data (Step 4)
train_df = pd.DataFrame({'text': X_train, 'label': y_train})
safe_ops = train_df[train_df['label'] == 0]
unsafe_ops = train_df[train_df['label'] == 1]
# ... 5+ lines of oversampling ...

# Train (Step 5)
model = make_pipeline(vectorizer, svm)
model.fit(train_df_balanced['text'], train_df_balanced['label'])

# Evaluate (Step 6)
test_cases = [...]
for text, expected in test_cases:
    pred = model.predict([text])[0]
    # ... print results ...

# Save (Step 6)
with open(MODEL_PATH, 'wb') as f:
    pickle.dump(model, f)
```

**Problem:** Hard to reuse, 210 lines of mixed logic

---

### AFTER: Clean separation with reusable functions

```python
# _1_data_preprocessing.py
def load_and_clean_data():
    """Load and clean data from CSV files"""
    df_big = pd.read_csv(DATA_DIR / 'general_toxic.csv')
    df_small = pd.read_csv(DATA_DIR / 'pet_specific.csv')
    # ... cleaning logic ...
    return df

def split_train_test(df):
    """Split and balance data"""
    X_train, X_test, y_train, y_test = train_test_split(...)
    # ... balancing logic ...
    return train_df_balanced, X_test, y_test


# 2_train_model.py - ONLY training
from _1_data_preprocessing import load_and_clean_data, split_train_test

df = load_and_clean_data()
train_df_balanced, X_test, y_test = split_train_test(df)

# Train
model = make_pipeline(vectorizer, svm)
model.fit(train_df_balanced['text'], train_df_balanced['label'])

# Save
with open(MODEL_PATH, 'wb') as f:
    pickle.dump(model, f)


# 3_evaluate.py - ONLY evaluation
from _1_data_preprocessing import load_and_clean_data, split_train_test

df = load_and_clean_data()
train_df_balanced, X_test, y_test = split_train_test(df)

# Evaluate
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))
```

**Benefit:** 45 lines training + 70 lines evaluation, both use same preprocessing

---

## File Size & Complexity Comparison

| Aspect                  | BEFORE                         | AFTER                  |
| ----------------------- | ------------------------------ | ---------------------- |
| **2_train_model.py**    | 211 lines                      | 45 lines               |
| **3_evaluate.py**       | 65 lines                       | 70 lines               |
| **Preprocessing reuse** | 0 functions                    | 2 reusable functions   |
| **Code duplication**    | Preprocessing code in 2 places | Single source of truth |
| **Clarity**             | Mixed concerns                 | Single responsibility  |

---

## Maintenance Comparison

### Change: "I want to add more data augmentation"

#### BEFORE

```
❌ Need to find & modify in 2_train_model.py
❌ Need to find & modify in 3_evaluate.py
❌ Risk: Code duplication could lead to inconsistency
```

#### AFTER

```
✅ Modify only _1_data_preprocessing.py
✅ Both scripts automatically use new logic
✅ Single source of truth
```

---

### Change: "I want to try a different preprocessing approach"

#### BEFORE

```
❌ Must rewrite 2_train_model.py (211 lines)
❌ Hard to test changes
❌ Easy to break training
```

#### AFTER

```
✅ Modify only _1_data_preprocessing.py (95 lines)
✅ Easy to test: python _1_data_preprocessing.py
✅ Training automatically uses new logic
```

---

### Change: "I want to add a new metric to evaluation"

#### BEFORE

```
❌ Must find metrics code in 2_train_model.py
❌ Must modify 2_train_model.py
❌ Hard to understand 211 lines of mixed logic
```

#### AFTER

```
✅ Modify only 3_evaluate.py (70 lines)
✅ Clear and focused
```

---

## Testing Comparison

### BEFORE: Hard to test

```python
# Can't test preprocessing without training model
# Can't test training without loading CSVs
# Can't test evaluation without running training

# All concerns mixed = hard to test
```

### AFTER: Easy to test

```python
# Test preprocessing:
from _1_data_preprocessing import load_and_clean_data, split_train_test
df = load_and_clean_data()
assert len(df) > 0, "Data loading failed"

# Test training:
python 2_train_model.py
# Verify: moderation_model.pkl exists

# Test evaluation:
python 3_evaluate.py
# Verify: metrics printed
```

---

## Documentation Impact

### BEFORE

```
2_train_model.py is hard to document:
"This script does steps 1-6: Load, Clean, Split, Balance, Train, Evaluate"
→ Confusing, 211 lines mixed logic
```

### AFTER

```
Clear documentation by file:
├─ _1_data_preprocessing.py: Load → Clean → Split → Balance
├─ 2_train_model.py: Train
└─ 3_evaluate.py: Evaluate

Each file has single responsibility = easy to document & understand
```

---

## Summary Table

| Criterion                   | Before       | After               |
| --------------------------- | ------------ | ------------------- |
| **Modularity**              | ❌ Mixed     | ✅ Separated        |
| **Reusability**             | ❌ No        | ✅ Yes              |
| **Testability**             | ❌ Hard      | ✅ Easy             |
| **Maintainability**         | ❌ Hard      | ✅ Easy             |
| **Code duplication**        | ❌ Yes       | ✅ No               |
| **Clarity**                 | ❌ Confusing | ✅ Clear            |
| **File size**               | 211 lines    | 45 + 70 = 115 lines |
| **Preprocessing functions** | 0            | 2                   |

**Conclusion:** ✅ MUCH better structure!
