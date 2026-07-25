# 📚 AI StudyMate

### The problem
Students spend hours re-reading long notes, manually writing quiz questions to test themselves, and guessing what to study first before an exam. **AI StudyMate** solves this for students (school, college, or university) who want to revise faster and more effectively — paste your notes once, and get a summary, a self-test quiz, the most important exam questions, and a day-by-day study plan, all in seconds.

---

## 🔗 Live App
**[https://YOUR-PROJECT-NAME.vercel.app](https://YOUR-PROJECT-NAME.vercel.app)** ← replace with your real deployed link after Step 3 below

## 💻 GitHub Repo
**[https://github.com/YOUR-USERNAME/ai-studymate](https://github.com/YOUR-USERNAME/ai-studymate)** ← replace with your real repo link

---

## ✨ Features
- **Upload notes** — paste text directly, or upload a `.txt` file, a `.pdf` (typed or scanned), or a **photo of handwritten notes** — the AI reads handwriting directly from the image
- **Handwriting recognition** — take a photo of a handwritten page (or a scanned/photographed PDF) and AI StudyMate transcribes it into editable text before summarizing, quizzing, or planning from it
- **AI Summary** — condenses long notes into a short, organized bullet-point summary
- **AI Quiz Generator** — creates 5 multiple-choice questions from your notes, with instant right/wrong feedback when you tap an answer
- **Important Questions** — pulls out the exam-style questions most likely to come from your notes
- **AI Study Planner** — enter your subjects, days left, and hours/day → get a realistic day-by-day revision schedule
- **Dark mode / Light mode** — toggle, saved automatically for next visit
- **Download notes** — save your pasted notes back as a `.txt` file
- Fully responsive — built and tested on mobile

---

## 🤖 The AI Feature
AI StudyMate's core AI feature takes a student's raw notes and, depending on the mode selected, transforms them using **Google Gemini (`gemini-2.0-flash`)** through four different purpose-built prompts sent from a secure backend function (`api/gemini.js`) — the API key never touches the browser.

**1. Summary system prompt:**
> "You are AI StudyMate's summarizer. You will be given a student's raw notes. Write a clear, well-organized study summary of those notes: use short bullet points grouped under bold mini-headings for each main topic, keep only information present in the notes, never invent facts, keep the whole summary under 300 words, write in plain simple language a student can revise from quickly."

**2. Important Questions system prompt:**
> "You are AI StudyMate's exam-prep assistant. Identify the 5 to 8 most important exam-style questions this content could be tested on, based strictly on the notes provided, numbered, each with a one-line hint of what the answer should cover."

**3. Quiz Generator system prompt:**
> "You are AI StudyMate's quiz generator. Generate exactly 5 multiple-choice questions testing understanding of the notes. Each question must have exactly 4 options and exactly one correct answer." — returns structured JSON that the app renders as clickable, self-checking MCQs.

**4. Study Planner system prompt:**
> "You are AI StudyMate's study planner. Given subjects, days available, and study hours per day, create a realistic, balanced day-by-day study plan that fits exactly within the given constraints, distributing subjects sensibly and ending with a light revision day if there is time." — returns structured JSON rendered as a day-by-day schedule.

**5. Handwriting/OCR system prompt (for photos and scanned PDFs):**
> "You are AI StudyMate's handwriting reader. Carefully read and transcribe ALL the text you can see, in the same order it appears, preserving headings, bullet points, and structure. If a word is genuinely illegible, make your best reasonable guess based on context. Output ONLY the transcribed notes as plain text, no commentary."

The full prompts are in [`api/gemini.js`](./api/gemini.js).

---

## 🛠️ Tools, Services & Models Used
- **AI Model:** Google Gemini `gemini-2.0-flash` (free tier) via the Generative Language API
- **Frontend:** Plain HTML, CSS, JavaScript (no framework — kept lightweight), plus [pdf.js](https://mozilla.github.io/pdf.js/) (via CDN) for in-browser PDF text extraction
- **Backend:** A single Vercel Serverless Function (`api/gemini.js`, Node.js) to keep the API key private
- **Hosting/Deployment:** Vercel
- **Version control:** GitHub
- **Built with the help of:** Claude (Anthropic) as a coding assistant

---

## 📸 Screenshots
> Replace these placeholders with real screenshots (at least 3) after you deploy. Take them on your phone, then upload the images into a folder called `screenshots/` in your repo and update the paths below.

| Home / Notes input | AI Quiz in action | Study Planner |
|---|---|---|
| ![Home](./screenshots/home.png) | ![Quiz](./screenshots/quiz.png) | ![Planner](./screenshots/planner.png) |

---

## 🚀 How to Run This Project

### Option A — Just use the live link
Open the [live app link](https://YOUR-PROJECT-NAME.vercel.app) above — no installation needed.

### Option B — Run/deploy it yourself
1. **Get a free Gemini API key:** go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey), sign in, and click "Create API key."
2. **Fork or download this repo** to your own GitHub account.
3. **Deploy on Vercel:**
   - Go to [vercel.com](https://vercel.com) → sign in with GitHub
   - Click **Add New → Project** → import this repository
   - Before deploying, open **Environment Variables** and add:
     - Name: `GEMINI_API_KEY`
     - Value: *(the key you copied in step 1)*
   - Click **Deploy**
4. Once deployed, open the URL Vercel gives you — the app is live.

No build step, no `npm install` needed locally — it's a static HTML file plus one serverless function that Vercel handles automatically.

---

## 📂 Project Structure
```
ai-studymate/
├── index.html          # Full frontend UI (notes input, tabs, results, dark mode)
├── api/
│   └── gemini.js        # Serverless function — talks to Gemini API, holds the prompts
├── package.json
├── .env.example          # Template for the required environment variable
├── .gitignore
└── README.md
```

---

## ⚠️ Notes on Security
The Gemini API key is **never** stored in the code or committed to GitHub. It lives only as an environment variable inside Vercel's project settings and is read server-side in `api/gemini.js`, so it's never exposed to the browser or visible in the repository.
