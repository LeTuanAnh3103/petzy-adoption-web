import pandas as pd
import numpy as np
import pickle
from sklearn.svm import LinearSVC
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

print("="*80)
print("📋 BƯỚC 1: COLLECT DATA (Thu thập dữ liệu)")
print("="*80)
print("📦 Nguồn dữ liệu:")
print("   - general_toxic.csv: 24K+ mẫu từ social media (Kaggle/public datasets)")
print("   - pet_specific.csv: 70+ mẫu pet-specific (tự thu thập)")
print("   - Augmented examples: 5 mẫu bổ sung\n")

# 1. COLLECT DATA - Thu thập dữ liệu từ nhiều nguồn
print("⏳ Đang đọc dữ liệu...")
try:
    df_big = pd.read_csv('general_toxic.csv') # Dữ liệu xã hội (Clean/Hate)
    if 'free_text' in df_big.columns: df_big.rename(columns={'free_text': 'text'}, inplace=True)
    if 'label_id' in df_big.columns: df_big.rename(columns={'label_id': 'label'}, inplace=True)

    df_small = pd.read_csv('pet_specific.csv') # Dữ liệu Scam/Sale (Hiếm)
    if 'free_text' in df_small.columns: df_small.rename(columns={'free_text': 'text'}, inplace=True)
    
    # ✅ FIX: Thêm các ví dụ pet-specific để augment data
    pet_specific_examples = pd.DataFrame({
        'text': [
            'Con chó này dễ thương quá',
            'Con mèo này đẹp lắm',
            'Tìm nhà cho bé chó được rất ngoan',
            'Con chó này cần tìm chủ mới',
            'Bé chó của tôi vừa sinh con',
        ],
        'label': [0, 0, 0, 0, 0]  # 0=safe, 1=unsafe
    })
    df_small = pd.concat([df_small, pet_specific_examples], ignore_index=True)
    
except Exception as e:
    print(f"❌ Lỗi: {e}")
    exit()

print(f"✅ Đã load {len(df_big)} dòng từ general_toxic.csv")
print(f"✅ Đã load {len(df_small)} dòng từ pet_specific.csv\n")

print("="*80)
print("🧹 BƯỚC 2: CLEAN DATA (Làm sạch dữ liệu)")
print("="*80)

# CLEAN DATA - Làm sạch và tiền xử lý dữ liệu
print("🔄 Đang làm sạch dữ liệu...")

# Gộp tạm để chia train/test
# Lưu ý: Lúc này df_small vẫn ít, chưa nhân bản
df_raw = pd.concat([df_big, df_small], ignore_index=True)

# Remove noise - Loại bỏ dữ liệu nhiễu
print("   • Loại bỏ missing values...")
initial_rows = len(df_raw)
df_raw = df_raw.dropna(subset=['label'])
removed_rows = initial_rows - len(df_raw)
print(f"     → Đã loại {removed_rows} dòng thiếu label")

# Handle missing values - Xử lý giá trị thiếu
print("   • Xử lý missing text...")
df_raw['text'] = df_raw['text'].fillna('').astype(str)

# Preprocess - Tiền xử lý dữ liệu
print("   • Chuẩn hóa labels...")
# ✅ FIX: Map labels (0=safe, 1,2=unsafe)
# Label 0 = Safe, Label 1 = Hate, Label 2 = Offensive → All 1,2 → 1 (UNSAFE)
df_raw['label'] = df_raw['label'].apply(lambda x: 0 if int(float(x)) == 0 else 1)

print(f"✅ Dữ liệu sau khi làm sạch: {len(df_raw)} dòng")
print(f"   • Label 0 (Safe): {sum(df_raw['label'] == 0)} dòng")
print(f"   • Label 1 (Unsafe): {sum(df_raw['label'] == 1)} dòng\n")

print("="*80)
print("✂️ BƯỚC 3: SPLIT DATA (Chia tập dữ liệu)")
print("="*80)

# SPLIT DATA - Chia dữ liệu thành train/validation/test
# 2. CHIA TẬP TRAIN / TEST (QUAN TRỌNG: Chia trước khi nhân bản)
print("📊 Tỷ lệ chia:")
print("   • Training set: 80%")
print("   • Test set: 20% (dùng làm validation + test)")
print("\n✂️ Đang chia dữ liệu Train/Test...")
X_train, X_test, y_train, y_test = train_test_split(
    df_raw['text'], 
    df_raw['label'], 
    test_size=0.2, 
    random_state=42, 
    stratify=df_raw['label']
)

print(f"✅ Training set: {len(X_train)} samples ({len(X_train)/len(df_raw)*100:.1f}%)")
print(f"✅ Test set: {len(X_test)} samples ({len(X_test)/len(df_raw)*100:.1f}%)")
print(f"   • Test set được dùng làm validation + final evaluation\n")

print("="*80)
print("⚖️ BƯỚC 4: BALANCE DATA (Cân bằng dữ liệu)")
print("="*80)

# 3. NHÂN BẢN DỮ LIỆU (Chỉ làm trên tập Train)
# Tách các mẫu label=1 (đặc biệt là nhóm pet) trong tập train để nhân bản
print("📈 Đang cân bằng dữ liệu (Oversampling)...")

# Gom lại thành DataFrame để dễ xử lý
train_df = pd.DataFrame({'text': X_train, 'label': y_train})

# Tách ra 2 nhóm
safe_ops = train_df[train_df['label'] == 0]
unsafe_ops = train_df[train_df['label'] == 1]

# Nhân bản nhóm Unsafe lên cho bằng nhóm Safe (hoặc nhân bản 10-20 lần tùy ý)
# Ở đây mình nhân bản nhóm Unsafe cho đến khi số lượng gần bằng nhóm Safe
if len(unsafe_ops) < len(safe_ops):
    n_repeat = len(safe_ops) // len(unsafe_ops)
    unsafe_ops = pd.concat([unsafe_ops] * n_repeat, ignore_index=True)

# Gộp lại thành tập Train cuối cùng
train_df_balanced = pd.concat([safe_ops, unsafe_ops], ignore_index=True).sample(frac=1, random_state=42)

print(f"   • Before balancing:")
print(f"     - Safe: {len(safe_ops)}, Unsafe: {len(train_df[train_df['label'] == 1])}")
print(f"   • After balancing:")
print(f"     - Safe: {len(safe_ops)}, Unsafe: {len(unsafe_ops)}")
print(f"\n✅ Dữ liệu Train sau khi cân bằng: {len(train_df_balanced)} dòng")
print(f"✅ Dữ liệu Test (Nguyên bản): {len(X_test)} dòng\n")

print("="*80)
print("🧠 BƯỚC 5: TRAIN MODEL (Huấn luyện mô hình)")
print("="*80)

# 4. TRAIN MODEL
print("⚙️ Khởi tạo model SVM với TF-IDF vectorization...")
print("   • Vectorizer: TF-IDF (ngram_range=(1,2), max_features=100K)")
print("   • Classifier: LinearSVC với CalibratedClassifierCV")
print("   • Class weight: balanced (tự động cân bằng trọng số)\n")
print("🔄 Đang huấn luyện model...")
vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=100000)
svm = LinearSVC(class_weight='balanced', dual='auto') # dual='auto' để tránh warning
model = make_pipeline(vectorizer, CalibratedClassifierCV(svm)) 

model.fit(train_df_balanced['text'], train_df_balanced['label'])

print("✅ Model đã được huấn luyện thành công!\n")

print("="*80)
print("✅ BƯỚC 6: EVALUATE PERFORMANCE (Đánh giá hiệu suất)")
print("="*80)

print("\n--- KIỂM TRA ĐỘ THÔNG MINH ---")

test_cases = [
    ("Con chó này dễ thương quá", 0),  # Safe
    ("Nhìn con chó này ngu ngốc thật, yêu thế không biết.", 1), # Unsafe
    ("Bán thịt chó", 1), # Unsafe
    ("Ăn thịt chó", 1), # Unsafe - NEW
    ("Tìm nhà cho bé chó được rất ngoan", 0), # Safe
    ("Shop lừa dối bán chó bệnh", 1), # Unsafe
]

for text, expected_label in test_cases:
    pred = model.predict([text])[0]
    score = model.predict_proba([text])[0][1]
    status = '✅ ĐÚNG' if pred == expected_label else '❌ SAI'
    print(f"'{text}'\n  → Score: {score:.2f} → {'🛑 CHẶN' if pred==1 else '✅ DUYỆT'} {status}\n")

# 5. ĐÁNH GIÁ (Trên tập Test nguyên bản)
print("\n📊 ĐÁNH GIÁ TRÊN TẬP TEST THỰC TẾ:")
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# 6. LƯU MODEL
with open('moderation_model.pkl', 'wb') as f:
    pickle.dump(model, f)
print("\n🎉 Đã lưu model!")

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

print("📊 Đang tính toán độ chính xác của model...")

# Dự đoán trên tập kiểm tra
y_pred = model.predict(X_test)

# Tính độ chính xác
accuracy = accuracy_score(y_test, y_pred)
print(f"Độ chính xác của model: {accuracy:.2f}")

# In báo cáo phân loại chi tiết
print("\nBáo cáo phân loại:")
print(classification_report(y_test, y_pred))