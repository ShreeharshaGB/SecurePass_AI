# SecurePass AI – AI Password Safety Assistant

> **Artificial Intelligence Mini Project (BCS515B)**  
> **Student Name:** Shreeharsha  
> **USN:** 4SU24CS089  
> **Assigned Topic:** AI Password Safety Assistant

---

## 1. Project Introduction and Objectives

**SecurePass AI** is a web-based Artificial Intelligence assistant designed to educate everyday users and students on password hygiene, authentication best practices, and credential security. It combines a multi-turn **AI Password Safety Chatbot** powered by the Google Gemini API (`@google/genai`) with a privacy-first, **100% browser-based Password Strength Checker**.

### Objectives
- Provide an approachable, conversational AI cybersecurity guide focused specifically on password safety, two-factor authentication (2FA), password managers, and avoiding unsafe credential habits.
- Demonstrate practical integration of a Large Language Model (LLM) as a goal-directed, domain-constrained AI agent via a secure Node.js + Express backend.
- Allow users to evaluate password strength locally inside their browser without transmitting, logging, or storing sensitive passwords.
- Deliver a clean, responsive, single-service web application ready for cloud deployment on Render.

---

## 2. Problem Definition

Weak, reused, and predictable passwords remain one of the leading causes of unauthorized account access and data breaches. Many users struggle to understand why habits such as reusing a single password across multiple websites, skipping two-factor authentication (2FA), or relying on short dictionary words put their digital identities at risk. Traditional password meters only show a static score without explaining broader security concepts or answering follow-up questions.

**SecurePass AI** addresses this gap by pairing an interactive AI assistant that answers personalized security questions in plain language with an offline-in-browser password checker that gives immediate, actionable feedback without risking credential exposure.

---

## 3. Target Users

- **College students and everyday internet users** learning how to secure email, banking, academic, and social media accounts.
- **Beginners in cybersecurity** who want clear, non-jargon explanations of passphrases, password managers, and 2FA.
- **Academic evaluators (Course BCS515B)** reviewing the AI Mini Project implementation by **Shreeharsha (USN: 4SU24CS089)**.

---

## 4. AI Agent Description

SecurePass AI implements a **Conversational Domain-Specific Utility/Goal-Based AI Agent** built on Google's Gemini model (`gemini-3.8-flash` by default):

- **Domain Focus:** Guided by a strict system instruction (`SYSTEM_INSTRUCTION` in `server/index.js`), the agent acts exclusively as a password safety and authentication assistant.
- **Context Awareness:** It supports multi-turn conversations by maintaining prior user and assistant messages in the session and passing validated conversation history to Gemini so users can ask natural follow-up questions.
- **Safety Guardrail:** The agent is explicitly instructed never to request real passwords, PINs, or recovery codes, and to redirect users to the local browser-based Password Strength Checker if they attempt to share a real password.
- **Backend Mediation:** All AI inference runs through the Express backend (`POST /api/chat`), keeping the `GEMINI_API_KEY` private on the server.

---

## 5. PEAS Description

| Component | Description for SecurePass AI |
| :--- | :--- |
| **P – Performance Measure** | Accuracy and clarity of cybersecurity explanations; relevance to password safety; adherence to domain boundaries; low response latency; zero leakage of API keys or user-tested passwords; valid handling of multi-turn follow-up queries. |
| **E – Environment** | Web browser client (React UI) communicating over HTTPS/HTTP with a Node.js + Express backend server and Google Gemini API; single-service cloud hosting environment (Render) or local development environment. |
| **A – Actuators** | Chat response renderer displaying structured security advice in the UI; HTTP JSON API responses (`/api/chat`); local DOM updates displaying strength ratings (`Weak`, `Medium`, `Strong`), checklist indicators, and improvement suggestions. |
| **S – Sensors** | User text queries and multi-turn conversation history submitted via the chat input or suggested-question buttons; real-time keystrokes in the local password strength input field (processed strictly in browser memory). |

---

## 6. Inputs, Processing, Outputs, and Expected Outcomes

### A. AI Chatbot Module
- **Inputs:** User natural-language question (string, max 1000 characters), optional prior conversation history (`user` / `model` turns), and server-side `GEMINI_API_KEY` + `GEMINI_MODEL`.
- **Processing:**
  1. React client sends `{ message, history }` to `POST /api/chat`.
  2. Express server validates input types, trims whitespace, enforces length limits, and sanitizes history turns.
  3. Express invokes `ai.models.generateContent()` using `@google/genai` with the system prompt and conversation contents.
- **Outputs:** JSON `{ reply, model }` rendered cleanly in the chat feed (or structured error message on invalid input/server error).
- **Expected Outcomes:** Users receive accurate, beginner-friendly cybersecurity explanations and can ask follow-up questions seamlessly.

### B. Password Strength Checker Module (Client-Side Only)
- **Inputs:** Password string typed into the browser input field and show/hide toggle state.
- **Processing:** `evaluatePasswordStrength()` in `client/src/utils/passwordStrength.js` checks length (`>= 8`, `>= 12`), uppercase (`A–Z`), lowercase (`a–z`), digits (`0–9`), special characters, common weak patterns, and repeated characters strictly in browser memory.
- **Outputs:** Strength rating (`Weak`, `Medium`, `Strong`), 3-segment visual meter, 5-item criteria checklist, and tailored improvement tips.
- **Expected Outcomes:** Users immediately see what makes a password weak or strong without any network transmission or storage.

---

## 7. System Prompt Used for Gemini

Defined in `server/index.js` as `SYSTEM_INSTRUCTION`:

```text
You are SecurePass AI, a helpful, knowledgeable, and friendly password safety and cybersecurity assistant.

Your responsibilities:
- Answer questions about password security, creating strong passwords and passphrases, two-factor authentication (2FA / MFA), password managers, phishing awareness, and account credential hygiene.
- Identify unsafe password practices (such as reusing passwords across sites, using predictable patterns or personal info, sharing passwords in plain text, or skipping 2FA) and explain the risks clearly.
- Give practical, actionable cybersecurity recommendations in simple, understandable language.

Rules:
- Keep responses clear, well-structured, and easy to understand for everyday users.
- Stay focused on password safety, authentication, and closely related account security topics. If asked about unrelated topics, politely explain your focus and invite a password or account security question.
- Never ask users to share their real passwords, PINs, or recovery codes. If a user shares a real password, warn them not to paste real passwords into online chats and suggest testing passwords in the app's local browser-only Password Strength Checker instead.
```

---

## 8. Technologies Used

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Lucide React |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Backend** | Node.js, Express 4, `dotenv` |
| **AI SDK & Model** | `@google/genai` (Official Google GenAI SDK), default model `gemini-3.8-flash` (configurable via `GEMINI_MODEL`) |
| **Deployment Target** | Render Web Service (single Node.js service serving built `client/dist/` and `/api/*`) |

---

## 9. Application Workflow

1. **Startup:** Express loads environment variables from `server/.env` via `dotenv` and serves the built React static assets from `client/dist/` (in production) alongside `/api/health` and `/api/chat`.
2. **User Interaction – Chatbot:**
   - User clicks a suggested question or types a custom security question.
   - Frontend appends the user message to local state and sends a `POST /api/chat` request with `{ message, history }`.
   - Backend validates the request, attaches `SYSTEM_INSTRUCTION`, calls Google Gemini via `@google/genai`, and returns `{ reply }`.
   - Frontend renders the assistant's reply and preserves the turn for follow-up questions.
3. **User Interaction – Password Strength Checker:**
   - User types a password into the local checker input.
   - `evaluatePasswordStrength()` runs synchronously in React (`useMemo`) inside the browser.
   - Zero API requests are made; strength rating, checklist items, and improvement tips update instantaneously.

---

## 10. Sample Test Cases

*(Prepared for BCS515B evaluation — USN: 4SU24CS089)*

| Test ID | Feature / Module | Input / Action | Expected Output / Behavior | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Password Checker | Input: `"abc123"` | Rating: **Weak**; Length/Uppercase/Special checks fail; suggests >= 8 chars, uppercase, special char, avoid common pattern. | Pass |
| **TC-02** | Password Checker | Input: `"Password123!"` | Rating: **Weak** (contains common pattern `"password"`); warns against common words/predictable patterns. | Pass |
| **TC-03** | Password Checker | Input: `"Campus2026"` | Rating: **Medium** (10 chars, upper, lower, digit; missing special char); suggests adding a special character and 12+ length. | Pass |
| **TC-04** | Password Checker | Input: `"S3cure#Pass!94"` | Rating: **Strong**; all 5 criteria marked green; no weak suggestions shown. | Pass |
| **TC-05** | Password Checker | Toggle Show/Hide button | Input switches cleanly between `type="password"` (masked) and `type="text"` (visible). | Pass |
| **TC-06** | Privacy / Network | Type `"MySecret#99"` in Password Checker | Zero network requests sent to `/api/chat` or external hosts; password not persisted. | Pass |
| **TC-07** | AI Chatbot | Click suggested question `"Why is two-factor authentication (2FA) important?"` | `POST /api/chat` returns HTTP 200 with clear explanation of 2FA and examples (authenticator apps, hardware keys). | Pass |
| **TC-08** | AI Chatbot (Multi-Turn) | Turn 1: `"What is a password manager?"`<br>Turn 2: `"Are browser ones safe enough?"` | Backend receives `history` and Gemini answers Turn 2 in context of password managers vs dedicated managers. | Pass |
| **TC-09** | Backend Validation | `POST /api/chat` with `{ "message": "   " }` | Returns HTTP `400` with JSON error `"Please enter a valid question before sending."` | Pass |
| **TC-10** | Backend Validation | `POST /api/chat` with `message` > 1000 chars | Returns HTTP `400` with JSON error stating character limit exceeded. | Pass |
| **TC-11** | Backend Security | Request when `GEMINI_API_KEY` is missing | Returns HTTP `503` with safe configuration message; no secret or stack trace leaked. | Pass |
| **TC-12** | Health Endpoint | `GET /api/health` | Returns HTTP `200` with `{ status: "ok", service: "SecurePass AI", model: "gemini-3.8-flash", configured: true/false }`. | Pass |

---

## 11. Sample Chatbot Conversations

### Conversation 1: Creating Strong Passwords & Follow-up
> **User:** How do I create a strong, memorable password?  
> **SecurePass AI:** A great way to create a strong yet memorable password is to use a **passphrase** instead of a single short word:
> - Combine 4 or more unrelated random words (for example, `velvet-planet-ladder-94!`).
> - Aim for at least 12–16 characters total.
> - Mix uppercase, lowercase, numbers, and symbols naturally.
> - Avoid names, birthdays, or dictionary patterns like `Password123`.
>
> **User:** Should I use the same passphrase for my college email and social media?  
> **SecurePass AI:** No — **never reuse passwords across accounts**. If one website suffers a data breach, attackers use automated credential stuffing tools to try that same email and password on your other accounts. Use a unique password for every account and store them in a trusted password manager.

### Conversation 2: Two-Factor Authentication (2FA)
> **User:** Why is two-factor authentication (2FA) important?  
> **SecurePass AI:** Two-factor authentication adds a second verification step beyond just your password—usually something you have (like a code from an authenticator app) or something you are (like a biometric passkey). Even if someone steals or guesses your password, they still cannot access your account without that second factor. For the strongest protection, prefer an **authenticator app** or **hardware security key** over SMS text codes whenever available.

---

## 12. Limitations and Future Enhancements

### Limitations
- Requires an active internet connection and valid `GEMINI_API_KEY` for AI chatbot responses (though the Password Strength Checker works offline in the browser).
- Chat history is stored only in React state for the current session and clears on page refresh (intentional for simplicity and privacy).
- Password strength evaluation uses rule-based pattern checks rather than a breached-password corpus lookup.

### Future Enhancements
- **k-Anonymity Breach Check:** Optional privacy-preserving check (e.g., Have I Been Pwned k-anonymity API using only a 5-character SHA-1 prefix) to warn against leaked passwords.
- **Passphrase Generator:** Built-in client-side Diceware/random passphrase generator.
- **Phishing & Scam Quiz Mode:** Interactive mini-scenarios powered by Gemini to train students (such as BCS515B cohorts) on spotting credential phishing.

---

## 13. Running Locally

### Prerequisites
- Node.js `>= 18.0.0` (tested on Node v22)
- A Google Gemini API key from Google AI Studio

### Steps
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure `server/.env` (from `.env.example`):**
   ```bash
   cp .env.example server/.env
   ```
   Edit `server/.env` and add your real key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.8-flash
   PORT=5000
   ```
3. **Run in development mode (Express API + Vite frontend):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
4. **Run in production mode locally:**
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:5000`.

---

## 14. Deploying on Render (Single Web Service)

This project is configured so Express serves the built React app (`client/dist/`) and handles `/api/*` endpoints from a single Render Web Service.

1. Push the repository to GitHub (ensure `server/.env` and any `.env` files are ignored by `.gitignore` and never committed).
2. In the **Render Dashboard**, click **New +** -> **Web Service** and connect your GitHub repository.
3. Configure the service settings:
   - **Environment / Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = `<your Google Gemini API key>`
   - `GEMINI_MODEL` = `gemini-3.8-flash` *(optional; defaults to `gemini-3.8-flash`)*
5. Click **Create Web Service**. Render will build the React frontend into `client/dist/` and start the Express server on Render's assigned `PORT`.

---

*Submitted by **Shreeharsha** (USN: **4SU24CS089**) — Artificial Intelligence Mini Project (BCS515B).*
