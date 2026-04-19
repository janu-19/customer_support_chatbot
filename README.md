# AI Customer Support Chatbot System

An academic project demonstrating the integration of fundamental Natural Language Processing (NLP) techniques to build a smart Customer Support Chatbot.

## 🎯 Project Goal
Create an intelligent chatbot application that understands customer questions and automatically responds using a customized FAQ dataset via semantic analysis and intent abstraction.

## ✨ Features Demonstrated

1. **Text Preprocessing Pipeline:** Leverages `spaCy` to process string queries (Lowercasing, Tokenization, Stop Word Removal, Lemmatization).
2. **Intent Classification & Analysis:** Analyzes the semantic contextual mapping to categorize a user's query into predefined intents securely.
3. **Semantic Similarity Measurement:** Uses the `all-MiniLM-L6-v2` Sentence Transformer to embed unstructured inquiries into vectors and match them against known resolutions using cosine similarity.
4. **Resiliency/Fallback Handling:** Determines structural confidence threshold rates, providing automated conversational fallbacks for unknown requests.

## 📂 Project Structure

```bash
/
├── backend/
│   ├── app.py                  # API controller and Flask route registration
│   ├── nlp_engine.py           # Core NLP pipeline logic (Spacy & Sentence Transformers)
│   └── requirements.txt        # Python dependency specification
├── data/
│   └── faq_dataset.csv         # Structured raw CSV storing queries, intents, and responses
├── frontend/
│   ├── index.html              # Vanilla Web Client Structural File
│   ├── style.css               # Dynamic, glassmorphism Web Client Cascading Stylesheet
│   └── script.js               # Web runtime connecting UI rendering with backend endpoint
└── README.md                   # Core Project Overview documentation
```

## 🛠 Required Technologies

* **Python 3.8+** (for the backend logic runtime)
* `spacy`: Industrial-Strength NLP text preprocessing.
* `sentence-transformers`: Powerful semantic sentence embeddings.
* `Flask` & `flask-cors`: Networking backend application architecture layer.
* **HTML/CSS/JS** via Web Browser. No build system or JS dependencies required!

## 🚀 Installation & Running the Service

### 1. Configure the Backend Application
Open your terminal and direct it into the `backend` directory.

```bash
cd backend
```

Install the specific dependencies.
```bash
pip install -r requirements.txt
```

Launch the Flask backend process. This application initially compiles its models. Thus, initialization typically takes up to ~5-15 seconds.
```bash
python app.py
```
*The server will signal `Starting AI Customer Support Backend API on port 5000...` on completion.*

### 2. Configure the Frontend UI
The UI does not require compilation. Simply navigate to the `frontend/` directory and open `index.html` inside any modern web browser.

Double-click `index.html`, and evaluate!

## 🧪 Workflow Summary
1. User generates string syntax: `"I forgot my password!"` via Chat UI.
2. Form transmits payload `POST /chat` internally mapping. 
3. `NLP_Engine` operates text extraction via Stop Word constraints.
4. Extracted components transform via vector embeddings.
5. Engine identifies dominant Intent map (ex: `password_reset`).
6. Core searches within bounded contextual space identifying most accurate FAQ array.
7. Dispatches resolution and confidence matrices iteratively back cleanly towards GUI implementation.

Ready for demonstration!
