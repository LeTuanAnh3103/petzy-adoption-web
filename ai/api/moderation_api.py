"""
Content Moderation API
Flask REST API cho content moderation system
"""

from flask import Flask, request, jsonify
from pathlib import Path
import sys
import pickle

# Add parent to path
sys.path.insert(0, str(Path(__file__).parent.parent / 'scripts'))
from utils import classify_text

app = Flask(__name__)

# Load model
MODELS_DIR = Path(__file__).parent.parent / 'models'
MODEL_PATH = MODELS_DIR / 'moderation_model.pkl'

try:
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    print(f"✅ Model loaded from {MODEL_PATH}")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None
    })


@app.route('/moderate', methods=['POST'])
def moderate():
    """
    Classify text as Safe or Unsafe
    
    Request body:
    {
        "text": "String to moderate"
    }
    
    Response:
    {
        "text": "...",
        "prediction": 0 or 1,
        "score": 0.0-1.0,
        "label": "DUYỆT" or "CHẶN",
        "confidence": 0.0-1.0
    }
    """
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        data = request.get_json()
        text = data.get('text', '').strip()
        
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        
        result = classify_text(model, text)
        
        return jsonify(result), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/moderate/batch', methods=['POST'])
def moderate_batch():
    """
    Classify multiple texts
    
    Request body:
    {
        "texts": ["text1", "text2", ...]
    }
    
    Response:
    {
        "results": [
            {"text": "...", "prediction": 0, ...},
            ...
        ]
    }
    """
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        data = request.get_json()
        texts = data.get('texts', [])
        
        if not texts or not isinstance(texts, list):
            return jsonify({'error': 'texts array is required'}), 400
        
        results = []
        for text in texts:
            result = classify_text(model, str(text).strip())
            results.append(result)
        
        return jsonify({'results': results}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/info', methods=['GET'])
def info():
    """Get model information"""
    return jsonify({
        'name': 'Petzy Content Moderation Model',
        'version': '1.0',
        'accuracy': 0.89,
        'test_cases_accuracy': '100% (6/6)',
        'unsafe_categories': [
            'Bán/ăn thịt chó mèo',
            'Lừa đảo/bán hàng fake',
            'Ngôn ngữ tục tĩu',
            'Bạo hành động vật'
        ],
        'endpoints': [
            'GET /health',
            'POST /moderate',
            'POST /moderate/batch',
            'GET /info'
        ]
    })


if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
