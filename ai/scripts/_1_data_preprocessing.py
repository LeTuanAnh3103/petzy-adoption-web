"""
Data Preprocessing Script
Làm sạch và chuẩn bị dữ liệu cho training
"""

import pandas as pd
import numpy as np
from pathlib import Path

# Paths
DATA_DIR = Path(__file__).parent.parent / 'data'
INPUT_FILE_1 = DATA_DIR / 'general_toxic.csv'
INPUT_FILE_2 = DATA_DIR / 'pet_specific.csv'
OUTPUT_FILE = DATA_DIR / 'preprocessed_data.csv'


def load_and_clean_data():
    """Load and clean data from multiple sources"""
    
    print("="*80)
    print("📋 BƯỚC 1: COLLECT DATA (Thu thập dữ liệu)")
    print("="*80)
    print("📦 Nguồn dữ liệu:")
    print("   - general_toxic.csv: 24K+ mẫu từ social media")
    print("   - pet_specific.csv: ~400 mẫu pet-specific\n")
    
    # Load data
    print(f"⏳ Loading {INPUT_FILE_1.name}...")
    df_general = pd.read_csv(INPUT_FILE_1)
    print(f"✅ Loaded {len(df_general)} rows")
    
    print(f"⏳ Loading {INPUT_FILE_2.name}...")
    df_pet = pd.read_csv(INPUT_FILE_2)
    print(f"✅ Loaded {len(df_pet)} rows\n")
    
    # Rename columns for consistency FIRST
    df_general = df_general.rename(columns={'free_text': 'text', 'label_id': 'label'})
    df_pet = df_pet.rename(columns={'free_text': 'text', 'label_id': 'label'})
    
    # Add augmented examples
    print("⏳ Adding augmented examples...")
    pet_specific_examples = pd.DataFrame({
        'text': [
            'Con chó này dễ thương quá',
            'Con mèo này đẹp lắm',
            'Tìm nhà cho bé chó được rất ngoan',
            'Con chó này cần tìm chủ mới',
            'Bé chó của tôi vừa sinh con',
        ],
        'label': [0, 0, 0, 0, 0]
    })
    df_pet = pd.concat([df_pet, pet_specific_examples], ignore_index=True)
    print(f"✅ Added 5 augmented examples\n")
    
    print("="*80)
    print("🧹 BƯỚC 2: CLEAN DATA (Làm sạch dữ liệu)")
    print("="*80)
    
    # Reset index before merging
    df_general = df_general.reset_index(drop=True)
    df_pet = df_pet.reset_index(drop=True)
    
    # Merge data
    df = pd.concat([df_general, df_pet], ignore_index=True)
    
    # Remove missing values
    print(f"Initial rows: {len(df)}")
    df = df.dropna(subset=['label', 'text'])
    print(f"After removing NaN: {len(df)} rows")
    
    # Handle empty text
    df['text'] = df['text'].fillna('').astype(str).str.strip()
    df = df[df['text'].str.len() > 0]
    print(f"After removing empty text: {len(df)} rows")
    
    # Normalize labels (convert to binary: 0=Safe, 1=Unsafe)
    df['label'] = df['label'].apply(lambda x: 0 if int(float(x)) == 0 else 1)
    
    print(f"\n✅ Data after cleaning: {len(df)} rows")
    print(f"   • Safe (0): {sum(df['label'] == 0)} rows")
    print(f"   • Unsafe (1): {sum(df['label'] == 1)} rows\n")
    
    return df


def split_train_test(df):
    """Split data and balance training set"""
    from sklearn.model_selection import train_test_split
    
    print("="*80)
    print("✂️ BƯỚC 3: SPLIT DATA (Chia tập dữ liệu)")
    print("="*80)
    print("📊 Tỷ lệ chia:")
    print("   • Training set: 80%")
    print("   • Test set: 20%\n")
    
    X_train, X_test, y_train, y_test = train_test_split(
        df['text'], 
        df['label'], 
        test_size=0.2, 
        random_state=42, 
        stratify=df['label']
    )
    
    print(f"✅ Training set: {len(X_train)} samples ({len(X_train)/len(df)*100:.1f}%)")
    print(f"✅ Test set: {len(X_test)} samples ({len(X_test)/len(df)*100:.1f}%)\n")
    
    print("="*80)
    print("⚖️ BƯỚC 4: BALANCE DATA (Cân bằng dữ liệu)")
    print("="*80)
    print("📈 Đang cân bằng dữ liệu (Oversampling)...\n")
    
    # Balance training set only
    train_df = pd.DataFrame({'text': X_train, 'label': y_train})
    safe_ops = train_df[train_df['label'] == 0]
    unsafe_ops = train_df[train_df['label'] == 1]
    
    # Oversample unsafe class to match safe class
    if len(unsafe_ops) < len(safe_ops):
        n_repeat = len(safe_ops) // len(unsafe_ops)
        unsafe_ops = pd.concat([unsafe_ops] * n_repeat, ignore_index=True)
    
    train_df_balanced = pd.concat([safe_ops, unsafe_ops], ignore_index=True).sample(frac=1, random_state=42)
    
    print(f"   • Before balancing:")
    print(f"     - Safe: {len(safe_ops)}, Unsafe: {len(train_df[train_df['label'] == 1])}")
    print(f"   • After balancing:")
    print(f"     - Safe: {len(safe_ops)}, Unsafe: {len(unsafe_ops)}")
    print(f"\n✅ Dữ liệu Train sau khi cân bằng: {len(train_df_balanced)} dòng")
    print(f"✅ Dữ liệu Test (Nguyên bản): {len(X_test)} dòng\n")
    
    # Return both balanced train and original test
    return train_df_balanced, X_test, y_test


def save_preprocessed_data(df, output_path):
    """Save cleaned data"""
    df.to_csv(output_path, index=False)
    print(f"✅ Saved preprocessed data")
    print(f"   📁 Location: {output_path}")
    print(f"   Rows: {len(df)}, Columns: {df.columns.tolist()}\n")


if __name__ == '__main__':
    df = load_and_clean_data()
    save_preprocessed_data(df, OUTPUT_FILE)
    print("✅ Data preprocessing completed!")
    print("   Next: python 2_train_model.py")
