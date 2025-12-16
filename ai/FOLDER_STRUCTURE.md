# AI Folder Structure

## 📁 Cấu Trúc Thư Mục

```
ai/
├── README.md                          # Tài liệu chính
├── requirements.txt                   # Python dependencies
├── data/                              # 📊 Dữ liệu huấn luyện
│   ├── README.md
│   ├── general_toxic.csv             # General toxic data (24K+)
│   ├── pet_specific.csv              # Pet-specific data (80+)
│   └── preprocessed_data.csv         # Cleaned data (auto-generated)
├── notebooks/                         # 📓 Jupyter Notebooks
│   ├── 1_Data_Preprocessing.ipynb    # Data cleaning
│   ├── 2_EDA.ipynb                   # Exploratory Data Analysis
│   └── 3_Model_Training.ipynb        # Model training
├── scripts/                           # 🐍 Python Scripts
│   ├── 1_data_preprocessing.py       # Data cleaning script
│   ├── 2_train_model.py              # Main training script
│   ├── 3_evaluate.py                 # Model evaluation
│   └── utils.py                      # Helper functions
├── models/                            # 🤖 Trained Models
│   ├── moderation_model.pkl          # Trained SVM model
│   ├── vectorizer.pkl                # TF-IDF vectorizer (optional)
│   └── model_info.json               # Model metadata
└── api/                               # 🔌 API Integration
    ├── moderation_api.py             # Flask REST API
    └── requirements.txt              # API dependencies
```

## 🚀 Quick Start

### Setup Environment

```bash
# Navigate to AI folder
cd ai

# Install dependencies
pip install -r requirements.txt

# For API only
pip install -r api/requirements.txt
```

### Run Training

```bash
# Train model (creates models/moderation_model.pkl)
cd scripts
python 2_train_model.py
```

### Run API

```bash
# Start Flask API server
python api/moderation_api.py

# API will run on http://localhost:5000
```

### Test API

```bash
# Single text classification
curl -X POST http://localhost:5000/moderate \
  -H "Content-Type: application/json" \
  -d '{"text": "Bán thịt chó"}'

# Batch classification
curl -X POST http://localhost:5000/moderate/batch \
  -H "Content-Type: application/json" \
  -d '{"texts": ["Con chó dễ thương", "Bán thịt chó"]}'

# Model info
curl http://localhost:5000/info

# Health check
curl http://localhost:5000/health
```

## 📊 Dữ Liệu

### general_toxic.csv

- **Nguồn**: Kaggle / Public datasets
- **Kích thước**: 24,081 rows
- **Cột**: `free_text`, `label_id` (0=Safe, 1=Hate, 2=Offensive)

### pet_specific.csv

- **Nguồn**: Tự thu thập từ pet adoption context
- **Kích thước**: 81 rows
- **Cột**: `free_text`, `label_id` (0=Safe, 1=Unsafe)
- **Ví dụ unsafe**: "Bán thịt chó", "Shop lừa dối bán chó bệnh"

## 🧠 Mô Hình

### Architecture

```
Text Input
    ↓
TF-IDF Vectorization (ngram_range=1-2, max_features=100K)
    ↓
LinearSVC Classifier (class_weight='balanced')
    ↓
Calibrated Probability
    ↓
Score (0-1) + Prediction (0=Safe, 1=Unsafe)
```

### Performance

- **Accuracy**: 89%
- **Precision (Safe)**: 0.92
- **Recall (Safe)**: 0.95
- **Test Cases**: 6/6 CORRECT (100%)

## 🔌 API Endpoints

### Health Check

```
GET /health
Response: {"status": "ok", "model_loaded": true}
```

### Single Moderation

```
POST /moderate
Body: {"text": "Text to moderate"}
Response: {
    "text": "...",
    "prediction": 0 or 1,
    "score": 0.95,
    "label": "DUYỆT" or "CHẶN",
    "confidence": 0.95
}
```

### Batch Moderation

```
POST /moderate/batch
Body: {"texts": ["text1", "text2", ...]}
Response: {"results": [{...}, {...}, ...]}
```

### Model Info

```
GET /info
Response: {
    "name": "Petzy Content Moderation Model",
    "version": "1.0",
    "accuracy": 0.89,
    ...
}
```

## 🔗 Integration with Backend

### Python Integration

```python
import pickle
from pathlib import Path

# Load model
model_path = Path(__file__).parent.parent / 'ai' / 'models' / 'moderation_model.pkl'
with open(model_path, 'rb') as f:
    model = pickle.load(f)

# Use model
text = "User comment"
score = model.predict_proba([text])[0][1]
prediction = model.predict([text])[0]

if prediction == 1:
    # Block/flag content
    pass
```

### API Integration

```javascript
// JavaScript/Node.js
const response = await fetch("http://localhost:5000/moderate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ text: "User comment" }),
});
const result = await response.json();

if (result.prediction === 1) {
  // Block/flag content
}
```

## 📝 Files Reference

| File                      | Purpose                                   |
| ------------------------- | ----------------------------------------- |
| `2_train_model.py`        | Main training script (6-step ML workflow) |
| `1_data_preprocessing.py` | Data cleaning and preprocessing           |
| `3_evaluate.py`           | Model evaluation and testing              |
| `utils.py`                | Helper functions (classify_text, etc.)    |
| `moderation_api.py`       | Flask REST API server                     |

## 🎯 Unsafe Content Categories

Model detects:

1. **Bán/ăn thịt chó mèo**: "Bán thịt chó", "Ăn thịt mèo"
2. **Lừa đảo**: "Shop lừa dối bán chó bệnh"
3. **Ngôn ngữ tục tĩu**: "Óc chó", "Địt mẹ"
4. **Bạo hành**: "Đập chết con chó"
5. **Khác**: Various offensive social media language

## 📈 Model Training Pipeline

The `2_train_model.py` implements full 6-step ML workflow:

1. **Collect Data** 📋 - Load from CSV sources
2. **Clean Data** 🧹 - Remove NaN, normalize labels
3. **Split Data** ✂️ - 80/20 train/test split
4. **Balance Data** ⚖️ - Oversample unsafe examples
5. **Train Model** 🧠 - SVM + TF-IDF training
6. **Evaluate** ✅ - Accuracy, precision, recall metrics

## 🛠️ Troubleshooting

### Model not loading

```bash
# Ensure model file exists
ls models/moderation_model.pkl

# If missing, retrain
cd scripts && python 2_train_model.py
```

### API connection error

```bash
# Check if port 5000 is available
netstat -an | find "5000"

# Run on different port
# Edit api/moderation_api.py and change port
```

### Encoding issues

```bash
# Set Python encoding for Vietnamese characters
$env:PYTHONIOENCODING="utf-8"
python scripts/2_train_model.py
```

## 📚 References

- Reference: https://github.com/SamaKhan35/Automated-Content-Moderation
- Dataset: Kaggle Toxic Comments / Vietnamese Social Media
- Framework: scikit-learn SVM + Flask

---

**Last Updated**: December 2025  
**Status**: Production Ready ✅  
**Maintainer**: Petzy Team
