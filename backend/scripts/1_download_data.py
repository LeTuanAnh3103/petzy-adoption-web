import pandas as pd
from datasets import load_dataset

print("⏳ Đang tải dataset ViHSD từ HuggingFace (có thể mất 1-2 phút)...")

try:
    # Tải dataset ViHSD (Vietnamese Hate Speech Detection)
    dataset = load_dataset("sonlam1102/vihsd", split="train")
    df = pd.DataFrame(dataset)

    # Dataset này có 3 nhãn: 0 (Clean), 1 (Offensive), 2 (Hate)
    # Chúng ta gộp 1 và 2 thành 1 (Toxic) để đơn giản hóa
    def clean_label(label):
        return 0 if label == 0 else 1

    df['label'] = df['label_id'].apply(clean_label)
    df['text'] = df['free_text']
    
    # Chỉ lấy 2 cột cần thiết
    final_df = df[['text', 'label']]
    
    # Lưu ra file CSV
    final_df.to_csv('general_toxic.csv', index=False, encoding='utf-8-sig')
    
    print(f"✅ Đã xong! File 'general_toxic.csv' có {len(final_df)} dòng.")

except Exception as e:
    print(f"❌ Lỗi tải dataset: {e}")
    print("Nếu mạng yếu, bạn có thể tìm file csv trên mạng và đặt tên là general_toxic.csv")