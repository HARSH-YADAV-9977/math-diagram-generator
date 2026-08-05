# MASTER CONCEPTS GIST & FAQ — Interview Armory
> Project: Math Diagram Generator
> Purpose: Pure technical definitions — revise in 2 min before interview
> Language: Hinglish

---

## 1. require() — Module Loading & RAM Cache

**Gist:**
> Pehli baar → Disk se padho → RAM (Heap) me rakho.
> Doosri baar → RAM cache se lo — disk pe mat jao.

**Technical:**
- require() is Synchronous
- First call: Node reads disk → wraps in module → stores in Heap (require.cache)
- Next call: returns cached Heap address — O(1) time, no disk read

**Interview Q:** require() vs import?
> require = Node.js (CommonJS), import = ES6 Browser standard.
> Backend me require, Frontend me import.

---

## 2. Application Object — const app = express()

**Gist:**
> express() = Factory function jo ek server object banata hai Heap me.
> app = us object ka Stack variable (sirf address hai, object Heap me hai).

**What app contains:**
- .get(), .post() — routes register karo
- .use() — middleware lagao
- .listen() — port pe server kholo
- ._router.stack — internal route table (array)

**Interview Q:** express aur app me fark?
> express = blueprint (factory function).
> app = us factory se bana actual server object Heap me.

---

## 3. Middleware — app.use(cors()) vs require('cors')

**Gist:**
> require('cors') = Guard ko bulaya, chair pe baithaya.
> app.use(cors()) = Guard ko gate pe duty pe khada kiya.

**Technical:**
- require('cors') → only loads to Heap
- app.use(cors()) → pushes to router.stack[0] → every request goes through it

**Interview Q:** CORS kab block karta hai?
> Jab alag origin (alag port/domain) se request aaye aur server ne
> Access-Control-Allow-Origin header me allow nahi kiya.

---

## 4. CORS Security — SBI Bank Example

**Scenario:**
> Hacker → evil-chor.com → fetch("api.sbi.com/balance")
> Browser check karta hai: SBI ne evil-chor.com ko allow kiya?
> Nahi → Browser response block karta hai → Hacker data nahi padh sakta.

**Key insight:** CORS browser-level security hai — server ka URL pata hona kaafi nahi.
Browser response ko JS se read hone se rokta hai.

---

## 5. Ports

**Categories:**
- 0-1023 → OS reserved (80=HTTP, 443=HTTPS)
- 1024-49151 → Developer use (5000=Express, 5173=Vite)
- 49152-65535 → Browser auto-assign karta hai outbound ke liye

**Interview Q:** Port kya hota hai?
> 16-bit number jo ek process ko identify karta hai localhost pe.
> Multiple apps ek hi machine pe alag ports pe chal sakti hain.

---

## 6. app.listen() — OS Kernel TCP Binding

**Flow:**
> app.listen(5000) → libuv (C++) → Windows Kernel bind() + listen()
> Kernel: Port 5000 → Node PID ko assign
> Ab koi bhi packet Port 5000 pe aaye → Node Event Loop ko milega

**WHY callback as 2nd argument:**
> Port binding async hai (5-20ms).
> Callback tab chalta hai jab Kernel ne confirm kiya port ready hai.

---

## 7. DOM — Document Object Model

**Gist:**
> HTML ka JavaScript Object version — RAM me browser ka tree.

**How it works:**
```
HTML file (text):          DOM Tree (RAM):
<div>                      Document
  <h1>Hello</h1>    →        └── div
  <button>Click</button>          ├── h1 → "Hello"
</div>                            └── button → "Click"
```

Browser HTML padhta hai → DOM tree RAM me banata hai → screen pe draw karta hai.

**Interview Q:** DOM kya hai?
> HTML ka in-memory JavaScript Object representation.
> JavaScript se DOM change karo → screen change hoti hai.

---

## 8. JSX — JavaScript XML

**Gist:**
> HTML jaisi syntax in JavaScript.
> Browser seedha nahi samajhta — Vite/Babel React.createElement() me convert karta hai.

**Conversion:**
```jsx
<h1>Hello</h1>
// converts to:
React.createElement('h1', null, 'Hello')
```

**WHY JSX over plain HTML:**
- HTML static hai — data bind nahi ho sakta
- JSX JavaScript me hai — state se connected, dynamic updates possible

**Interview Q:** JSX kya hai?
> Syntactic sugar for React.createElement().
> HTML jaisi writing in JS — Babel/Vite compile karta hai.

---

## 9. Virtual DOM

**Gist:**
> React ka lightweight JavaScript copy of Real DOM.
> State change → New Virtual DOM → Diff with Old → Sirf changes Real DOM me.

**Why fast:**
- Real DOM update → browser reflow/repaint (slow)
- Virtual DOM → diff calculate → minimal Real DOM changes (fast)

**Flow:**
```
setQuestion("H")
→ App() re-run
→ New Virtual DOM
→ Compare with Old (Diffing)
→ Diff: only <p> changed
→ ReactDOM: update only <p> in Real DOM
→ Browser: repaint only <p>
```

**Interview Q:** Virtual DOM vs Real DOM?
> Virtual DOM = JS objects (fast to update), Real DOM = browser tree (slow to update).
> React uses Virtual DOM to minimize Real DOM operations.

---

## 10. useState Hook

**Gist:**
> React Fiber me ek slot banata hai — connected to screen.
> setQuestion() call → Fiber update → Re-render → Screen badli.

**Returns:** Array of 2 — [currentValue, setterFunction]

**Array Destructuring:**
```js
// Bina destructuring:
const arr = useState("")
const question = arr[0]
const setQuestion = arr[1]

// Destructuring shortcut:
const [question, setQuestion] = useState("")
```

**Normal variable vs useState:**
| | Normal Var | useState |
|---|---|---|
| React jaanta hai? | No | Yes |
| Screen update? | No | Yes |
| Where stored? | Stack | React Fiber |

**Interview Trap — const pe value kaise change hoti?**
> question const hai — same Fiber reference.
> Har re-render me React naya scope banata hai naye question ke saath.
> const = no reassignment — reassign nahi hua, React ne naya scope banaya.

---

## 11. Controlled Component

**Gist:**
> Input ki value React state se aaye (value={question}).
> User type kare to onChange React state update kare.
> React HAMESHA control me — no sync issues.

**Code pattern:**
```jsx
<input
  value={question}                              // React → Input
  onChange={(e) => setQuestion(e.target.value)} // Input → React
/>
```

**WHY NOT document.getElementById:**
> Direct Real DOM access — React ka Virtual DOM bypass hota hai.
> React confused → sync issues → bugs.

---

## 12. Event Object (e)

**Gist:**
> Browser automatically banata hai jab koi event hota hai.
> e.target = woh element jahan event hua.
> e.target.value = us element ki current value.

```js
onChange={(e) => setQuestion(e.target.value)}

e = {
  type: "change",
  target: <input>,      // woh input element
  target.value: "H"     // user ne jo type kiya
}
```

---

## 13. Complete Keyboard → Screen Flow

```
1. User "H" dabata hai keyboard pe
2. Browser onChange event fire karta hai
3. e = { target: input, target.value: "H" } banata hai
4. onChange handler: setQuestion("H") call hota hai
5. React Fiber Slot[0] = "H"
6. React: "State badla! Re-render!"
7. function App() dobara run hota hai
8. question = "H" (Fiber se)
9. Naya Virtual DOM: <p>H</p>
10. Old Virtual DOM se compare → sirf <p> changed
11. ReactDOM → Real DOM me sirf <p> update
12. Browser sirf <p> repaint karta hai
13. Screen pe "H" ⚡
```

---

## 14. export default

**Gist:**
> File ka main component bahar bhejo taaki main.jsx use kar sake.

```js
export default App      // ek file = ek main export
export { App, Helper }  // multiple named exports

// main.jsx me:
import App from './App'  // export default ke bina → Error
```

---

## 15. GET vs POST

**GET:** Data mangna/padhna — URL me visible
> Browser address bar me type karna = GET

**POST:** Data bhejna — body me hidden
> Form submit karna = POST
> React se backend ko question bhejna = POST

**Interview Q:** Hum POST kyun use karte hain diagram generate karne ke liye?
> Kyunki hum data (question) backend ko bhej rahe hain.
> GET me data URL me hota — sensitive data safe nahi.

---

## 30-Second Final Revision

```
require()       → Library Heap me, Stack me address
app = express() → Server Object Heap me
app.use(cors()) → Guard router.stack me
app.listen()    → OS Kernel Port lock

HTML            → Description, Browser draws
DOM             → HTML ka RAM me JS Object tree
JSX             → HTML in JS — Babel converts
Virtual DOM     → React's lightweight copy — diff → update

useState("")    → Fiber slot, screen connected
setQuestion()   → Fiber update + re-render
value={q}       → React → Input (controlled)
onChange + e    → Input → React via e.target.value
export default  → File ka main export
```
