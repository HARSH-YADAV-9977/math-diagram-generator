# 📐 AI Math Diagram Generator (Hybrid Architecture)

**🌍 Live Demo:** [https://math-diagram-generator.vercel.app/](https://math-diagram-generator.vercel.app/)

A React and Node.js application that uses Google's Gemini AI to generate mathematical and geometric diagrams from natural language prompts.

## 🌟 Core Features & Visual Showcase

This project is built using a **Hybrid AI Rendering Engine**. It dynamically decides how to render the output based on the complexity of the math problem.

### 1. Basic Shapes (Client-Side Canvas)
When the user asks for a simple geometry (e.g., *"Draw a triangle with base 6 and height 4"*), the AI acts as a math engine and returns pure JSON coordinates. Our React frontend reads this JSON and draws it instantly using the HTML5 Canvas API.
* **Benefits:** Zero server processing, instant rendering, highly scalable.
*(👉 Add your Canvas screenshot here: `![Basic Shape](./assets/basic_shape.svg)`)*

### 2. Complex Coordinate Geometry (Raw SVG)
When the user asks for advanced theorems (e.g., *"Tangents drawn to a circle from an external point... "*), the AI mathematically calculates the exact intersecting coordinates using Trigonometry and generates a raw SVG image code.
* **Benefits:** Pixel-perfect curves, angles, and textual variables rendered smoothly.
*(👉 Add your SVG Tangent screenshot here: `![Complex SVG](./assets/complex_svg.svg)`)*

### 3. Role-Based Rendering (Teacher vs Student)
- **👨‍🏫 Teacher Mode (Test Mode):** The AI is instructed to hide the final answer. Unknown values are drawn as variables like `x` or `?`.
- **👨‍🎓 Student Mode (Solution Mode):** The AI returns the diagram and a separate, revealable step-by-step solution.
*(👉 Add your Teacher vs Student screenshot here: `![Modes](./assets/modes.svg)`)*

### 4. Prompt options
- Choose between Gemini 3.5 Flash-Lite and Gemini 3.8 Flash.

---

## 🛡️ Input and output handling

This application doesn't just crash when things go wrong; it handles edge cases like a Senior SDE system.

### 1. Out-of-Scope Input Guardrails
**Scenario:** User asks *"What is the capital of India?"* or *"Write a poem."*
**How it's handled:** The API returns a structured error response, which the UI displays as text.

### 2. Bounded retries for temporary failures
The backend retries temporary rate-limit and server errors up to three times with increasing delays. Other failures are returned without retrying.

### 3. API Key & Quota Limits
**Scenario:** The API key is wrong, expired, or hits a `429 Quota Exceeded` limit.
**How it's handled:** The backend returns a generic error message to the UI and logs the upstream status on the server. API credentials stay on the backend.

Generated SVG is reduced to an allowlist of diagram elements and attributes before display and download. The frontend renders it as an image, and never inserts the model's markup into the page DOM.

---

## 🚀 Deployment & Operations

### Managing the API Key in Production
You can easily change your Gemini API key even after the app is live! 
Since the backend is deployed on **Render**, you never hardcode keys. 
1. Go to your Render Dashboard -> Your Web Service -> **Environment Variables**.
2. Set `GEMINI_API_KEY` and `FRONTEND_ORIGINS` (a comma-separated list of allowed frontend origins).
3. Save the settings so Render restarts the service.

### Tech Stack
- **Frontend:** React, Vite, HTML5 Canvas API (Deployed on **Vercel**)
- **Backend:** Node.js, Express (Deployed on **Render**)
- **AI Engine:** Google Gemini Flash API

### Run Locally
```bash
# Clone your fork
git clone https://github.com/chirag-panjabi/math-diagram-generator.git

# Start Backend
cd backend
npm install
# Create backend/.env with:
# GEMINI_API_KEY=your_gemini_api_key
# FRONTEND_ORIGINS=http://localhost:5173
npm start

# Start Frontend
cd ../frontend
npm install
npm run dev
```

For deployment, set `FRONTEND_ORIGINS` on the backend to the deployed frontend URL. The default allows localhost development and the live demo origin.
