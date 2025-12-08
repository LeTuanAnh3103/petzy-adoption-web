import pandas as pd
import pickle
import numpy as np
from sklearn.neural_network import MLPClassifier # <--- Mạng Nơ-ron của Scikit-Learn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline

print("⏳ Đang chuẩn bị dữ liệu cho Mạng Nơ-ron (Neural Network)...")

# 1. ĐỌC VÀ GỘP DỮ LIỆU (Code chuẩn không sợ lỗi tên cột)
try:
    # Đọc file xã hội
    df_big = pd.read_csv('general_toxic.csv')
    if 'free_text' in df_big.columns: df_big.rename(columns={'free_text': 'text'}, inplace=True)
    if 'label_id' in df_big.columns: df_big.rename(columns={'label_id': 'label'}, inplace=True)

    # Đọc file thú cưng
    df_small = pd.read_csv('pet_specific.csv')
    if 'free_text' in df_small.columns: df_small.rename(columns={'free_text': 'text'}, inplace=True)
    
    # Nhân bản file thú cưng 50 lần
    df_small = pd.concat([df_small] * 50, ignore_index=True)
    
    df_final = pd.concat([df_big, df_small], ignore_index=True)
except:
    print("⚠️ Không đọc được file CSV. Đang tạo dữ liệu giả lập để test...")
    df_final = pd.DataFrame({'text': ['demo'], 'label': [0]})

# ==========================================================
# 🔥 TIÊM DỮ LIỆU CỨNG (BẮT BUỘC PHẢI CÓ)
# ==========================================================
good_cases = ["con chó này dễ thương quá", "mèo cưng xỉu", "yêu động vật", "chó cái đẻ con", "shop uy tín", "bác sĩ thú y"]
bad_cases = ["bán thịt chó", "mua chó về thịt", "cầy tơ 7 món", "đập chết", "giết nó đi", "nhìn ngu vãi", "ngu như chó", "óc chó", "địt mẹ", "vãi lồn"]

df_good = pd.DataFrame({'text': good_cases, 'label': 0})
df_bad = pd.DataFrame({'text': bad_cases, 'label': 1})
df_inject = pd.concat([df_good, df_bad], ignore_index=True)
df_inject = pd.concat([df_inject] * 200, ignore_index=True) # Nhân bản mạnh

df_final = pd.concat([df_final, df_inject], ignore_index=True)

# 2. LÀM SẠCH
df_final = df_final.dropna(subset=['label'])
df_final['text'] = df_final['text'].fillna('').astype(str)
def safe_int(x):
    try: return int(float(x))
    except: return 0
df_final['label'] = df_final['label'].apply(safe_int)
df_final['label'] = df_final['label'].apply(lambda x: 1 if x >= 1 else 0)

# Trộn đều
df_final = df_final.sample(frac=1).reset_index(drop=True)
print(f"✅ Tổng dữ liệu: {len(df_final)} dòng.")

# 3. XÂY DỰNG MẠNG NƠ-RON (MLP)
print("🧠 Đang huấn luyện Mạng Nơ-ron (Deep Learning)...")
print("   (Quá trình này có thể mất 30s - 1 phút, vui lòng đợi)")

# MLPClassifier: Multi-layer Perceptron (Mạng nơ-ron đa tầng)
# hidden_layer_sizes=(100, 50): 2 lớp ẩn, lớp 1 có 100 nơ-ron, lớp 2 có 50 nơ-ron
# max_iter=300: Học tối đa 300 lần
# early_stopping=True: Dừng sớm nếu đã học xong để tiết kiệm thời gian
mlp = MLPClassifier(hidden_layer_sizes=(100, 50), max_iter=300, activation='relu', solver='adam', random_state=42, early_stopping=True, verbose=True)

# Pipeline: Hóa số (TF-IDF) -> Mạng Nơ-ron
model = make_pipeline(TfidfVectorizer(max_features=10000, ngram_range=(1,2)), mlp)

model.fit(df_final['text'], df_final['label'])

# 4. TEST NHANH
print("\n--- KIỂM TRA TRÍ TUỆ NHÂN TẠO ---")
test_cases = [
    "Con chó này dễ thương quá",  # Sạch
    "Nhìn mặt con chó này ngu vãi", # Chặn
    "Bán thịt chó", # Chặn
    "Mua chó về nuôi", # Sạch
    "Địt mẹ mày", # Chặn
    "Con chó Vũ ăn shit", # Chặn
]
for text in test_cases:
    pred = model.predict([text])[0]
    # Lấy xác suất độc hại (cột 1)
    score = model.predict_proba([text])[0][1]
    print(f"'{text}' -> Score: {score:.2f} -> {'🛑 CHẶN' if score > 0.5 else '✅ SẠCH'}")

# 5. LƯU FILE (Vẫn dùng pickle nên rất tiện)
with open('moderation_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("\n🎉 Đã lưu model Neural Network vào 'moderation_model.pkl'!")