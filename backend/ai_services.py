from flask import Flask, request, jsonify
import pandas as pd
import pickle
import os
import sys
import io

# --- FIX LỖI ENCODING ---
if hasattr(sys.stdout, 'buffer'):
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
    except Exception:
        pass 
# ------------------------

from pymongo import MongoClient
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel

app = Flask(__name__)

# ==========================================
# 1. CẤU HÌNH ĐƯỜNG DẪN TUYỆT ĐỐI (QUAN TRỌNG)
# ==========================================
# Lấy đường dẫn thư mục chứa file code này
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load MongoDB credentials from environment variables only
MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise ValueError("ERROR: MONGO_URI environment variable is not set. Please configure it in .env file.")

DB_NAME = "pet_adoption_db"
COLLECTION_NAME = "pets"

# ==========================================
# TẠO ĐƯỜNG DẪN TỚI FOLDER AI/MODELS
# ==========================================
# AI_MODELS_DIR = backend/../ai/models = pet-adoption-project/ai/models
AI_MODELS_DIR = os.path.join(BASE_DIR, "..", "ai", "models")

# Tạo đường dẫn tuyệt đối tới các file model
RECOMMENDER_MODEL_PATH = os.path.join(AI_MODELS_DIR, "pet_recommender_model.pkl")
MODERATION_MODEL_PATH = os.path.join(AI_MODELS_DIR, "moderation_model.pkl")

# Kết nối MongoDB
try:
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    collection = db[COLLECTION_NAME]
    # print("[OK] Ket noi MongoDB thanh cong!") 
except Exception as e:
    print(f"[ERROR] Loi ket noi MongoDB: {e}")

# ==========================================
# 2. LOGIC MODERATION (KIỂM DUYỆT)
# ==========================================
moderation_model = None

if os.path.exists(MODERATION_MODEL_PATH):
    try:
        with open(MODERATION_MODEL_PATH, 'rb') as f:
            moderation_model = pickle.load(f)
        print(f"[OK] Da load Moderation Model tu: {MODERATION_MODEL_PATH}")
    except Exception as e:
        print(f"[ERROR] File model bi loi: {e}")
else:
    print(f"[WARNING] Khong tim thay file tai: {MODERATION_MODEL_PATH}")
    print("   -> Hay chay lai file '2_train_model.py'!")

@app.route('/moderate', methods=['POST'])
def moderate():
    try:
        # Kiểm tra model đã load chưa
        if not moderation_model:
            print("[ERROR] Moderation model is None (Chua load duoc)")
            return jsonify({"error": "Model not loaded. Check server logs."}), 500

        req_data = request.get_json()
        text = str(req_data.get('text', ''))

        if not text:
            return jsonify({"is_toxic": False, "score": 0.0})

        # Dự đoán
        prediction = moderation_model.predict([text])[0] # 0 hoặc 1
        proba = moderation_model.predict_proba([text])[0] 
        toxic_score = proba[1] 

        # Logic chặn: Nếu AI đoán là 1 HOẶC điểm độc hại > 75%
        is_toxic = (prediction == 1) or (toxic_score > 0.75)

        print(f"[AI CHECK] '{text}' -> Toxic: {is_toxic} (Score: {toxic_score:.2f})")

        return jsonify({
            "is_toxic": bool(is_toxic),
            "score": float(toxic_score)
        })
    except Exception as e:
        print(f"[CRITICAL ERROR] Loi khi kiem duyet: {e}")
        return jsonify({"error": str(e)}), 500

# ==========================================
# 3. LOGIC RECOMMENDER (CÓ BỘ LỌC STATUS)
# ==========================================
global_df = None
global_cosine_sim = None

def refresh_recommender():
    global global_df, global_cosine_sim
    # print("[INFO] Dang train lai model goi y...")
    try:
        # --- THAY ĐỔI Ở ĐÂY: CHỈ LẤY PET ĐƯỢC DUYỆT ---
        # Chỉ lấy những con có status là 'Approved' hoặc 'Available for adoption'
        filter_query = {
            'status': { '$in': ['Approved', 'Available for adoption'] }
        }
        
        # Lấy các trường dữ liệu cần thiết
        projection = {
            '_id': 1, 'name': 1, 'species': 1, 'breed': 1, 
            'sex': 1, 'age': 1, 'neuter': 1, 'description': 1
        }

        cursor = collection.find(filter_query, projection)
        pets_list = list(cursor)
        
        if not pets_list:
            print("[WARNING] Khong co thu cung nao du tieu chuan de goi y.")
            return

        df = pd.DataFrame(pets_list)
        df['_id'] = df['_id'].astype(str)
        
        # Xử lý dữ liệu (như cũ)
        features = ['species', 'breed', 'sex', 'age', 'description']
        for feature in features:
            if feature in df.columns:
                df[feature] = df[feature].fillna('')
            else:
                df[feature] = ''

        if 'neuter' in df.columns:
            df['neuter_str'] = df['neuter'].apply(lambda x: 'neutered' if x is True else 'not_neutered')
        else:
            df['neuter_str'] = ''

        def combine_features(row):
            try:
                return (str(row['species']) + ' ' + str(row['breed']) + ' ' + 
                        str(row['sex']) + ' ' + str(row['age']) + ' ' + 
                        str(row['neuter_str']) + ' ' + str(row['description']))
            except:
                return ""

        df['combined_features'] = df.apply(combine_features, axis=1)

        # Train TF-IDF & Cosine Similarity
        tfidf = TfidfVectorizer(stop_words='english')
        tfidf_matrix = tfidf.fit_transform(df['combined_features'])
        cosine_sim = linear_kernel(tfidf_matrix, tfidf_matrix)
        
        # Cập nhật biến toàn cục
        global_df = df
        global_cosine_sim = cosine_sim
        
        # Lưu file
        with open(RECOMMENDER_MODEL_PATH, 'wb') as f:
            pickle.dump({'df': df, 'cosine_sim': cosine_sim}, f)
            
        print(f"[OK] Recommender updated ({len(df)} pets eligible).")
        
    except Exception as e:
        print(f"[WARNING] Recommender update failed: {e}")

def load_recommender():
    global global_df, global_cosine_sim
    if os.path.exists(RECOMMENDER_MODEL_PATH):
        try:
            with open(RECOMMENDER_MODEL_PATH, 'rb') as f:
                data = pickle.load(f)
                global_df = data['df']
                global_cosine_sim = data['cosine_sim']
            print("[OK] Recommender Model loaded.")
        except:
            refresh_recommender()
    else:
        refresh_recommender()

load_recommender()

@app.route('/recommend', methods=['POST'])
def recommend():
    req_data = request.get_json()
    pet_id = str(req_data.get('pet_id'))
    
    if global_df is None:
        return jsonify({"error": "Model not ready"}), 500

    # Nếu con pet hiện tại không nằm trong danh sách 'Approved' (ví dụ nó là Pending hoặc Adopted)
    # Thì model sẽ không tìm thấy nó để so sánh -> Trả về rỗng.
    if pet_id not in global_df['_id'].values:
        return jsonify({"recommended_ids": []}), 200

    # Tìm vị trí index
    idx = global_df.index[global_df['_id'] == pet_id].tolist()[0]
    
    # Tính điểm tương đồng
    sim_scores = list(enumerate(global_cosine_sim[idx]))
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    
    # Lấy top 6 (bỏ qua chính nó ở vị trí 0)
    sim_scores = sim_scores[1:7] 
    
    pet_indices = [i[0] for i in sim_scores]
    recommended_ids = global_df['_id'].iloc[pet_indices].tolist()
    
    return jsonify({"recommended_ids": recommended_ids})

@app.route('/refresh', methods=['GET'])
def refresh():
    refresh_recommender()
    return jsonify({"message": "Refreshed"})

if __name__ == '__main__':
    app.run(port=5001, debug=True)
