# Data Directory

## Dữ liệu Huấn luyện

### general_toxic.csv

- **Kích thước**: 24,081 dòng
- **Nguồn**: Kaggle / Public datasets (Vietnamese social media)
- **Cột**: `free_text`, `label_id` (0=Safe, 1=Hate, 2=Offensive)
- **Phân bố**: Safe 19,886 | Hate 1,606 | Offensive 2,556

### pet_specific.csv

- **Kích thước**: 81 dòng
- **Nguồn**: Thu thập riêng (pet adoption specific)
- **Cột**: `free_text`, `label_id` (0=Safe, 1=Unsafe)
- **Phân bố**: Safe 38 | Unsafe 43
- **Ví dụ unsafe**: "Bán thịt chó", "Shop lừa đảo bán chó bệnh"

### preprocessed_data.csv

- Dữ liệu sau khi Clean & Preprocess
- Được tạo bởi `scripts/1_data_preprocessing.py`

## Notes

- Tất cả file CSV sử dụng encoding UTF-8
- Delimiter: `,` (comma)
- Dữ liệu gốc không remove duplicates để giữ nguyên bản
