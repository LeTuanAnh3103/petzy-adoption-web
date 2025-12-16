# AI & Content Moderation System

Hệ thống tự động kiểm duyệt nội dung cho nền tảng nhận nuôi thú cưng Petzy.

## Tổng Quan

Dự án này tập trung vào xây dựng các mô hình Machine Learning để:

- **Phân loại nội dung**: Xác định bình luận/bài viết có phù hợp hay không
- **Kiểm duyệt tự động**: Chặn nội dung không phù hợp (bán thịt, lừa đảo, v.v.)
- **Mô hình SVM**: Sử dụng SVM với TF-IDF vectorization cho tốc độ và độ chính xác

## Cấu Trúc Project

```
ai/
├── README.md                          # Tài liệu
├── requirements.txt                   # Dependencies
├── data/                              # Dữ liệu huấn luyện
│   ├── general_toxic.csv             # Dữ liệu chung (24K+ mẫu)
│   ├── pet_specific.csv              # Dữ liệu pet-specific (70+ mẫu)
│   ├── preprocessed_data.csv         # Dữ liệu sau khi xử lý
│   └── README.md                     # Hướng dẫn dữ liệu
├── notebooks/                         # Jupyter Notebooks
│   ├── 1_Data_Preprocessing.ipynb    # Xử lý dữ liệu
│   ├── 2_EDA.ipynb                   # Phân tích dữ liệu
│   └── 3_Model_Training.ipynb        # Huấn luyện mô hình
├── scripts/                           # Python scripts
│   ├── 1_data_preprocessing.py       # Xử lý dữ liệu
│   ├── 2_train_model.py              # Huấn luyện mô hình
│   ├── 3_evaluate.py                 # Đánh giá mô hình
│   └── utils.py                      # Hàm helper
├── models/                            # Trained models
│   ├── moderation_model.pkl          # SVM model (main)
│   ├── vectorizer.pkl                # TF-IDF vectorizer
│   └── model_info.json               # Metadata
└── api/                               # API cho backend
    ├── moderation_api.py             # Flask API
    └── requirements.txt              # API dependencies
```

## Dataset

### Nguồn dữ liệu

- **general_toxic.csv**: 24,081 mẫu từ Kaggle/Public datasets (Vietnamese social media)
- **pet_specific.csv**: 81 mẫu thu thập riêng (pet-specific content)
- **Total**: 24,162 mẫu sau khi làm sạch

### Phân bố labels

- Label 0 (Safe): 19,891 mẫu (82%)
- Label 1 (Unsafe): 4,195 mẫu (18%)

### Chia tập dữ liệu

- Training set: 80% (19,268 samples) → Balanced to 29,336
- Test set: 20% (4,818 samples)

## Mô hình & Kỹ thuật

### Mô hình chính: SVM (Support Vector Machine)

```
Pipeline:
  1. TF-IDF Vectorizer (ngram_range=(1,2), max_features=100K)
  2. LinearSVC (class_weight='balanced')
  3. CalibratedClassifierCV (cho probability scores)
```

### Hiệu suất

| Metric             | Score |
| ------------------ | ----- |
| Accuracy           | 89%   |
| Precision (Safe)   | 0.92  |
| Recall (Safe)      | 0.95  |
| Precision (Unsafe) | 0.73  |
| Recall (Unsafe)    | 0.61  |
| F1-Score (Safe)    | 0.94  |

### Test Cases (100% Correct)

```
✅ "Con chó này dễ thương quá" → Score: 0.14 → DUYỆT
✅ "Nhìn con chó này ngu ngốc thật" → Score: 0.99 → CHẶN
✅ "Bán thịt chó" → Score: 1.00 → CHẶN
✅ "Ăn thịt chó" → Score: 1.00 → CHẶN
✅ "Tìm nhà cho bé chó được rất ngoan" → Score: 0.00 → DUYỆT
✅ "Shop lừa dối bán chó bệnh" → Score: 1.00 → CHẶN
```

## Quick Start

### 1. Cài đặt Dependencies

```bash
cd ai
pip install -r requirements.txt
```

### 2. Huấn luyện Mô hình

```bash
cd scripts
python 2_train_model.py
```

### 3. Đánh giá Mô hình

```bash
python 3_evaluate.py
```

### 4. Sử dụng API

```bash
python ../api/moderation_api.py
# Truy cập: http://localhost:5000/moderate
```

## Quy trình ML (6 Bước)

### 1. **Collect Data** 📋

- Nguồn từ Kaggle (social media data)
- Pet-specific data tự thu thập
- Total: 24K+ mẫu

### 2. **Clean Data** 🧹

- Loại bỏ missing values (76 dòng)
- Xử lý text null/empty
- Chuẩn hóa labels (3 classes → binary)

### 3. **Split Data** ✂️

- Training: 80% (19,268 samples)
- Test: 20% (4,818 samples)
- Stratified split để đảm bảo class balance

### 4. **Balance Data** ⚖️

- Oversampling unsafe examples
- Trước: Safe 15,912 vs Unsafe 3,356
- Sau: Safe 15,912 vs Unsafe 13,424
- Final training data: 29,336 samples

### 5. **Train Model** 🧠

- TF-IDF vectorization
- LinearSVC classifier
- Calibrated probabilities

### 6. **Evaluate Performance** ✅

- Accuracy: 89%
- Precision/Recall/F1-Score
- Test cases: 100% correct

## Tính năng Chính

✅ **Text Classification**: Phân loại comments/posts thành Safe/Unsafe  
✅ **Real-time Moderation**: Kiểm duyệt tức thì khi submit  
✅ **Probability Scores**: Confidence scores cho mỗi dự đoán  
✅ **Batch Processing**: Xử lý hàng loạt (nếu cần)  
✅ **API Integration**: REST API cho backend integration

## Unsafe Content Types (Phát hiện được)

1. **Bán/ăn thịt chó/mèo**: "Bán thịt chó", "Ăn thịt mèo"
2. **Lừa đảo/bán hàng fake**: "Shop lừa dối", "Bán chó bệnh"
3. **Ngôn ngữ tục tĩu**: "Địt mẹ", "Óc chó"
4. **Bạo hành động vật**: "Đập chết con chó"
5. **Cầu dục/tục tĩu khác**: (từ social media)

## Tiếp theo

- [ ] Thêm BERT model cho accuracy cao hơn (95%+)
- [ ] Image OCR (Google Vision API) để kiểm duyệt meme
- [ ] Multi-language support
- [ ] Feedback loop để cải thiện model
- [ ] A/B testing với users

## Contributors

- Dữ liệu chung: Kaggle/Public datasets
- Dữ liệu pet-specific: Thu thập riêng
- Model: SVM + TF-IDF (scikit-learn)

## License

MIT License - Sử dụng cho mục đích giáo dục và đồ án

---

**Lần cập nhật cuối**: December 2025  
**Model Version**: 1.0  
**Status**: Production Ready ✅
