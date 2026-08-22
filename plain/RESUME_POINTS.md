# 📄 High-Impact Resume Bullet Points (LaTeX Format)

Copy and paste this exactly into your LaTeX resume editor (Overleaf).

```latex
\resumeProject
  {AI Math Diagram Generator}
  {Full-Stack MERN \& GenAI}
  {May 2025}
  {\href{https://github.com/HARSH-YADAV-9977/math-diagram-generator}{\textbf{Github}}} %Website
  \resumeItemListStart

    \item {\textbf{Problem:} Current LLMs hallucinate geometric coordinates and standard plotting libraries pose Remote Code Execution (RCE) risks on servers.}
    \item {\textbf{Solution:} Engineered a \textbf{Hybrid Rendering Architecture} using React and Node.js that shifts rendering entirely to the client-side, eliminating server heap memory overhead.}
    \item {\textbf{Implementation:} Dynamically parsed Gemini AI output to route simple geometries to \textbf{HTML5 Canvas} (JSON) and complex structures to raw \textbf{SVG} by forcing strict Trigonometric prompt constraints.}
    \item {\textbf{Resilience:} Implemented an \textbf{Exponential Backoff Retry Mechanism} in the Express backend to silently recover from HTTP 503 API overload errors, ensuring 99\% uptime during high traffic.}
    \item {\textbf{State Management:} Developed a \textbf{Role-Based System (Teacher vs Student Mode)} in React that dynamically alters API payloads to either hide variables or show step-by-step mathematical solutions.}
    \item {Inspired by volunteer teaching at SHIKSHA after identifying inconsistencies between textbook diagrams and actual angle values.}
    \item {\textbf{Tech Stack:} React.js, Node.js, Express.js, Google Gemini Flash AI, HTML5 Canvas, SVG, REST APIs, Git, Vercel, Render.}

  \resumeItemListEnd
```
