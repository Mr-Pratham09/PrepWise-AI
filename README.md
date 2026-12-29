# PrepWise AI

### AI-Powered Interview Preparation & Resume Generation Platform

PrepWise AI is a generative AI-powered interview preparation application designed to help candidates evaluate their job readiness, identify skill gaps, prepare for interviews, and generate job-specific resumes.

The application uses Google's Gemini API to analyze a candidate's resume, self-description, and target job description. Based on these inputs, it generates a personalized interview preparation report containing a job match score, technical questions, behavioral questions, skill gaps, and a structured day-wise preparation plan.

It also generates an ATS-friendly, job-tailored resume in PDF format.

---

## Features

### 1. User Authentication

- User registration and login.
- Login using email or username.
- Secure password hashing using bcrypt.
- JWT-based authentication using HTTP-only cookies.
- Logout functionality with token blacklisting.
- Persistent authentication through session verification.
- Protected routes for authenticated users.

### 2. AI-Powered Interview Analysis

- Upload a resume in PDF format.
- Provide a personal self-description.
- Enter the target job description.
- Analyze the candidate's profile against the target role using Google Gemini.
- Generate a personalized interview preparation report.

### 3. Interview Preparation Report

Each generated report includes:

- **Match Score:** Evaluates how closely the candidate's profile matches the target job description.
- **Technical Questions:** Relevant technical interview questions with their intentions and suggested answers.
- **Behavioral Questions:** Role-relevant behavioral questions with explanations and answer guidance.
- **Skill Gap Analysis:** Identifies missing or insufficient skills and classifies their severity as Low, Medium, or High.
- **Preparation Plan:** A structured, day-wise plan containing learning objectives and actionable preparation tasks.

### 4. AI Resume Generation

- Generates a customized resume based on the candidate's existing resume, self-description, and target job description.
- Highlights relevant skills and experience.
- Uses role-specific industry terminology and relevant ATS keywords where supported by the candidate's actual experience.
- Produces structured HTML and converts it into a PDF using Puppeteer.
- Prompts Gemini to generate a professional, ATS-friendly resume designed to fit one A4 page.

### 5. Interview Report Management

- Save generated interview reports in MongoDB.
- Retrieve an individual report using its ID.
- View all previously generated reports.
- Associate reports with their respective authenticated users.
- Generate a tailored PDF resume from a saved interview report.

---

## Tech Stack

### Frontend

- React.js
- Vite
- TypeScript
- SCSS
- Axios
- React Context API

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

### AI Integration

- Google Gemini API
- `@google/genai`
- Zod for schema validation and structured AI output
- Zod JSON Schema generation

### Authentication & Security

- JSON Web Tokens (JWT)
- bcryptjs
- HTTP-only cookies
- Cookie Parser
- Token Blacklisting

### Document Processing & PDF Generation

- Multer for file uploads
- pdf-parse for extracting resume text
- Puppeteer for HTML-to-PDF conversion