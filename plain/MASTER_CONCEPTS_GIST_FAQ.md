# 🚀 5-MINUTE SDE INTERVIEW CHEAT SHEET
*(Math Diagram Generator Project)*

Agar time nahi hai aur seedha interview me ghusna hai, toh sirf ye 5 Points aur unke Keywords yaad karke chala ja. Interviewer inhi words par impress hoga.

---

### 1. The Architecture (Kaise kaam karta hai?)
* **Keyword to use:** "Hybrid Client-Side Rendering Engine"
* **Desi Bhasha:** "AI se answer lete hain, agar simple hai toh JSON laate hain, complex hai toh SVG."
* **Interviewer ke saamne:** *"Sir, to save server resources, I offloaded the rendering to the client (Browser). My backend only acts as a bridge. For simple geometries, it returns JSON and React HTML5 Canvas draws it locally. For complex geometries, it returns raw SVG code which React injects safely."*

### 2. Google AI Errors (Load Issue kaise solve kiya?)
* **Keyword to use:** "Exponential Backoff & Auto-Retry Mechanism"
* **Desi Bhasha:** "Jab Google API down ho, toh app crash hone ki jagah 3 baar 2-2 second ruk kar khud dobara try karegi."
* **Interviewer ke saamne:** *"When dealing with 3rd-party APIs, HTTP 503 (Overload) is common. Instead of failing immediately, I implemented an Exponential Backoff loop in Node.js. It intercepts the error, waits 2 seconds, and retries the AI request silently up to 3 times, ensuring a seamless UX."*

### 3. Out of Scope Inputs (Faltu questions block karna)
* **Keyword to use:** "AI Guardrails & Input Validation"
* **Desi Bhasha:** "Agar koi History ka sawaal puchega, toh AI laal dabbe me error bhej dega."
* **Interviewer ke saamne:** *"I added strict Prompt Guardrails. If the user input is out of scope (e.g., non-math questions), the AI bypasses the drawing logic and returns a specific JSON error flag. React intercepts this and displays a graceful fallback UI instead of crashing the canvas."*

### 4. Preventing AI Mistakes (Galat drawing rokna)
* **Keyword to use:** "Strict Mathematical Constraints Engineering"
* **Desi Bhasha:** "AI ko pehle math (Trigonometry) lagane bola, uske baad draw karne bola."
* **Interviewer ke saamne:** *"LLMs tend to hallucinate SVG paths. To fix this, I engineered the prompt to act as a Math Engine. The AI is instructed to explicitly calculate coordinates using the Pythagorean theorem and Trigonometry before writing the `<svg>` tags, resulting in pixel-perfect tangent lines."*

### 5. Different Modes (Teacher vs Student)
* **Keyword to use:** "Role-Based State & Dynamic Payload"
* **Desi Bhasha:** "React me button dabaya toh mode change, aur prompt change."
* **Interviewer ke saamne:** *"I used React State to manage user roles. Depending on the mode, the frontend modifies the JSON payload sent to Express. The backend then dynamically alters the AI instructions—showing full step-by-step solutions for students, but hiding variables as unknowns ('x') for teachers."*

---
### 💡 10-Second Final Wrap:
**Tech Stack:** React (Vite), Express, Node.js, Gemini Flash AI.
**Deployment:** Vercel (Frontend), Render (Backend).
**Core Achievement:** Built a highly scalable, fault-tolerant AI application with zero heavy server-side processing.
