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
    
    # Load data
    print(f"⏳ Loading {INPUT_FILE_1.name}...")
    df_general = pd.read_csv(INPUT_FILE_1)
    print(f"✅ Loaded {len(df_general)} rows\n")
    
    print(f"⏳ Loading {INPUT_FILE_2.name}...")
    df_pet = pd.read_csv(INPUT_FILE_2)
    print(f"✅ Loaded {len(df_pet)} rows\n")
    
    print("="*80)
    print("🧹 BƯỚC 2: CLEAN DATA (Làm sạch dữ liệu)")
    print("="*80)
    
    # Merge data
    df = pd.concat([df_general, df_pet], ignore_index=True)
    
    # Rename columns for consistency
    if 'free_text' in df.columns:
        df.rename(columns={'free_text': 'text'}, inplace=True)
    if 'label_id' in df.columns:
        df.rename(columns={'label_id': 'label'}, inplace=True)
    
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


def save_preprocessed_data(df, output_path):
    """Save cleaned data"""
    df.to_csv(output_path, index=False)
    print(f"✅ Saved to {output_path}")
    print(f"   Rows: {len(df)}")
    print(f"   Columns: {df.columns.tolist()}")


if __name__ == '__main__':
    df = load_and_clean_data()
    save_preprocessed_data(df, OUTPUT_FILE)
