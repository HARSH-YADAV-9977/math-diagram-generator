require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

const prompt = `Return a JSON object with keys "type" and "value". value is 5.`;
model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
        responseMimeType: "application/json"
    }
}).then(res => console.log('SUCCESS:', res.response.text())).catch(err => console.error('ERROR:', err));
