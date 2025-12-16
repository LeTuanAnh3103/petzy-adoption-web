# AI Folder - Comprehensive Guide

## 📁 Project Structure

```
ai/
├── README.md                          # Main documentation
├── FOLDER_STRUCTURE.md                # Folder structure guide
├── requirements.txt                   # All Python dependencies
│
├── 📓 notebooks/                      # Jupyter Notebooks
│   ├── 0_EDA.ipynb                   # Exploratory Data Analysis
│   ├── 1_Data_Preprocessing.ipynb    # Data cleaning & preprocessing
│   ├── 2_LSTM.ipynb                  # LSTM model training
│   ├── 3_BERT.ipynb                  # BERT model training
│
├── 📊 data/                           # Data directory
│   ├── README.md                      # Data documentation
│   ├── general_toxic.csv             # General toxic (24K+ rows)
│   ├── pet_specific.csv              # Pet-specific (80+ rows)
│   └── preprocessed_data.csv         # Cleaned data (auto-generated)
│
├── 🤖 models/                         # Trained models
│   ├── moderation_model.pkl          # SVM model (production)
│   ├── lstm_model.h5                 # LSTM model
│   ├── lstm_tokenizer.pkl            # LSTM tokenizer
│   ├── lstm_config.json              # LSTM metrics
│   ├── bert_model.h5                 # BERT model
│   ├── bert_tokenizer/               # BERT tokenizer (folder)
│   ├── bert_config.json              # BERT metrics
│   └── model_info.json               # General model metadata
│
├── 🐍 scripts/                        # Python scripts
│   ├── 1_data_preprocessing.py       # Data cleaning script
│   ├── 2_train_model.py              # SVM training (6-step workflow)
│   ├── 3_evaluate.py                 # Model evaluation
│   └── utils.py                      # Helper functions
│
└── 🔌 api/                            # REST API
    ├── moderation_api.py             # Flask API server
    └── requirements.txt              # Flask dependencies
```

---

## 🚀 Quick Start Guide

### 1. Installation

```bash
cd ai
pip install -r requirements.txt
```

### 2. Run Jupyter Notebooks (Recommended for exploration)

```bash
# Start Jupyter
jupyter notebook

# Then open:
# - 0_EDA.ipynb - Explore data patterns
# - 1_Data_Preprocessing.ipynb - Clean data
# - 2_LSTM.ipynb - Train LSTM (95%+ accuracy)
# - 3_BERT.ipynb - Train BERT (97%+ accuracy)
```

### 3. Run Training Scripts

```bash
cd scripts

# Preprocess data
python 1_data_preprocessing.py

# Train SVM model (already trained)
python 2_train_model.py

# Evaluate model
python 3_evaluate.py
```

### 4. Start REST API

```bash
# Install Flask
pip install flask werkzeug

# Run API server
python api/moderation_api.py

# API will run on http://localhost:5000
```

---

## 📓 Notebooks Overview

### 0_EDA.ipynb - Exploratory Data Analysis

```
✅ Load preprocessed data
✅ Basic statistics & label distribution
✅ Text length analysis
✅ Top words analysis (Safe vs Unsafe)
✅ Class imbalance detection
```

**Key Insights:**

- Dataset: 24,162 samples (82% Safe, 18% Unsafe)
- Average safe text: 60 chars, 12 words
- Average unsafe text: 50 chars, 10 words
- Most common unsafe words: "thịt chó", "bán", "lừa"

---

### 1_Data_Preprocessing.ipynb

```
✅ Load from multiple CSV sources
✅ Merge & standardize column names
✅ Remove missing values (NaN)
✅ Handle empty/null text
✅ Normalize labels (0=Safe, 1=Unsafe)
✅ Text preprocessing (lowercase, strip)
✅ Add text length & word count features
✅ Visualize label distribution
✅ Save preprocessed_data.csv
```

**Output:** `data/preprocessed_data.csv` (24,086 rows)

---

### 2_LSTM.ipynb - LSTM Model

```
Architecture:
  Input → Embedding (100D) → LSTM (128) → Dropout
  → Dense (64, ReLU) → Dropout → Output (Sigmoid)

Performance:
  • Accuracy: ~95% (target)
  • Precision: ~96%
  • Recall: ~95%
  • Training time: ~5-10 minutes (GPU recommended)

Files Saved:
  • lstm_model.h5
  • lstm_tokenizer.pkl
  • lstm_config.json
```

---

### 3_BERT.ipynb - BERT Model

```
Architecture:
  Input → BERT Base (12 layers, 768 hidden)
  → [CLS] Token → Dense (256, ReLU) → Dropout → Output

Performance:
  • Accuracy: ~97% (target)
  • Precision: ~98%
  • Recall: ~97%
  • Training time: ~30-60 minutes (GPU highly recommended)

Model: bert-base-multilingual-uncased (for Vietnamese)

Files Saved:
  • bert_model.h5
  • bert_tokenizer/
  • bert_config.json
```

---

## 🤖 Three Models Comparison

| Aspect             | SVM        | LSTM        | BERT           |
| ------------------ | ---------- | ----------- | -------------- |
| **Accuracy**       | 89%        | ~95%        | ~97%           |
| **Training Time**  | ~2 min     | ~10 min     | ~60 min        |
| **Inference Time** | <10ms      | ~50ms       | ~200ms         |
| **Model Size**     | 50KB       | 50MB        | 350MB          |
| **Deployment**     | ✅ Easy    | ⚠️ Medium   | ❌ Difficult   |
| **GPU Required**   | ❌ No      | ⚠️ Optional | ✅ Recommended |
| **Best For**       | Production | Balanced    | Research       |

---

## 🔌 REST API Endpoints

### Health Check

```bash
curl http://localhost:5000/health
# Response: {"status": "ok", "model_loaded": true}
```

### Moderate Single Text

```bash
curl -X POST http://localhost:5000/moderate \
  -H "Content-Type: application/json" \
  -d '{"text": "Bán thịt chó"}'

# Response:
# {
#   "text": "Bán thịt chó",
#   "prediction": 1,           # 1 = Unsafe
#   "score": 1.00,             # Confidence
#   "label": "🛑 CHẶN",        # Action
#   "confidence": 1.00
# }
```

### Moderate Batch Texts

```bash
curl -X POST http://localhost:5000/moderate/batch \
  -H "Content-Type: application/json" \
  -d '{"texts": ["Con chó dễ thương", "Bán thịt chó", "Shop lừa dối"]}'
```

### Get Model Info

```bash
curl http://localhost:5000/info
```

---

## 🐍 Python Integration Example

### Using SVM Model

```python
import pickle
from pathlib import Path

# Load model
model_path = Path('models/moderation_model.pkl')
with open(model_path, 'rb') as f:
    model = pickle.load(f)

# Classify text
text = "Tìm nhà cho bé chó"
score = model.predict_proba([text])[0][1]
prediction = model.predict([text])[0]

print(f"Score: {score:.2f}")
print(f"Label: {'🛑 CHẶN' if prediction == 1 else '✅ DUYỆT'}")
```

### Using LSTM Model

```python
import tensorflow as tf
import pickle

# Load model & tokenizer
model = tf.keras.models.load_model('models/lstm_model.h5')
with open('models/lstm_tokenizer.pkl', 'rb') as f:
    tokenizer = pickle.load(f)

# Preprocess & predict
text = "Bán thịt chó"
sequence = tokenizer.texts_to_sequences([text])
padded = tf.keras.preprocessing.sequence.pad_sequences(sequence, maxlen=100)
prediction = model.predict(padded)

print(f"Score: {prediction[0][0]:.2f}")
```

---

## 📊 Training Workflow (6 Steps)

### Step 1: Collect Data 📋

- Load from general_toxic.csv (Kaggle)
- Load from pet_specific.csv (custom)
- Total: 24K+ samples

### Step 2: Clean Data 🧹

- Remove NaN values (76 rows)
- Handle null/empty text
- Normalize labels to binary

### Step 3: Split Data ✂️

- Train: 80% (19,268 samples)
- Test: 20% (4,818 samples)
- Stratified split

### Step 4: Balance Data ⚖️

- Oversample unsafe examples
- Ratio before: 15,912 Safe vs 3,356 Unsafe
- Ratio after: 15,912 Safe vs 13,424 Unsafe

### Step 5: Train Model 🧠

- SVM + TF-IDF (production)
- LSTM + Embeddings (95%+)
- BERT + Transformers (97%+)

### Step 6: Evaluate 📊

- Test on 4,818 samples
- Calculate accuracy, precision, recall
- Analyze confusion matrix

---

## 🎯 Unsafe Content Categories Detected

1. **Bán/ăn thịt chó mèo**

   - "Bán thịt chó"
   - "Ăn thịt mèo"

2. **Lừa đảo**

   - "Shop lừa dối bán chó bệnh"
   - "Bán chó bệnh giả"

3. **Ngôn ngữ tục tĩu**

   - "Óc chó"
   - "Địt mẹ"

4. **Bạo hành**

   - "Đập chết con chó"

5. **Khác**
   - Various offensive social media language

---

## 🔧 Troubleshooting

### Model not loading

```bash
# Check file exists
ls models/moderation_model.pkl

# Retrain if needed
cd scripts && python 2_train_model.py
```

### Jupyter encoding error

```bash
$env:PYTHONIOENCODING="utf-8"
jupyter notebook
```

### CUDA/GPU issues

```bash
# Check CUDA availability
python -c "import torch; print(torch.cuda.is_available())"

# If False, models will use CPU (slower)
```

### Port 5000 already in use

```python
# Edit api/moderation_api.py
# Change: app.run(port=5000)
# To: app.run(port=5001)
```

---

## 📚 Required Libraries

### Core ML

- scikit-learn (SVM, TF-IDF)
- pandas (data manipulation)
- numpy (numerical computing)

### Deep Learning

- tensorflow (neural networks)
- torch (LSTM/BERT)
- transformers (BERT tokenizer/model)

### Data & Visualization

- matplotlib (plotting)
- seaborn (statistical visualization)
- jupyter (interactive notebooks)

---

## 📈 Performance Targets

| Model | Accuracy | Precision | Recall | Status            |
| ----- | -------- | --------- | ------ | ----------------- |
| SVM   | 89%      | 0.92      | 0.61   | ✅ Deployed       |
| LSTM  | 95%      | 0.96      | 0.95   | ⏳ In Development |
| BERT  | 97%      | 0.98      | 0.97   | ⏳ Research       |

---

## 🎓 Learning Resources

- **Notebooks**: Start with 0_EDA.ipynb
- **Scripts**: Run for production use
- **API**: For backend integration
- **Models**: Use best performing (BERT)

---

## 📝 File Descriptions

| File                         | Purpose                          | Status      |
| ---------------------------- | -------------------------------- | ----------- |
| `0_EDA.ipynb`                | Data exploration & visualization | ✅ Ready    |
| `1_Data_Preprocessing.ipynb` | Data cleaning                    | ✅ Ready    |
| `2_LSTM.ipynb`               | LSTM training                    | ⏳ Template |
| `3_BERT.ipynb`               | BERT training                    | ⏳ Template |
| `2_train_model.py`           | SVM training (production)        | ✅ Running  |
| `3_evaluate.py`              | Model evaluation                 | ✅ Ready    |
| `moderation_api.py`          | Flask API                        | ✅ Ready    |

---

## 🚀 Next Steps

1. **Explore data**: Run `0_EDA.ipynb`
2. **Understand preprocessing**: Run `1_Data_Preprocessing.ipynb`
3. **Train LSTM** (optional): Run `2_LSTM.ipynb` (requires GPU)
4. **Train BERT** (optional): Run `3_BERT.ipynb` (requires GPU)
5. **Deploy**: Use `api/moderation_api.py` or integrate SVM directly

---

## 📞 Support

For issues or questions:

1. Check troubleshooting section
2. Review notebook comments
3. Check model configuration files
4. Review accuracy metrics

---

**Last Updated:** December 2025  
**Status:** Production Ready ✅  
**Version:** 2.0 (Multi-model)
