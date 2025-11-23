import pandas as pd
import numpy as np
import pickle
from sklearn.svm import LinearSVC
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.calibration import CalibratedClassifierCV

print("⏳ Đang chuẩn bị dữ liệu training (Model SVM N-Grams)...")

# 1. ĐỌC DỮ LIỆU
try:
    # Đọc dữ liệu xã hội
    df_big = pd.read_csv('general_toxic.csv')
    if 'free_text' in df_big.columns: df_big.rename(columns={'free_text': 'text'}, inplace=True)
    if 'label_id' in df_big.columns: df_big.rename(columns={'label_id': 'label'}, inplace=True)

    # Đọc dữ liệu thú cưng
    df_small = pd.read_csv('pet_specific.csv')
    if 'free_text' in df_small.columns: df_small.rename(columns={'free_text': 'text'}, inplace=True)
    
    # Nhân bản dữ liệu thú cưng 100 lần (QUAN TRỌNG)
    df_small = pd.concat([df_small] * 100, ignore_index=True)
    
    # Gộp lại
    df_final = pd.concat([df_big, df_small], ignore_index=True)

except Exception as e:
    print(f"❌ Lỗi đọc file: {e}")
    exit()

# 2. LÀM SẠCH
df_final = df_final.dropna(subset=['label'])
df_final['text'] = df_final['text'].fillna('').astype(str)

def safe_int(x):
    try: return int(float(x))
    except: return 0
df_final['label'] = df_final['label'].apply(safe_int)
df_final['label'] = df_final['label'].apply(lambda x: 1 if x >= 1 else 0) # Gộp nhãn

# Trộn ngẫu nhiên
df_final = df_final.sample(frac=1).reset_index(drop=True)
print(f"✅ Dữ liệu sạch: {len(df_final)} dòng.")

# 3. TRAIN MODEL (SVM + N-GRAMS)
# ngram_range=(1, 2): Đây là CHÌA KHÓA. Nó giúp AI học cả từ đơn ("chó") và từ đôi ("chó điên").
# Giúp nó phân biệt được ngữ cảnh.
print("🧠 Đang train model SVM (Học ngữ cảnh)...")

vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=100000)
# LinearSVC chạy cực nhanh và chính xác cho văn bản
svm = LinearSVC(class_weight='balanced', dual='auto') 
# CalibratedClassifierCV giúp SVM trả về được % điểm số (score)
model = make_pipeline(vectorizer, CalibratedClassifierCV(svm)) 

model.fit(df_final['text'], df_final['label'])

# 4. TEST NHANH
print("\n--- KIỂM TRA ĐỘ THÔNG MINH ---")
test_cases = [
    "Con chó này dễ thương quá",  # Sạch
    "Nhìn mặt con chó này ngu vãi", # Độc hại (Model cũ sẽ sai câu này, model này sẽ đúng)
    "Bán thịt chó", # Độc hại
]
for text in test_cases:
    pred = model.predict([text])[0]
    score = model.predict_proba([text])[0][1]
    print(f"'{text}' -> Score: {score:.2f} -> {'🛑 CHẶN' if pred==1 else '✅ DUYỆT'}")

# 5. LƯU FILE
with open('moderation_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("\n🎉 Đã lưu model vào 'moderation_model.pkl'!")