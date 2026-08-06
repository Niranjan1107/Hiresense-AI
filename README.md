# 🚀 HireSense – AI-Powered Resume & Job Matching Platform

<p align="center">
  <img src="https://img.shields.io/badge/Java-Spring%20Boot-orange?style=for-the-badge&logo=springboot">
  <img src="https://img.shields.io/badge/React-Frontend-blue?style=for-the-badge&logo=react">
  <img src="https://img.shields.io/badge/PostgreSQL-Database-blue?style=for-the-badge&logo=postgresql">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge">
</p>

<p align="center">
A smart AI-powered platform that analyzes resumes, compares them with job descriptions, identifies missing skills, and provides personalized career recommendations.
</p>

---

# 📌 Overview

HireSense is an intelligent recruitment assistant designed to help job seekers improve their chances of getting hired.

The platform analyzes resumes and job descriptions, calculates ATS compatibility, identifies missing skills, and generates personalized recommendations to bridge the skill gap.

---

# 🎯 Problem Statement

Many candidates submit resumes without knowing:

- Whether their resume matches the job.
- Which skills are missing.
- Their ATS compatibility.
- What they should learn next.

This often results in rejected applications despite having strong potential.

---

# 💡 Solution

HireSense provides an AI-powered solution that:

- 📄 Analyzes resumes
- 💼 Reads job descriptions
- 🎯 Calculates resume-job match percentage
- 📊 Generates ATS score
- 📚 Identifies missing skills
- 🛣️ Suggests personalized learning roadmap
- 💡 Provides career improvement recommendations

---

# ✨ Features

## Resume Analysis

- Upload Resume (PDF)
- Extract Candidate Skills
- Experience Detection
- Education Detection

---

## Job Description Analysis

- Upload Job Description
- Extract Required Skills
- Detect Keywords
- Match Candidate Profile

---

## ATS Score

- Resume Compatibility
- Keyword Matching
- Skill Matching
- Experience Evaluation

---

## Skill Gap Analysis

- Missing Skills Detection
- Recommended Skills
- Improvement Suggestions

---

## Career Recommendation

- Personalized Learning Roadmap
- Interview Preparation Tips
- Resume Enhancement Suggestions

---

# 🛠 Tech Stack

## Frontend

- React.js
- HTML5
- CSS3
- JavaScript

## Backend

- Java
- Spring Boot
- REST API

## Database

- PostgreSQL

## Tools

- Maven
- Git
- GitHub

---

# 🏗 Architecture

```
               +------------------+
               |     Frontend     |
               |      React       |
               +---------+--------+
                         |
                         |
                REST API Calls
                         |
                         ▼
              +-------------------+
              |   Spring Boot API |
              +-------------------+
                         |
       ------------------------------------
       |                  |               |
 Resume Parser     JD Analyzer      ATS Engine
       |                  |               |
       ------------------------------------
                         |
                 Skill Gap Analyzer
                         |
                  Recommendation Engine
                         |
                    PostgreSQL Database
```

---

# 📂 Project Structure

```
HireSense/

│

├── frontend/

│   ├── src/

│   ├── components/

│   ├── pages/

│   └── assets/

│

├── backend/

│   ├── controller/

│   ├── service/

│   ├── repository/

│   ├── model/

│   └── config/

│

├── database/

│

├── screenshots/

│

└── README.md
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/HireSense.git
```

## Frontend

```bash
cd frontend
npm install
npm start
```

## Backend

```bash
cd backend
mvn spring-boot:run
```

---


---

# 📊 Future Enhancements

- AI Interview Assistant
- Resume Builder
- Cover Letter Generator
- Company-specific Preparation
- Voice-based Career Assistant
- AI Chatbot
- Multi-language Support

---

# 🌟 Advantages

- Saves recruiter time
- Improves ATS compatibility
- Personalized recommendations
- Better hiring decisions
- User-friendly interface
- Fast resume evaluation

---

# 👨‍💻 Developed By

**Niranjan S**

B.E Computer Science and Engineering

V.S.B Engineering College

GitHub: https://github.com/Niranjan1107


---

z

---

# ⭐ Support

If you like this project, don't forget to ⭐ the repository!
