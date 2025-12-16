# ML Pipeline - Separation of Concerns

## 📋 Workflow (6 Steps)

### **Step 1-4: Data Preprocessing** (`_1_data_preprocessing.py`)

```bash
python _1_data_preprocessing.py
```

**Responsibilities:**

- `load_and_clean_data()`

  - Load CSV files (general_toxic.csv, pet_specific.csv)
  - Add augmented examples
  - Clean & normalize labels
  - Output: Cleaned DataFrame

- `split_train_test(df)`
  - Split data 80/20 (train/test)
  - Balance training set with oversampling
  - Output: train_df_balanced, X_test, y_test

**Output:**

- Cleaned & preprocessed data
- Balanced training set
- Original test set

---

### **Step 5: Model Training** (`2_train_model.py`)

```bash
python 2_train_model.py
```

**Responsibilities:**

- Import preprocessing functions
- Call preprocessing pipeline (Steps 1-4)
- Create SVM model with TF-IDF
- Train on balanced data
- Save model to `models/moderation_model.pkl`

**Input:** Raw CSV files
**Output:** Trained model

---

### **Step 6: Model Evaluation** (`3_evaluate.py`)

```bash
python 3_evaluate.py
```

**Responsibilities:**

- Load trained model
- Load test data
- Run test cases (6 manual tests)
- Calculate metrics (accuracy, precision, recall, F1)
- Print classification report

**Input:** Trained model, test data
**Output:** Performance report

---

## 🔄 Full Pipeline

```
CSV Files
    ↓
_1_data_preprocessing.py (Steps 1-4)
    ├─ Load & Clean
    ├─ Balance data
    └─ Split train/test
    ↓
2_train_model.py (Step 5)
    ├─ Import preprocessing
    ├─ Run preprocessing
    ├─ Train SVM
    └─ Save model
    ↓
moderation_model.pkl
    ↓
3_evaluate.py (Step 6)
    ├─ Load model
    ├─ Test cases
    └─ Print metrics
```

---

## 🎯 Key Design Principles

| Concern        | File                       | Responsibility              |
| -------------- | -------------------------- | --------------------------- |
| **Data Prep**  | `_1_data_preprocessing.py` | Load, clean, split, balance |
| **Training**   | `2_train_model.py`         | Train model only            |
| **Evaluation** | `3_evaluate.py`            | Test & report metrics       |
| **Utilities**  | `utils.py`                 | Helper functions            |

---

## ✅ Usage Examples

### Run everything in order:

```bash
python _1_data_preprocessing.py
python 2_train_model.py
python 3_evaluate.py
```

### Or test just evaluation (if model exists):

```bash
python 3_evaluate.py
```

---

## 📊 Expected Output

### `_1_data_preprocessing.py`

```
================================================================================
📋 BƯỚC 1: COLLECT DATA (Thu thập dữ liệu)
...
✅ Data after cleaning: 24,086 rows
   • Safe (0): 19,900 rows
   • Unsafe (1): 4,186 rows

📈 After balancing: 39,800 rows (20K safe + 19.8K unsafe)
```

### `2_train_model.py`

```
================================================================================
🧠 BƯỚC 5: TRAIN MODEL
🔄 Đang huấn luyện model...
✅ Model đã được huấn luyện thành công!

💾 LƯU MODEL
✅ Model saved successfully
📁 Location: ai/models/moderation_model.pkl
Size: 50.2 KB
```

### `3_evaluate.py`

```
================================================================================
🧪 TEST CASES
Text: 'Bán thịt chó'
  → Score: 0.98 → 🛑 CHẶN ✅ ĐÚNG

Test Cases Accuracy: 6/6 (100.0%)

================================================================================
📊 EVALUATION ON TEST SET
Test set size: 4,818

Metrics:
  • Accuracy:  0.8900
  • Precision: 0.8700
  • Recall:    0.8900
  • F1-Score:  0.8800
```

---

## 🔗 Dependencies

- `pandas` - Data manipulation
- `scikit-learn` - ML models (SVM, TF-IDF, metrics)
- `pickle` - Model serialization

See `requirements.txt` for full list.
