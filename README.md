
# 🚀 HireSense AI – AI-Powered Resume & Job Matching Platform

HireSense AI is an AI-powered career preparation platform that helps job seekers analyze resumes, evaluate job compatibility, identify skill gaps, and improve their career readiness.

## ✨ Features

### 1. AI Resume Analysis
- Upload PDF resumes.
- Extract skills and candidate information.
- Analyze resume structure and content.
- Generate ATS-oriented improvement suggestions.

### 2. Job Description Analyzer
- Analyze job descriptions.
- Compare resume skills with job requirements.
- Identify matching and missing skills.
- Generate estimated job compatibility scores.

### 3. Skill Gap Analysis
- Identify missing technical skills.
- Recommend relevant learning paths.
- Generate personalized career improvement roadmaps.

### 4. AI Interview Preparation
- Practice mock interviews.
- Receive AI-assisted answer evaluation.
- Identify strengths and weaknesses.
- Get interview improvement suggestions.

### 5. Coding Preparation
- Review programming solutions.
- Analyze code quality and complexity.
- Receive AI-generated coding feedback.

### 6. Career Dashboard
- Track preparation progress.
- View resume and job matching analytics.
- Manage career development activities.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| UI | Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js, TypeScript |
| AI Integration | Google Gemini API |
| Database | PostgreSQL |
| Authentication | Firebase integration |
| PDF Processing | pdf-parse |
| State Management | Zustand |
| Charts | Recharts |

## 📂 Project Structure

```text
HireSense-AI/
│
├── backend/
│   └── src/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       └── utils/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── stores/
│       └── types/
│
├── database/
│   └── migrations/
│
├── .env.example
├── package.json
├── server.ts
├── firestore.rules
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Google Gemini API Key
- PostgreSQL (for persistent database storage)
- Firebase project configuration (for Firebase-connected features)

### Step 1: Clone the Repository

```bash
git clone https://github.com/Niranjan1107/HireSense-AI.git
cd HireSense-AI
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
DATABASE_URL=your_postgresql_connection_string
PORT=3000
```

**Important:** Never upload actual API keys, passwords, or private credentials to GitHub.

### Step 4: Run the Application

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### Step 5: Build the Project

```bash
npm run build
```

### Step 6: Run Code Checks

```bash
npm run lint
```

## 🔗 API Health Check

Check the backend status:

```text
http://localhost:3000/api/health
```

## 🔐 Privacy and Security

- Protect uploaded resume information.
- Store private API keys in environment variables.
- Configure Firebase security rules appropriately.
- Validate uploaded documents.
- Review authentication and authorization before production deployment.

## 🚀 Future Enhancements

- Advanced resume optimization.
- Personalized job recommendations.
- Multilingual career assistance.
- Advanced interview simulations.
- Enhanced career analytics.

## ⚠️ Disclaimer

HireSense AI provides AI-assisted career guidance and estimated ATS compatibility indicators. These scores are not official employer ATS scores and do not guarantee interviews or employment.

## 👨‍💻 Developed By

**Niranjan S**

B.E. Computer Science and Engineering  
V.S.B Engineering College

GitHub: [Niranjan1107](https://github.com/Niranjan1107)

---

⭐ If you find HireSense AI useful, consider starring the repository!
