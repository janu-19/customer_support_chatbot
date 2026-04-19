document.addEventListener('DOMContentLoaded', () => {
    // Select essential DOM elements
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const themeBtn = document.getElementById('theme-btn');
    const clearBtn = document.getElementById('clear-btn');
    
    // Server API Endpoints
    const API_URL = 'http://127.0.0.1:5000/chat';

    // Theme Toggle Functionality
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        document.body.setAttribute('data-theme', currentTheme);
        updateThemeIcon(currentTheme);
    }

    themeBtn.addEventListener('click', () => {
        const theme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateThemeIcon(theme);
    });

    function updateThemeIcon(theme) {
        themeBtn.innerHTML = theme === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    }

    // Clear Chat Logic
    clearBtn.addEventListener('click', () => {
        chatBox.innerHTML = `
            <div class="message bot-message">
                <div class="avatar"><i class="fa-solid fa-robot"></i></div>
                <div class="message-content">
                    <p>Hello! I am your AI Support Assistant. Chat history has been cleared.</p>
                </div>
            </div>
        `;
    });

    // Send Message Events
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    async function sendMessage() {
        const text = userInput.value.trim();
        if (!text) return;

        // 1. Immediately echo user's message
        appendMessage(text, 'user');
        userInput.value = '';

        // 2. Show typing indicator to simulate processing constraint
        const typingId = showTypingIndicator();

        try {
            // 3. Dispatch POST request to Flask backend API
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: text }) // JSON encoded query
            });

            if (!response.ok) throw new Error('Failed connecting to backend.');

            const data = await response.json();
            
            // Artificial delay to make bot feel more conversational
            setTimeout(() => {
                removeTypingIndicator(typingId);
                // 4. Render response on UI, embedding NLP metadata tags
                appendMessage(data.response, 'bot', data.intent, data.confidence);
            }, 500);
            
        } catch (error) {
            console.error('Error in send procedure:', error);
            removeTypingIndicator(typingId);
            appendMessage("Sorry, the backend server is not responding. Ensure Flask API is running.", 'bot');
        }
    }

    // Dynamic UI component rendering logic
    function appendMessage(text, sender, intent = null, confidence = null) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}-message`;
        
        // Escape standard text components
        let contentHtml = `<p>${escapeHTML(text)}</p>`;
        
        // If message originates from the NLP backend, attach transparent insight metadata
        if (intent && sender === 'bot') {
            contentHtml += `<span class="metadata">Detected Intent: <strong>${intent}</strong><br>Confidence Score: ${(confidence * 100).toFixed(1)}%</span>`;
        }

        if (sender === 'bot') {
            msgDiv.innerHTML = `
                <div class="avatar"><i class="fa-solid fa-robot"></i></div>
                <div class="message-content">${contentHtml}</div>
            `;
        } else {
            msgDiv.innerHTML = `
                <div class="message-content">${contentHtml}</div>
            `;
        }

        chatBox.appendChild(msgDiv);
        scrollChatToBottom();
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message bot-message';
        msgDiv.id = id;
        
        msgDiv.innerHTML = `
            <div class="avatar"><i class="fa-solid fa-robot"></i></div>
            <div class="message-content typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        `;
        
        chatBox.appendChild(msgDiv);
        scrollChatToBottom();
        return id;
    }

    function removeTypingIndicator(id) {
        const indicator = document.getElementById(id);
        if (indicator) {
            indicator.remove();
        }
    }

    function scrollChatToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Basic inner HTML encasing utility against basic injection behaviors.
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
