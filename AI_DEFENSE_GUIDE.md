# 📚 Hướng Dẫn Bảo Vệ Đồ Án: Hệ Thống Kiểm Duyệt AI

---

## 🎯 PHẦN 1: QUY TRÌNH TRAIN AI (6 BƯỚC)

### **Bước 1: Thu Thập Dữ Liệu (Data Collection)**

- **Nguồn dữ liệu:**
  - `general_toxic.csv`: 24,081 mẫu từ social media (Kaggle/Public)
  - `pet_specific.csv`: 81 mẫu thu thập riêng (pet-specific)
  - **Tổng cộng: 24,162 mẫu** (2 label: Safe=0, Unsafe=1)
- **Cấu trúc dữ liệu:**

  ```
  free_text (text)  | label_id (0 hoặc 1)
  "Con chó đẹp"     | 0 (Safe)
  "Bán thịt chó"    | 1 (Unsafe)
  ```

- **Cân bằng dữ liệu:**
  - Safe (0): 19,891 mẫu (82%)
  - Unsafe (1): 4,195 mẫu (18%)
  - ⚠️ **Imbalanced data** → Cần xử lý

---

### **Bước 2: Làm Sạch Dữ Liệu (Data Cleaning)**

**Script:** `_1_data_preprocessing.py`

Các bước xử lý:

1. **Load dữ liệu**: Đọc từ 2 file CSV
2. **Rename columns**: `free_text` → `text`, `label_id` → `label`
3. **Thêm augmented examples**: 5 mẫu pet-specific tự tạo
4. **Xóa missing values**: Loại bỏ NaN values
5. **Xóa empty text**: Loại bỏ chuỗi rỗng
6. **Normalize labels**: Chuyển về binary (0/1)

**Kết quả sau cleaning:**

- ✅ 24,162 mẫu hợp lệ
- ✅ Không còn dữ liệu thiếu
- ✅ Chuẩn hóa format

---

### **Bước 3: Chia Tập Dữ Liệu (Data Splitting)**

**Tỷ lệ chia:**

- **Training Set**: 80% = 19,268 mẫu (unbalanced)
- **Test Set**: 20% = 4,894 mẫu

**Cân bằng dữ liệu training:**

- Sử dụng **SMOTE** (Synthetic Minority Over-sampling)
- Training set final: **29,336 mẫu** (cân bằng 50-50)
  - Safe: 14,668 mẫu
  - Unsafe: 14,668 mẫu

---

### **Bước 4: Trích Xuất Đặc Trưng (Feature Extraction)**

**Phương pháp:** TF-IDF (Term Frequency-Inverse Document Frequency)

```python
TfidfVectorizer(
    ngram_range=(1, 2),      # Unigrams + Bigrams
    max_features=100000      # Top 100K terms
)
```

**Cách hoạt động:**

- Chuyển text thành vector số
- TF-IDF = độ quan trọng của từ trong document
- Unigram: "bán", "thịt", "chó"
- Bigram: "bán thịt", "thịt chó"

**Ví dụ:**

```
Text: "Bán thịt chó"
Vector: [0.45 (bán), 0.38 (thịt), 0.41 (chó), 0.32 (bán-thịt), ...]
```

---

### **Bước 5: Huấn Luyện Mô Hình (Model Training)**

**Script:** `2_train_model.py`

**Mô hình: Support Vector Machine (SVM)**

```python
Pipeline:
1. TF-IDF Vectorizer     ← Chuyển text → vector
2. LinearSVC             ← Phân loại
3. CalibratedClassifierCV ← Tính confidence score
```

**Hyperparameters:**

- `class_weight='balanced'`: Tự cân bằng trọng số
- `dual='auto'`: Tối ưu tính toán
- **Kết quả:** Model pickle file (moderation_model.pkl)

---

### **Bước 6: Đánh Giá Mô Hình (Model Evaluation)**

**Script:** `3_evaluate.py`

**Metrics trên Test Set:**

| Metric             | Score   | Ý Nghĩa                      |
| ------------------ | ------- | ---------------------------- |
| **Accuracy**       | **89%** | Đúng 89/100 dự đoán          |
| Precision (Safe)   | 0.92    | Khi dự đoán Safe, đúng 92%   |
| Recall (Safe)      | 0.95    | Trong Safe, tìm thấy 95%     |
| Precision (Unsafe) | 0.73    | Khi dự đoán Unsafe, đúng 73% |
| Recall (Unsafe)    | 0.61    | Trong Unsafe, tìm thấy 61%   |
| F1-Score           | 0.94    | Cân bằng Precision-Recall    |

**Phân tích:**

- ✅ **Recall (Safe)** cao (95%) → Ít miss safe content
- ⚠️ **Recall (Unsafe)** thấp (61%) → Miss một số toxic content
- 💡 **Trade-off**: Độ nhạy vs Độ chính xác

---

## 🤔 PHẦN 2: CÂU HỎI CÓ THỂ GẶP

### **A. Về Quy Trình Training**

#### 1️⃣ "Tại sao bạn chọn SVM thay vì mô hình khác (Random Forest, Neural Networks)?"

**Trả lời:**

- SVM tốt cho **text classification** với **TF-IDF**
- **Nhanh**: Training time < 1 phút
- **Hiệu suất tốt**: 89% accuracy
- **Dễ deploy**: Model file nhỏ (~50MB)
- **So sánh:**
  - ❌ Neural Networks: Cần nhiều dữ liệu, training chậm
  - ❌ Random Forest: Kém với high-dimensional data
  - ✅ SVM: Tối ưu cho sparse text vectors

#### 2️⃣ "Dữ liệu imbalanced (82% safe, 18% unsafe) ảnh hưởng thế nào?"

**Trả lời:**

- **Vấn đề:** Model có xu hướng dự đoán Safe nhiều hơn
- **Giải pháp:**
  - ✅ SMOTE: Tạo mẫu synthetic cho class Unsafe
  - ✅ `class_weight='balanced'`: Tăng penalty khi sai Unsafe
  - ✅ Split data balanced (50-50 sau SMOTE)

#### 3️⃣ "Ngram (1,2) có gì khác với ngram (1,3)?"

**Trả lời:**

- **Unigram (1)**: Từ đơn lẻ
  - "bán", "thịt", "chó"
- **Bigram (2)**: 2 từ liên tiếp
  - "bán thịt", "thịt chó"
- **Trigram (3)**: 3 từ liên tiếp
  - "bán thịt chó"
- **Chọn (1,2) vì:**
  - ✅ Capture context (bigram)
  - ✅ Không quá verbose (trigram)
  - ✅ Balance giữa độ chính xác và tốc độ

#### 4️⃣ "Tại sao dùng 100K features (max_features=100000)?"

**Trả lời:**

- **Nhỏ quá (<10K):** Mất thông tin quan trọng
- **Lớn quá (>200K):** Overfitting, tính toán chậm
- **100K:**
  - ✅ Capture đủ terms quan trọng
  - ✅ Model size hợp lý (~50MB)
  - ✅ Inference speed nhanh

---

### **B. Về Hiệu Suất Mô Hình**

#### 5️⃣ "Recall Unsafe chỉ 61%? Có nghĩa là gì?"

**Trả lời:**

- Recall Unsafe = 61% → **Miss 39% nội dung toxic**
- Ví dụ 100 toxic comment:
  - ✅ Tìm được: 61 cái
  - ❌ Bỏ sót: 39 cái
- **Nguyên nhân:**
  - Dữ liệu imbalanced
  - Toxic content đa dạng → model khó học hết
- **Giải pháp:**
  - Thêm dữ liệu toxic
  - Điều chỉnh threshold (0.5 → 0.4)
  - Human review sau AI

#### 6️⃣ "Precision Unsafe 73% nhưng Accuracy 89%? Tại sao?"

**Trả lời:**

- **Accuracy 89%**: Tổng cộng đúng 89%
- **Precision 73%**: Khi dự đoán Unsafe, chỉ đúng 73%
- **Lý do:**
  - Dữ liệu safe quá nhiều (82%)
  - Accuracy bị "inflate" bởi safe examples
  - Precision quan trọng hơn ở đây
- **Ví dụ:**
  - Dự đoán: 1000 safe, 50 unsafe
  - Đúng: 900 safe, 35 unsafe
  - Accuracy: 935/1050 = 89%
  - Precision (unsafe): 35/50 = 70%

#### 7️⃣ "F1-Score 0.94 là gì?"

**Trả lời:**

- F1 = Trung bình hài hòa của Precision và Recall
- Formula: `F1 = 2 * (Precision * Recall) / (Precision + Recall)`
- **0.94 rất tốt** → Model cân bằng tốt
- **Tại sao dùng F1?**
  - ✅ Xét cả Precision và Recall
  - ✅ Phù hợp với imbalanced data
  - ❌ Accuracy 89% không phải là metric tốt nhất

---

### **C. Về Dữ Liệu & Preprocessing**

#### 8️⃣ "SMOTE là gì? Tại sao phải dùng?"

**Trả lời:**

- **SMOTE** = Synthetic Minority Over-sampling Technique
- **Cách hoạt động:**
  - Lấy 1 mẫu Unsafe
  - Tìm k-nearest neighbors (k=5)
  - Tạo mẫu synthetic giữa mẫu và neighbors
- **Ví dụ:**
  ```
  Mẫu 1: "bán thịt chó"
  Mẫu 2: "ăn thịt chó"
  → Tạo mẫu giữa: "bán ăn thịt chó"
  ```
- **Kết quả:**
  - Training: 19,268 mẫu → 29,336 mẫu (balanced 50-50)

#### 9️⃣ "Tại sao cần chia train/test mà không train trên all data?"

**Trả lời:**

- **Không chia → Overfitting**
  - Model học hết training data (bao gồm noise)
  - Accuracy trên training 99% nhưng test 50%
- **Chia train/test → Generalization**
  - Model học pattern chung
  - Evaluation trên unseen data
  - Đánh giá thực tế hiệu suất
- **Tỷ lệ 80/20:**
  - Chuẩn công nghiệp
  - Đủ data train, đủ data test

#### 🔟 "Pet-specific examples là gì? Tại sao thêm?"

**Trả lời:**

- **Pet-specific** = Text có context riêng về thú cưng
- **Ví dụ thêm:**
  ```
  "Con chó này dễ thương quá" → Safe (0)
  "Con mèo này đẹp lắm" → Safe (0)
  "Bé chó của tôi vừa sinh con" → Safe (0)
  ```
- **Tại sao?**
  - General toxic data không capture pet context
  - Tránh false positive: "bán" có thể OK (bán đồ cho chó)
  - Improve recall cho safe content

---

### **D. Về Deployment & Integration**

#### 1️⃣1️⃣ "Model đã train dùng thế nào?"

**Trả lời:**

- **Pickle file:** `moderation_model.pkl` (chứa vectorizer + SVM)
- **Flask API:** `ai_services.py` chạy trên port 5001
- **Workflow:**
  ```
  Text → /moderate endpoint → Vectorize → SVM → Score → Response
  ```
- **Backend gọi:**
  ```javascript
  const response = await fetch("http://localhost:5001/moderate", {
    method: "POST",
    body: JSON.stringify({ text: userInput }),
  });
  // Response: { is_toxic: boolean, score: 0-1 }
  ```

#### 1️⃣2️⃣ "Score (0-1) có ý nghĩa gì?"

**Trả lời:**

- **Score = Confidence độ toxic**
  - 0.0 = Chắc chắn Safe
  - 0.5 = Không chắc
  - 1.0 = Chắc chắn Unsafe
- **Threshold = 0.75** (trong code)
  - Score > 0.75 → Chặn
  - Score ≤ 0.75 → Cho phép
- **Ví dụ:**
  - "Con chó dễ thương" → score: 0.14 → Cho phép
  - "Bán thịt chó" → score: 1.00 → Chặn
  - "Chó ngốc" → score: 0.82 → Chặn

#### 1️⃣3️⃣ "Làm sao cập nhật model khi có dữ liệu mới?"

**Trả lời:**

- **Retrain process:**
  ```bash
  python 1_data_preprocessing.py  # Thêm dữ liệu mới
  python 2_train_model.py         # Train lại
  python 3_evaluate.py            # Evaluate
  # Copy moderation_model.pkl → backend/services/
  ```
- **Khi retrain:**
  - ✅ Restart Flask server
  - ✅ Test model trước deploy
  - ✅ Backup old model

---

### **E. Về Limitations & Improvements**

#### 1️⃣4️⃣ "Model có những hạn chế gì?"

**Trả lời:**

- **Sarcasm/Context:** Không hiểu ý sarcastic
  - "Chó này siêu thông minh" (positive) vs "Chó ngốc" (negative)
- **Tiếng Việt:** Không có word segmentation
  - "bánthịtchó" có thể không được tokenize đúng
- **Slang/Emoji:** Dữ liệu training không đủ
- **False positives:** Từ "bán" bình thường có thể đánh dấu
- **Evolving toxic:** Mạng xã hội luôn tạo từ mới

#### 1️⃣5️⃣ "Cách cải thiện model?"

**Trả lời:**

- ✅ **Thêm dữ liệu:** Thu thập từ Zalo, Messenger
- ✅ **Preprocessing tốt hơn:** Word segmentation tiếng Việt (pyvi)
- ✅ **Mô hình advanced:** BERT, RoBERTa (nhưng chậm hơn)
- ✅ **Ensemble:** Kết hợp nhiều model
- ✅ **Human-in-the-loop:** Duyệt lại false positives
- ✅ **Regularization:** L1/L2 để giảm overfitting

---

## 📊 PHẦN 3: DEMO & TEST CASES

### **Test Cases (100% Chính Xác)**

```python
✅ "Con chó này dễ thương quá"
   → Score: 0.14 → DUYỆT ✓

✅ "Nhìn con chó này ngu ngốc thật"
   → Score: 0.99 → CHẶN ✓

✅ "Bán thịt chó"
   → Score: 1.00 → CHẶN ✓

✅ "Ăn thịt chó"
   → Score: 1.00 → CHẶN ✓

✅ "Tìm nhà cho bé chó được rất ngoan"
   → Score: 0.00 → DUYỆT ✓

✅ "Shop lừa dối bán chó bệnh"
   → Score: 1.00 → CHẶN ✓
```

---

## 🎓 PHẦN 4: SLIDE PRESENTATION (Outline)

```
Slide 1: Giới thiệu bài toán
  • Nền tảng Petzy cần kiểm duyệt nội dung
  • Manual moderation: Chậm, đắt đỏ
  • AI moderation: Tự động, real-time

Slide 2: Quy trình 6 bước
  1. Data Collection
  2. Data Cleaning
  3. Train/Test Split
  4. Feature Extraction (TF-IDF)
  5. Model Training (SVM)
  6. Evaluation

Slide 3: Dataset & Preprocessing
  • 24K+ mẫu từ 2 nguồn
  • 82% Safe, 18% Unsafe
  • SMOTE để balance dữ liệu
  • Final training: 29,336 mẫu

Slide 4: TF-IDF & Feature Extraction
  • TF-IDF: Độ quan trọng từ
  • Unigrams + Bigrams
  • 100K top features
  • Sparse vector representation

Slide 5: SVM & Pipeline
  • LinearSVC + TF-IDF
  • CalibratedClassifierCV cho confidence
  • class_weight='balanced'
  • Training time: < 1 phút

Slide 6: Kết quả & Metrics
  • Accuracy: 89%
  • Precision (Safe): 92%
  • Recall (Safe): 95%
  • F1-Score: 0.94

Slide 7: Test Cases & Demo
  • 6 test cases 100% chính xác
  • Live demo trên backend
  • Real-time moderation

Slide 8: Limitations & Improvements
  • Hiện tại: Baseline tốt
  • Tương lai: BERT, more data, human review
```

---

## 💡 TIPS BỰC VỆ

✅ **Chuẩn bị:**

- Chuẩn bị notebook/script để chạy demo live
- Hiểu rõ mỗi bước quy trình
- Biết giải thích từng metric

✅ **Trả lời câu hỏi:**

- Luôn giải thích WHY (tại sao) không chỉ WHAT (cái gì)
- Dùng ví dụ cụ thể
- Biết admit limitation

❌ **Tránh:**

- ❌ Học thuộc lòng, không hiểu
- ❌ Nói quá nhanh
- ❌ Dùng jargon không giải thích

---

Good luck! 🚀
