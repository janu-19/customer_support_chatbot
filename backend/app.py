from flask import Flask, request, jsonify
from flask_cors import CORS
from nlp_engine import NLPEngine
import os

app = Flask(__name__)
# Enable CORS for all domains, allowing the frontend to communicate with backend
CORS(app)

# Initialize NLP Engine with the dataset
data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'faq_dataset.csv')
nlp_engine = NLPEngine(data_path)

@app.route('/')
def home():
    return "API is running! Please use the frontend available at http://127.0.0.1:8000"

@app.route('/chat', methods=['POST'])
def chat():
    """
    API Endpoint for the chatbot
    Receives JSON: { "message": "user query here" }
    Returns JSON: { "response": "bot answer", "intent": "detected_intent", "confidence": 0.95 }
    """
    data = request.json
    
    if not data or 'message' not in data:
        return jsonify({"error": "No message provided"}), 400
        
    user_message = data['message']
    
    # Process message through the NLP pipeline
    result = nlp_engine.get_response(user_message)
    
    # Return formatted JSON output
    return jsonify({
        "response": result["response"],
        "intent": result["intent"],
        "confidence": result["confidence"]
    })

if __name__ == '__main__':
    # Run the Flask API server
    print("Starting AI Customer Support Backend API on port 5000...")
    app.run(debug=True, port=5000)
