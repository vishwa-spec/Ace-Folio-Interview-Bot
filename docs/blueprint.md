# **App Name**: AceFolio

## Core Features:

- Resume Upload and Extraction: Allow candidates to upload resumes (PDF/DOCX), extract Name, Email, and Phone Number. Show upload progress.
- Missing Field Prompt: If any required info (Name, Email, Phone) is missing, use the chatbot to prompt the candidate to fill in the blanks before starting the interview.
- AI Question Generation Tool: Dynamically generate 6 questions for a full-stack (React/Node) role: 2 Easy (20s), 2 Medium (60s), 2 Hard (120s). The LLM tool should leverage timing as an element in scoring each question.
- Timed Interview: Display questions one at a time with a timer. Auto-submit when time runs out.
- AI Scoring and Summary: After the 6th question, calculate a final score and create a short AI summary of the candidate using an LLM.
- Interviewer Dashboard: Show list of candidates with scores and summaries. Allow viewing detailed chat history, profile, and final AI summary with sort and search.
- Local Persistence and Welcome Back: Persist timers, answers, and progress locally. Show a 'Welcome Back' modal on reopening unfinished sessions. The underlying storage can be handled with localStorage. Do not include the text from the storage when providing an AI summary.

## Style Guidelines:

- Primary color: Saturated blue (#4285F4), evokes trust and competence.
- Background color: Light blue (#E3F2FD), creates a calm, professional environment.
- Accent color: Analogous blue-violet (#673AB7), providing visual interest for key actions.
- Body and headline font: 'Inter', sans-serif. Conveys neutrality, suitability for all text purposes.
- Use professional and clear icons from a set like FontAwesome or Material Icons for resume upload, progress, and navigation.
- Use a tabbed interface with a clear division between the 'Interviewee' and 'Interviewer' views, with Ant Design or Shadcn components for consistency.
- Use subtle animations for transitions between questions and updates to the interviewer dashboard. Ensure they do not distract from the interview process.