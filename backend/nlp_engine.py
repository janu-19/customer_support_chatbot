import pandas as pd
import spacy
from sentence_transformers import SentenceTransformer, util
import os

# Download spacy model if not exists
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Downloading spacy model 'en_core_web_sm'...")
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

print("Loading Sentence Transformer model... This may take a moment.")
model = SentenceTransformer('all-MiniLM-L6-v2')

class NLPEngine:
    def __init__(self, data_path):
        self.df = pd.read_csv(data_path)
        
        # Structure the knowledge base by intent
        self.knowledge_base = {}
        print("Precomputing embeddings for FAQ dataset...")
        
        for index, row in self.df.iterrows():
            intent = row['intent']
            if intent not in self.knowledge_base:
                self.knowledge_base[intent] = []
            
            # Preprocess the question and encode it
            processed_question = self.preprocess_text(row['question'])
            embedding = model.encode(processed_question, convert_to_tensor=True)
            
            self.knowledge_base[intent].append({
                'question': row['question'],
                'answer': row['answer'],
                'embedding': embedding
            })
            
        print("NLP Engine initialized and ready.")

    def preprocess_text(self, text):
        """
        Text preprocessing demonstrating core NLP concepts:
        Lowercase, Tokenization, Stop words removal, Lemmatization
        """
        text = str(text).lower()
        doc = nlp(text)
        
        # Extract lemmas, ignore punctuation and stop words
        tokens = [token.lemma_ for token in doc if not token.is_stop and not token.is_punct and token.text.strip()]
        
        # Fallback to original text if preprocessing strips everything (e.g. short queries like "hi")
        if not tokens:
            return text
        
        return " ".join(tokens)

    def detect_intent(self, query_embedding):
        """
        Detect intent by finding the intent category with the highest semantic similarity
        """
        best_intent = None
        best_intent_score = -1
        
        for intent, items in self.knowledge_base.items():
            for item in items:
                score = util.cos_sim(query_embedding, item['embedding'])[0].item()
                if score > best_intent_score:
                    best_intent_score = score
                    best_intent = intent
                    
        # Apply confidence threshold for intent detection
        if best_intent_score < 0.4:
            return "unknown", best_intent_score
            
        return best_intent, best_intent_score

    def get_response(self, user_query):
        """
        Main pipeline: User Query -> Preprocess -> Intent -> Matching -> Response
        """
        # 1. Text preprocessing
        processed_query = self.preprocess_text(user_query)
        query_embedding = model.encode(processed_query, convert_to_tensor=True)
        
        # 2. Intent detection
        detected_intent, intent_confidence = self.detect_intent(query_embedding)
        
        # Low Confidence Handling
        if detected_intent == "unknown" or intent_confidence < 0.4:
            return {
                "response": "Sorry, I could not understand your question. Please contact support.",
                "intent": "unknown",
                "confidence": round(float(intent_confidence), 4)
            }
            
        # 3. FAQ Matching (Search within the detected intent constraints)
        best_answer = None
        best_score = -1
        
        for item in self.knowledge_base[detected_intent]:
            score = util.cos_sim(query_embedding, item['embedding'])[0].item()
            if score > best_score:
                best_score = score
                best_answer = item['answer']
                
        # 4. Bot Response Formulated
        return {
            "response": best_answer,
            "intent": detected_intent,
            "confidence": round(float(best_score), 4)
        }
