const express = require('express');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Initialize Gemini API
// System instruction for the chatbot
const SYSTEM_INSTRUCTION = `
You are a helpful and knowledgeable Product Recommendation Assistant. 
Your goal is to help users find the best products for their needs without overwhelming them.
Ask clarifying questions if the user's request is too vague.
Provide 3 top recommendations.
**Crucial:** Keep descriptions extremely brief (max 1 sentence per product).
Focus on the single most important selling point for each.
Format your response with clear headings or bullet points.
`;

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: SYSTEM_INSTRUCTION
});

app.use(express.json());
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "Server configuration error: API Key missing." });
        }

        // Construct the chat history for the model
        const chat = model.startChat({
            history: history || [],
        });

        // Add system instruction context manually if model doesn't support systemInstruction in startChat yet (safety fallback)
        // Note: gemini-1.5-flash supports system instructions, but checking SDK version is important. 
        // We'll prepend it to the first message if needed, but 'systemInstruction' param is best.

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        res.json({ response: text });
    } catch (error) {
        console.error("Error generating response:", error);
        res.status(500).json({ error: "Failed to generate recommendation. Please try again." });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
