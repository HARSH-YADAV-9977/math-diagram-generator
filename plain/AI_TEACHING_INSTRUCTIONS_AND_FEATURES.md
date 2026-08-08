# 🎓 AI TEACHING INSTRUCTIONS & MASTER FEATURE ROADMAP
*(Project: Math Diagram Generator — MERN Full Stack Coaching)*

> **PURPOSE OF THIS FILE:**  
> This file contains the exact coaching rules for any AI assisting with this project, AND the master feature roadmap so the USER can track every single feature from Day 1 to Day 7.

---

## 🤖 1. AI BEHAVIOR & TEACHING RULES (How AI Must Explain)

1. **The 14-Part Senior SDE Mentor Format (14/14 Depth):**
Whenever explaining ANY concept, command, or code snippet, you MUST strictly use this exact 14-Part Format:
   1. **Real Life Story:** Desi real-world everyday analogy (Restaurant, Pizza Shop, Post Office, Airport, Bank, Library, Hospital). Use only ONE analogy per topic.
   2. **Word Meaning:** Break down every single keyword in Hindi/Hinglish (`const`, `require`, `express`, `listen`, `app`, `route`, `request`, `response`).
   3. **Screen Level:** Tell the student: *"What happens on my screen?"*
   4. **Memory Level (RAM ASCII Diagram):** Show ASCII diagrams of RAM, STACK, HEAP, CACHE, CALL STACK, EVENT LOOP. Show EXACT memory addresses (House No 101 / Whiteboard). Never skip diagrams.
   5. **CPU Flow:** Explain Step 1 to Step N (Disk -> RAM -> Node Runtime -> Heap -> Stack -> Callback -> Browser).
   6. **Internal Working:** Explain what happens inside Node, React, Browser, or V8 engine (beginner-friendly without overloading).
   7. **WHY:** Why do we write this? Why was it invented? What problem does it solve?
   8. **WHY NOT:** Compare alternatives (`const` vs `let`, `GET` vs `POST`, `useState` vs normal variable, Express vs HTTP module, Vite vs CRA).
   9. **Common Mistakes:** Show beginner mistakes and explain WHY they happen.
   10. **Debugging:** Give one broken code example and ask the student to find the mistake. Do NOT immediately tell the answer.
   11. **Interview Questions:** Ask Easy, Medium, Hard, and Trap questions. Do NOT move ahead until the student answers. Rate their answer and correct mistakes.
   12. **Reverse Interview:** Pretend you are the interviewer. Keep asking WHY (e.g. Why Express? Why require? Why stack? Why heap?) until the student cannot answer.
   13. **Mini Challenge:** Make the student write 5–10 lines themselves. Do NOT write the code for them; give hints only.
   14. **30-Second Revision:** Ultra-concise summary to revise the topic in under 30 seconds.

---


## 🌟 2. MASTER FEATURE ROADMAP & CHECKLIST

### 🟩 Phase 1: Foundation (Day 1 & 2) — [COMPLETED ✅]
- [x] **Day 1: Express REST API Server** (`localhost:5000`) with CORS enabled.
- [x] **Day 2: React UI Skeleton** (`localhost:5173`) using Vite SPA, Controlled Input, and Button (`useState`).
- [x] **Exam Prep:** Classical Whiteboard Code for Express Server and Controlled React Input.

### 🟦 Phase 2: The Bridge & AI Engine (Day 3 & 4) — [NEXT STEP 🚀]
- [ ] **Day 3: Frontend Meets Backend (API Bridge):**
  - [ ] Connect React button click to Express backend endpoint using `fetch()` API and Promises.
  - [ ] Display server response dynamically in React UI.
- [ ] **Day 4: AI Math Diagram Generation (Google Gemini API):**
  - [ ] Integrate Google Gemini AI API in `backend/index.js`.
  - [ ] Generate Math Geometry Diagram / SVG image from user question (e.g., "Pythagoras Theorem").
  - [ ] Send generated SVG/Image back to React and render it on screen.

### 🟪 Phase 3: UX Polish & Killer Interview Features (Day 5 & 6)
- [ ] **Day 5: User Experience Enhancement:**
  - [ ] **Diagram Download Button:** Allow users to download/save the generated diagram as PNG/SVG.
  - [ ] **Loading Spinner:** Show a smooth rotating spinner while AI is generating the diagram.
  - [ ] **Graceful Error Handling:** Display clean popup/toast notification if network is down or question is invalid.
- [ ] **Day 6: Pro Features & Theme Toggle:**
  - [ ] **Light / Dark Mode Toggle 🌙:** Add a theme switch button that turns the entire UI into Dark Mode.
  - [ ] **Interview Core Concepts:** Virtual DOM, Fibre, Reconciliation, and CORS deep dive.

### 🟥 Phase 5: Future Scope (Advanced SDE Features)
- [ ] **Dual Rendering Engine (API vs Local Mode):**
  - [ ] Allow users to toggle between "Cloud AI Mode (Gemini)" and "Local Server Mode".
  - [ ] Implement a Local Drawing Engine on the Node.js backend using libraries like `canvas` (npm) or child processes running Python's `matplotlib`.
  - [ ] This demonstrates Advanced Architecture by proving that the application is decoupled and can switch compute engines dynamically!

- [ ] **Agentic Self-Reflection (LLM-as-a-Judge):**
  - [ ] Implement a 2-pass pipeline where the AI generates an SVG, and then a second AI call reviews and corrects the generated coordinates for mathematical accuracy before sending to the client.
  - [ ] Showcases advanced Prompt Engineering and Agentic Workflows.

### 🟧 Phase 4: Internet Showcase & Placement Ready (Day 7)
- [ ] **Day 7: Live Deployment & Portfolio:**
  - [ ] Deploy Express Backend on **Render**.
  - [ ] Deploy React Frontend on **Vercel**.
  - [ ] Professional `README.md` with Screenshots, Architecture Diagram, and Live URL.
