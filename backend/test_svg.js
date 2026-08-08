require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
const question = "Finding Tangent-Chord Angles: Given a circle with a tangent at point P and a chord PQ, if the radius vector makes an angle, use triangle angle-sum properties (180 degrees) to find the unknown acute angle";
const prompt = `
    You are a math diagram generator for a React application.
    The user asked: "${question}"
    
    DECISION LOGIC:
    1. If it is a BASIC shape (triangle, circle, rectangle), return ONLY a valid JSON object.
       Example JSON format:
       {"shape": "triangle", "base": 6, "height": 4, "steps": "Step 1: Draw base.\\nStep 2: Draw height."}
    
    2. If it is a COMPLEX geometry or graph, return ONLY raw SVG code.
       Example SVG format:
       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">...</svg>
    
    STRICT RULES:
    - Never mix JSON and SVG.
    - Ensure JSON is 100% valid with all closing brackets.
    - Do not use markdown like \`\`\`json or \`\`\`svg. Just output the pure text.
`;
model.generateContent(prompt).then(res => console.log('SUCCESS:', res.response.text())).catch(err => console.error('ERROR:', err));
