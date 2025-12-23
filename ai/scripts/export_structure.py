import os
from pymongo import MongoClient
from docx import Document
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
from bson import ObjectId
from datetime import datetime

# ================= CONFIGURATION =================
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "pet_adoption_db"
OUTPUT_FILE = "Database_Schema_EN.docx"  # File name in English
# ===============================================

def get_readable_type(value):
    """Convert Python types to English technical terms"""
    if isinstance(value, ObjectId): return "ObjectId"
    if isinstance(value, bool): return "Boolean"
    if isinstance(value, int): return "Integer"
    if isinstance(value, float): return "Float"
    if isinstance(value, str): return "String"
    if isinstance(value, datetime): return "Date/Time"
    if isinstance(value, list): return "Array"
    if isinstance(value, dict): return "Object/Embedded"
    if value is None: return "Null"
    return str(type(value).__name__)

def export_schema_to_word():
    try:
        # 1. Connect to DB
        client = MongoClient(MONGO_URI)
        db = client[DB_NAME]
        collections = db.list_collection_names()
        
        # 2. Create Word Document
        doc = Document()
        
        # Report Title
        title = doc.add_heading(f'DATABASE SCHEMA SPECIFICATION: {DB_NAME.upper()}', 0)
        title.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER

        print(f"🔄 Scanning database: {DB_NAME}...")

        # 3. Iterate through Collections
        for col_name in sorted(collections):
            print(f"   -> Processing collection: {col_name}")
            
            # Table Heading
            doc.add_heading(f'Collection: {col_name}', level=1)
            
            # Get the latest document to sample schema
            sample_doc = db[col_name].find_one(sort=[('_id', -1)])

            if not sample_doc:
                doc.add_paragraph("(No data available in this collection)")
                continue

            # Create Table
            table = doc.add_table(rows=1, cols=3)
            table.style = 'Table Grid'
            
            # Table Headers (English)
            hdr_cells = table.rows[0].cells
            hdr_cells[0].text = 'Field Name'
            hdr_cells[1].text = 'Data Type'
            hdr_cells[2].text = 'Description'
            
            # Bold Headers
            for cell in hdr_cells:
                for paragraph in cell.paragraphs:
                    run = paragraph.runs[0] if paragraph.runs else paragraph.add_run()
                    run.font.bold = True

            # Populate Rows
            for key, value in sample_doc.items():
                row_cells = table.add_row().cells
                row_cells[0].text = str(key)
                
                # Determine Type
                data_type = get_readable_type(value)
                
                # Auto-generate English Descriptions
                desc = ""
                if key == '_id':
                    data_type = "ObjectId (PK)"
                    desc = "Primary Key, unique identifier (auto-generated)."
                elif key == 'createdAt':
                    desc = "Timestamp when the record was created."
                elif key == 'updatedAt':
                    desc = "Timestamp when the record was last updated."
                elif key == '__v':
                    desc = "Internal version key (managed by Mongoose)."
                elif key == 'password':
                    desc = "Encrypted (hashed) password string."
                elif key == 'email':
                    desc = "User email address (Unique)."
                elif key == 'role':
                    desc = "User role (e.g., 'Admin', 'User')."
                elif key == 'status':
                    desc = "Current status (e.g., 'Pending', 'Approved')."
                elif key == 'user' or key == 'author' or key == 'postedBy' or key == 'sender' or key == 'recipient':
                    data_type = "ObjectId (Ref)"
                    desc = "Reference ID to the User collection."
                elif key == 'pet':
                    data_type = "ObjectId (Ref)"
                    desc = "Reference ID to the Pets collection."
                elif key == 'isRead':
                    desc = "Flag indicating if the message/notification has been read."
                elif key == 'isActive':
                    desc = "Flag indicating if the account is active."
                
                row_cells[1].text = data_type
                row_cells[2].text = desc

            doc.add_paragraph("\n")

        # 4. Save
        doc.save(OUTPUT_FILE)
        print(f"\n✅ SUCCESS! File saved at: {os.path.abspath(OUTPUT_FILE)}")

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    export_schema_to_word()