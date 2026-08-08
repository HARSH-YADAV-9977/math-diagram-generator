# 📐 AI Math Diagram Generator (Hybrid Architecture)

**🌍 Live Demo:** [https://math-diagram-generator.vercel.app/](https://math-diagram-generator.vercel.app/)

A production-grade React and Node.js application that uses Google's Gemini AI to dynamically generate and render mathematical and geometric diagrams from natural language prompts.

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
- **👨‍🎓 Student Mode (Solution Mode):** The AI calculates the final answer and includes full step-by-step logic alongside the diagram.
*(👉 Add your Teacher vs Student screenshot here: `![Modes](./assets/modes.svg)`)*

---

## 🛡️ Enterprise-Level Error Handling

This application doesn't just crash when things go wrong; it handles edge cases like a Senior SDE system.

### 1. Out-of-Scope Input Guardrails
**Scenario:** User asks *"What is the capital of India?"* or *"Write a poem."*
**How it's handled:** The AI is strictly prompted to bypass drawing logic and return a specific JSON error flag. React intercepts this and displays a graceful fallback:
> ⚠️ *This question does not require a diagram or is out of scope.*

### 2. The Auto-Retry Mechanism (Google Servers Busy)
**Scenario:** Google's Gemini API free tier throws a `503 Service Unavailable` due to high traffic.
**How it's handled (Exponential Backoff):** Instead of showing an error to the user, the Node.js backend silently catches the crash, waits for 2 seconds, and retries the AI request up to 3 times in the background.

### 3. API Key & Quota Limits
**Scenario:** The API key is wrong, expired, or hits a `429 Quota Exceeded` limit.
**How it's handled:** The backend extracts the exact network error and pushes it safely to the frontend UI so the developer knows exactly what failed (e.g., `403 Forbidden`).
*(👉 Add your Error Box screenshot here: `![Errors](./assets/errors.png)`)*

---

## 🚀 Deployment & Operations

### Managing the API Key in Production
You can easily change your Gemini API key even after the app is live! 
Since the backend is deployed on **Render**, you never hardcode keys. 
1. Go to your Render Dashboard -> Your Web Service -> **Environment Variables**.
2. Update the `GEMINI_API_KEY` value.
3. Render will automatically restart your server with the new key!

### Tech Stack
- **Frontend:** React, Vite, HTML5 Canvas API (Deployed on **Vercel**)
- **Backend:** Node.js, Express (Deployed on **Render**)
- **AI Engine:** Google Gemini Flash API

### Run Locally
```bash
# Clone the repository
git clone https://github.com/HARSH-YADAV-9977/math-diagram-generator.git

# Start Backend
cd backend
npm install
# Add GEMINI_API_KEY to backend/.env
npm start

# Start Frontend
cd ../frontend
npm install
npm run dev
```
