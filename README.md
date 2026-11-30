# Online Examination System - Responsive Web Application

A comprehensive, responsive, production-ready **Online Examination System** built with **HTML5, CSS3, and Vanilla JavaScript (ES6+)**, utilizing **HTML5 localStorage** for complete client-side data persistence.

---

## 🔐 Authentication, Sign Up & Access Control

- **Strict Access Protection**:
  - Unauthenticated visitors cannot view or access any dashboard data (Admin, Teacher, or Student).
  - Attempting to access any protected tab or URL route redirects immediately to the secure Portal Gateway.
  - The sidebar shows a locked guest state until authentication is completed.
- **Sign In (Login)**:
  - Standard email and password sign-in with field validation and visual error alerts.
  - Password visibility toggle (eye icon).
  - 1-Click demo access presets for rapid evaluation.
- **Sign Up (Registration)**:
  - New users can register as **Student** or **Teacher**.
  - Dynamic fields for Students (Student ID / Roll Number, Class / Batch) and Department.
  - Instant duplicate email validation and minimum password length check.
  - Newly registered users are automatically logged in to their respective role dashboard with data persisted in `localStorage`.
- **Sign Out**:
  - Immediately wipes session token and locks the dashboards back down.

---

## 🚀 Key Features by Dashboard

### 1. 🛡️ Admin Dashboard
- **User Management**:
  - Full CRUD operations for **Students**, **Teachers**, and **Administrators**.
  - One-click account activation / deactivation toggle.
  - Search and filter users by role, status, name, roll number, or email.
- **Subject & Curriculum Management**:
  - Add, edit, and delete subjects with unique codes, departments, custom color themes, and syllabi.
  - View real-time question counts and linked examinations per subject.
- **Examinations Directory**:
  - Global monitor of all exams created across departments.
  - Audit questions count, total marks, duration, and status.
- **Academic Reports & Analytics**:
  - Live audit table of all student exam submissions.
  - Filter results by subject, pass/fail status, or student name.
  - **Export to CSV** and **Export to JSON** for institutional reporting.
  - Open detailed question-by-question scorecards for any submission.

---

### 2. 👨‍🏫 Teacher Dashboard
- **Question Bank Manager**:
  - Supports multiple question types:
    - **Single Choice (MCQ)**: Single correct option with radio selectors.
    - **Multiple Choice (MCQ)**: Multiple correct options with checkboxes.
    - **True / False**: Binary evaluation.
    - **Short Answer / Fill-in-the-blank**: Case-insensitive text normalization.
  - Categorized by Subject, Difficulty level (**Easy**, **Medium**, **Hard**), and Marks.
  - Teacher explanation & solution notes included with every question for post-test learning.
  - Live preview cards with correct answer indicators and filter controls.
- **Exam Builder**:
  - Configure exam title, subject, duration (minutes), passing marks.
  - Optional **Negative Marking** with configurable penalty deductions (e.g., -0.5 marks per wrong answer).
  - Question shuffling / randomization toggle.
  - Interactive **Question Picker**: select questions from the bank with live tallies of selected questions and total marks.
  - One-click **Publish / Unpublish** toggle.
- **Student Results & Grading**:
  - View submissions filtered by exam.
  - Track security violations (tab switch warnings).
  - Inspect student answer sheets and question choices.

---

### 3. 🎓 Student Dashboard
- **Exam Catalog & Instructions**:
  - Browse active, published exams with badges for duration, total marks, passing marks, and negative marking status.
  - Pre-exam instruction modal summarizing test parameters and anti-cheat policies.
- **Interactive Timed Exam Engine**:
  - **Distraction-Free Fullscreen View**.
  - **Live Countdown Timer** with urgency warning at `< 2 minutes`.
  - **Auto-Submission** when time reaches `00:00`.
  - **Anti-Cheat Monitoring**: Tracks browser tab switches and window blur events with real-time alerts and records penalty counts.
  - **Question Palette**:
    - 🟢 Green: Answered
    - 🟣 Purple: Marked for Review
    - 🔴 Red: Not Answered (visited)
    - ⚪ Gray: Not Visited
    - 🔵 Blue Outline: Current active question
  - Clear answer button, next/previous navigation, and submit confirmation dialog.
- **Automatic Evaluation & Instant Scorecard**:
  - Instant scoring across single MCQs, multi-select MCQs, True/False, and short answer inputs.
  - Negative marking deductions automatically applied if active.
  - Pass/Fail badge calculation against the teacher's threshold.
  - Detailed review: candidate's selected choice vs correct choice + teacher's explanation.
- **Self-Study Question Bank (Practice Mode)**:
  - Browse subject question banks with a **"Reveal Solution & Explanation"** button to practice without time pressure.
- **Performance History**:
  - Historical transcript table tracking past scores, percentages, and scorecard reviews.

---

## 🔑 Pre-Configured Demo Accounts

For maximum convenience, the top navigation bar features a **1-Click Quick Switcher** (Admin / Teacher / Student). You can also sign in manually with these credentials:

| Role | Name | Email | Password |
|---|---|---|---|
| **Administrator** | Dr. Sarah Jenkins | `admin@examguru.com` | `admin123` |
| **Teacher (CS)** | Prof. Alan Turing | `teacher@examguru.com` | `teach123` |
| **Teacher (Physics)** | Dr. Marie Curie | `teacher2@examguru.com` | `teach123` |
| **Student (CS)** | Alex Rivera | `student@examguru.com` | `student123` |
| **Student (CS)** | Emma Watson | `student2@examguru.com` | `student123` |
| **Student (Math)** | Marcus Vance | `student3@examguru.com` | `student123` |

---

## 📂 Project Structure

```
Exam_Guru/
├── index.html         # Main application entry point & view layouts
├── README.md          # Comprehensive documentation
├── css/
│   └── style.css      # Modern responsive styling & design system
└── js/
    ├── data.js        # Seed database (users, subjects, questions, exams, results)
    ├── storage.js     # LocalStorage state management & reactive event bus
    ├── auth.js        # Authentication & role-based session control
    ├── admin.js       # Admin dashboard controller (CRUD, subjects, reports, CSV export)
    ├── teacher.js     # Teacher dashboard controller (Question bank, exam builder, grading)
    ├── student.js     # Student dashboard controller & timed exam engine
    └── app.js         # Master router, modals, toasts, and scorecard viewer
```

---

## 💻 How to Run

1. Simply double-click or open `index.html` in any modern web browser (Google Chrome, Microsoft Edge, Firefox, Safari).
2. No backend server, Node.js runtime, or external build step is required.
3. All changes and test attempts are persisted in `localStorage`.
4. Click **"Reset Demo Data"** in the sidebar anytime to restore initial sample state.
