/**
 * ExamGuru - Student Dashboard & Interactive Exam Taking Engine
 * Handles exam browsing, pre-test instructions, live timed test execution,
 * anti-cheat tab-switch detection, auto-evaluation, scorecard review, and practice mode.
 */

class StudentController {
  constructor() {
    this.currentTab = "overview";

    // Active Exam Engine State
    this.activeExam = null;
    this.examQuestions = [];
    this.currentQIndex = 0;
    this.studentAnswers = {}; // { [questionId]: answerValue }
    this.reviewFlags = {}; // { [questionId]: boolean }
    this.visitedFlags = {}; // { [questionId]: boolean }
    this.timerInterval = null;
    this.remainingSeconds = 0;
    this.totalDurationSeconds = 0;
    this.tabSwitchWarnings = 0;
    this.boundVisibilityHandler = null;
  }

  renderView(tab = "overview") {
    this.currentTab = tab;
    const container = document.getElementById("mainContent");
    if (!container) return;

    switch (tab) {
      case "overview":
        container.innerHTML = this.renderOverviewHTML();
        break;
      case "exams":
        container.innerHTML = this.renderExamsHTML();
        break;
      case "practice":
        container.innerHTML = this.renderPracticeHTML();
        this.bindPracticeFilters();
        break;
      case "history":
        container.innerHTML = this.renderHistoryHTML();
        break;
      default:
        container.innerHTML = this.renderOverviewHTML();
    }
  }

  // ==========================================
  // VIEW: OVERVIEW
  // ==========================================
  renderOverviewHTML() {
    const user = window.auth.getCurrentUser();
    const studentId = user ? user.id : "usr_student_1";
    const allExams = window.storage.getExams({ status: "published" });
    const myResults = window.storage.getResults({ studentId });

    const passedTests = myResults.filter(r => r.passed);
    const avgScore = myResults.length > 0 ? (myResults.reduce((a, b) => a + (b.percentage || 0), 0) / myResults.length).toFixed(1) : 0;
    const bestScore = myResults.length > 0 ? Math.max(...myResults.map(r => r.percentage || 0)).toFixed(1) : 0;

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Student Learning & Testing Portal</h1>
          <p>Welcome, <strong>${user ? user.name : 'Student'}</strong> (${user ? (user.studentId || user.batch || 'Class of 2026') : ''}). View assigned exams and monitor your academic progress.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.app.navigate('exams')">
            <i class="fa-solid fa-play"></i> Browse Available Exams
          </button>
        </div>
      </div>

      <!-- Stat Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Available Exams</span>
            <span class="stat-value">${allExams.length}</span>
            <span class="stat-sub">Ready for testing</span>
          </div>
          <div class="stat-icon icon-blue"><i class="fa-solid fa-file-pen"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Completed Assessments</span>
            <span class="stat-value">${myResults.length}</span>
            <span class="stat-sub">${passedTests.length} tests passed</span>
          </div>
          <div class="stat-icon icon-emerald"><i class="fa-solid fa-award"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Average Score</span>
            <span class="stat-value">${avgScore}%</span>
            <span class="stat-sub">Across all subjects</span>
          </div>
          <div class="stat-icon icon-amber"><i class="fa-solid fa-chart-line"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Highest Score</span>
            <span class="stat-value">${bestScore}%</span>
            <span class="stat-sub">Personal record</span>
          </div>
          <div class="stat-icon icon-indigo"><i class="fa-solid fa-trophy"></i></div>
        </div>
      </div>

      <!-- Live Available Exams Section -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i class="fa-solid fa-calendar-check"></i> Available Online Examinations</h3>
          <button class="btn btn-outline-primary btn-sm" onclick="window.app.navigate('exams')">View All</button>
        </div>
        <div class="card-body">
          <div class="exam-cards-grid">
            ${allExams.slice(0, 3).map(e => this.renderStudentExamCard(e)).join('')}
            ${allExams.length === 0 ? '<p class="text-muted">No exams currently published.</p>' : ''}
          </div>
        </div>
      </div>

      <!-- Recent Test Results -->
      ${myResults.length > 0 ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title"><i class="fa-solid fa-clock-rotate-left"></i> My Recent Scores</h3>
            <button class="btn btn-outline-secondary btn-sm" onclick="window.app.navigate('history')">Full History</button>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Exam Title</th>
                    <th>Date Attempted</th>
                    <th>Score / Max</th>
                    <th>Percentage</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${myResults.slice(0, 5).map(r => `
                    <tr>
                      <td><strong>${r.examTitle}</strong></td>
                      <td>${new Date(r.submittedAt).toLocaleDateString()}</td>
                      <td><strong>${r.score}</strong> / ${r.totalMarks}</td>
                      <td><strong>${r.percentage}%</strong></td>
                      <td>
                        <span class="badge ${r.passed ? 'badge-success' : 'badge-danger'}">
                          ${r.passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                      <td>
                        <button class="btn btn-outline-primary btn-sm" onclick="window.app.showScorecard('${r.id}')">
                          <i class="fa-solid fa-file-invoice"></i> Review Scorecard
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ==========================================
  // VIEW: AVAILABLE EXAMS
  // ==========================================
  renderExamsHTML() {
    const exams = window.storage.getExams({ status: "published" });

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Examinations Catalog</h1>
          <p>Choose an examination below to review rules and start your timed assessment.</p>
        </div>
      </div>

      <div class="exam-cards-grid">
        ${exams.map(e => this.renderStudentExamCard(e)).join('')}
        ${exams.length === 0 ? '<div style="grid-column: 1/-1; text-align:center; padding:3rem;"><p>No active exams available.</p></div>' : ''}
      </div>
    `;
  }

  renderStudentExamCard(e) {
    const user = window.auth.getCurrentUser();
    const studentId = user ? user.id : "usr_student_1";
    const subjects = window.storage.getSubjects();
    const sub = subjects.find(s => s.id === e.subjectId) || { code: 'SUB', name: 'General', color: '#4f46e5' };

    // Check if student already attempted this exam
    const existingResult = window.storage.getResults({ studentId, examId: e.id })[0];

    return `
      <div class="exam-card">
        <div class="exam-card-header">
          <span class="exam-subject-tag" style="background:${sub.color || '#4f46e5'};">
            ${sub.code}
          </span>
          ${existingResult ? `
            <span class="badge ${existingResult.passed ? 'badge-success' : 'badge-danger'}">
              SCORE: ${existingResult.score}/${existingResult.totalMarks} (${existingResult.percentage}%)
            </span>
          ` : `
            <span class="badge badge-primary">READY TO ATTEMPT</span>
          `}
        </div>

        <h3 class="exam-card-title">${e.title}</h3>
        <p class="exam-card-desc">${e.description || 'Standard timed evaluation assessment.'}</p>

        <div class="exam-meta-pills">
          <div class="meta-pill"><i class="fa-regular fa-clock"></i> <strong>${e.durationMinutes}</strong> mins</div>
          <div class="meta-pill"><i class="fa-solid fa-circle-question"></i> <strong>${e.questionIds ? e.questionIds.length : 0}</strong> Questions</div>
          <div class="meta-pill"><i class="fa-solid fa-star"></i> <strong>${e.totalMarks}</strong> Marks</div>
          <div class="meta-pill"><i class="fa-solid fa-bullseye"></i> Pass: <strong>${e.passingMarks}</strong></div>
          ${e.negativeMarking ? `<div class="meta-pill text-danger"><i class="fa-solid fa-triangle-exclamation"></i> -${e.negativeDeduction} Negative</div>` : ''}
        </div>

        <div class="exam-card-footer">
          ${existingResult ? `
            <div style="display:flex; gap:0.5rem; width:100%;">
              <button class="btn btn-outline-secondary btn-sm" style="flex:1;" onclick="window.app.showScorecard('${existingResult.id}')">
                <i class="fa-solid fa-award"></i> Review Scorecard
              </button>
              <button class="btn btn-primary btn-sm" style="flex:1;" onclick="window.student.openPreExamModal('${e.id}')">
                <i class="fa-solid fa-rotate-right"></i> Retake Test
              </button>
            </div>
          ` : `
            <button class="btn btn-primary w-100" onclick="window.student.openPreExamModal('${e.id}')">
              <i class="fa-solid fa-play"></i> Start Exam
            </button>
          `}
        </div>
      </div>
    `;
  }

  // ==========================================
  // VIEW: PRACTICE QUESTION BANK
  // ==========================================
  renderPracticeHTML() {
    const subjects = window.storage.getSubjects();
    const questions = window.storage.getQuestions();

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Self-Study & Practice Question Bank</h1>
          <p>Sharpen your conceptual understanding with subject-wise questions and instant solution explanations.</p>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="toolbar-bar">
            <div class="search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" id="practiceSearchInput" placeholder="Search practice questions..." />
            </div>
            <div class="filter-group">
              <select id="practiceSubjectFilter" class="form-control" style="width: auto;">
                <option value="all">All Subjects</option>
                ${subjects.map(s => `<option value="${s.id}">${s.code} - ${s.name}</option>`).join('')}
              </select>
              <select id="practiceDiffFilter" class="form-control" style="width: auto;">
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div id="practiceQuestionsContainer">
            ${this.generatePracticeCards(questions)}
          </div>
        </div>
      </div>
    `;
  }

  generatePracticeCards(questionsList) {
    if (!questionsList || questionsList.length === 0) {
      return `<p class="text-center py-4 text-muted">No practice questions available for this filter.</p>`;
    }

    const subjects = window.storage.getSubjects();

    return questionsList.map((q, idx) => {
      const sub = subjects.find(s => s.id === q.subjectId) || { code: 'SUB', color: '#4f46e5' };
      const cardId = `practice_q_${q.id}`;

      return `
        <div class="question-item-card" id="${cardId}">
          <div class="q-item-header">
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span class="badge" style="background:${sub.color}18; color:${sub.color}; font-weight:700;">${sub.code}</span>
              <span class="badge badge-neutral">${q.type.toUpperCase()}</span>
              <span class="badge badge-info">${q.difficulty}</span>
              <span class="badge badge-success">+${q.marks} Marks</span>
            </div>
            <button class="btn btn-outline-primary btn-sm" onclick="window.student.togglePracticeSolution('${cardId}')">
              <i class="fa-regular fa-lightbulb"></i> <span class="reveal-btn-text">Reveal Solution</span>
            </button>
          </div>

          <div class="q-item-title">${idx + 1}. ${q.title}</div>

          <!-- Options -->
          ${q.options && q.options.length ? `
            <div style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:1rem;">
              ${q.options.map((opt, optIdx) => `
                <div class="practice-opt-pill" style="padding:0.6rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-sm); font-size:0.875rem; background:#fff;">
                  <strong>${String.fromCharCode(65 + optIdx)}.</strong> ${opt}
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Hidden Solution Container -->
          <div class="practice-solution-box hidden" style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:var(--radius-sm); padding:1rem; margin-top:0.75rem;">
            <div style="color:#166534; font-weight:700; margin-bottom:0.35rem;">
              <i class="fa-solid fa-circle-check"></i> Correct Answer:
              <span style="font-weight:600; text-decoration:underline;">
                ${q.type === 'short_answer' ? q.correctAnswer : (Array.isArray(q.correctAnswer) ? q.correctAnswer.map(i => q.options[i]).join(', ') : q.options[q.correctAnswer])}
              </span>
            </div>
            ${q.explanation ? `
              <div style="color:#15803d; font-size:0.825rem;">
                <strong>Explanation:</strong> ${q.explanation}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  togglePracticeSolution(cardId) {
    const card = document.getElementById(cardId);
    if (!card) return;
    const box = card.querySelector(".practice-solution-box");
    const btnText = card.querySelector(".reveal-btn-text");
    if (!box) return;

    if (box.classList.contains("hidden")) {
      box.classList.remove("hidden");
      if (btnText) btnText.textContent = "Hide Solution";
    } else {
      box.classList.add("hidden");
      if (btnText) btnText.textContent = "Reveal Solution";
    }
  }

  bindPracticeFilters() {
    const search = document.getElementById("practiceSearchInput");
    const sub = document.getElementById("practiceSubjectFilter");
    const diff = document.getElementById("practiceDiffFilter");

    const apply = () => {
      const term = (search ? search.value : "").toLowerCase();
      const subject = sub ? sub.value : "all";
      const difficulty = diff ? diff.value : "all";

      const filtered = window.storage.getQuestions({
        search: term,
        subjectId: subject,
        difficulty: difficulty
      });

      const container = document.getElementById("practiceQuestionsContainer");
      if (container) container.innerHTML = this.generatePracticeCards(filtered);
    };

    if (search) search.addEventListener("input", apply);
    if (sub) sub.addEventListener("change", apply);
    if (diff) diff.addEventListener("change", apply);
  }

  // ==========================================
  // VIEW: PERFORMANCE HISTORY
  // ==========================================
  renderHistoryHTML() {
    const user = window.auth.getCurrentUser();
    const studentId = user ? user.id : "usr_student_1";
    const results = window.storage.getResults({ studentId });

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>My Performance History & Transcripts</h1>
          <p>Track your scorecards, passing records, and examination audit logs.</p>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Examination Title</th>
                  <th>Date & Time</th>
                  <th>Duration</th>
                  <th>Score Obtained</th>
                  <th>Percentage</th>
                  <th>Result Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${results.map(r => {
      const minutes = Math.floor(r.timeTakenSeconds / 60);
      const seconds = r.timeTakenSeconds % 60;
      return `
                    <tr>
                      <td><strong>${r.examTitle}</strong></td>
                      <td>${new Date(r.submittedAt).toLocaleString()}</td>
                      <td>${minutes}m ${seconds}s</td>
                      <td><strong>${r.score}</strong> / ${r.totalMarks}</td>
                      <td><strong>${r.percentage}%</strong></td>
                      <td>
                        <span class="badge ${r.passed ? 'badge-success' : 'badge-danger'}">
                          ${r.passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                      <td>
                        <button class="btn btn-outline-primary btn-sm" onclick="window.app.showScorecard('${r.id}')">
                          <i class="fa-solid fa-file-invoice"></i> View Scorecard
                        </button>
                      </td>
                    </tr>
                  `;
    }).join('')}
                ${results.length === 0 ? '<tr><td colspan="7" class="text-center py-4">You have not completed any examinations yet.</td></tr>' : ''}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // PRE-EXAM INSTRUCTIONS MODAL
  // ==========================================
  openPreExamModal(examId) {
    const exam = window.storage.getExamById(examId);
    if (!exam) {
      if (window.app) window.app.showToast("Exam not found!", "danger");
      return;
    }

    const subjects = window.storage.getSubjects();
    const sub = subjects.find(s => s.id === exam.subjectId) || { code: 'SUB', name: 'General' };

    const titleEl = document.getElementById("instructionExamTitle");
    if (titleEl) {
      titleEl.innerHTML = `<i class="fa-solid fa-clipboard-check"></i> ${exam.title}`;
    }

    const body = document.getElementById("instructionModalBody");
    if (body) {
      body.innerHTML = `
        <div style="background:var(--bg-body); padding:1rem; border-radius:var(--radius-md); margin-bottom:1.25rem;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; font-size:0.875rem;">
            <div><strong>Subject:</strong> ${sub.code} - ${sub.name}</div>
            <div><strong>Duration:</strong> ${exam.durationMinutes} Minutes</div>
            <div><strong>Total Questions:</strong> ${exam.questionIds ? exam.questionIds.length : 0}</div>
            <div><strong>Total Marks:</strong> ${exam.totalMarks}</div>
            <div><strong>Passing Marks:</strong> ${exam.passingMarks}</div>
            <div><strong>Negative Marking:</strong> ${exam.negativeMarking ? `Yes (-${exam.negativeDeduction} per wrong answer)` : 'No'}</div>
          </div>
        </div>

        <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:0.75rem;">Important Guidelines:</h4>
        <ul style="padding-left:1.25rem; font-size:0.85rem; color:var(--text-muted); line-height:1.6; margin-bottom:1.25rem;">
          ${(exam.instructions || [
          "Once started, the countdown timer cannot be paused.",
          "Navigating away or switching browser tabs triggers anti-cheat security flags.",
          "You can mark questions for review and return to them using the question palette.",
          "The test will automatically submit when time expires."
        ]).map(ins => `<li>${ins}</li>`).join('')}
        </ul>

        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:var(--radius-sm); padding:0.75rem; font-size:0.8rem; color:#92400e;">
          <i class="fa-solid fa-triangle-exclamation"></i> <strong>Note:</strong> Ensure you are in a quiet environment with a stable device before proceeding.
        </div>
      `;
    }

    const startBtn = document.getElementById("btnConfirmStartExam");
    if (startBtn) {
      startBtn.onclick = () => {
        window.app.closeModal("instructionsModal");
        this.startExamEngine(exam);
      };
    }

    window.app.openModal("instructionsModal");
  }

  // ==========================================
  // DISTRACTION-FREE EXAM TAKING ENGINE
  // ==========================================
  startExamEngine(exam) {
    if (!exam) return;
    this.activeExam = exam;
    this.currentQIndex = 0;
    this.studentAnswers = {};
    this.reviewFlags = {};
    this.visitedFlags = {};
    this.tabSwitchWarnings = 0;

    // Fetch questions
    let questions = (exam.questionIds || []).map(qid => window.storage.getQuestionById(qid)).filter(Boolean);

    // Fallback if exam question IDs are empty
    if (questions.length === 0) {
      questions = window.storage.getQuestions({ subjectId: exam.subjectId });
      if (questions.length === 0) {
        questions = window.storage.getQuestions().slice(0, 5);
      }
    }

    if (exam.shuffleQuestions) {
      // Shuffle array for randomization requirement
      questions = questions.sort(() => Math.random() - 0.5);
    }
    this.examQuestions = questions;

    if (this.examQuestions.length === 0) {
      window.app.showToast("No questions available for this exam! Please contact your teacher.", "danger");
      return;
    }

    // Mark first question as visited
    this.visitedFlags[this.examQuestions[0].id] = true;

    // Setup Header & Meta
    const titleEl = document.getElementById("engineExamTitle");
    if (titleEl) titleEl.textContent = exam.title;

    const subjects = window.storage.getSubjects();
    const sub = subjects.find(s => s.id === exam.subjectId);
    const badgeEl = document.getElementById("engineSubjectBadge");
    if (badgeEl) badgeEl.textContent = sub ? sub.code : 'EXAM';

    // Anti cheat banner reset
    const antiCheatBanner = document.getElementById("engineAntiCheatBanner");
    if (antiCheatBanner) antiCheatBanner.classList.add("hidden");
    const warningBadge = document.getElementById("engineWarningCount");
    if (warningBadge) warningBadge.textContent = "0";

    // Setup Timer
    this.totalDurationSeconds = (exam.durationMinutes || 15) * 60;
    this.remainingSeconds = this.totalDurationSeconds;
    this.startTimer();

    // Setup Anti-Cheat Listener
    this.setupAntiCheatListener();

    // Render Question View & Palette
    this.renderCurrentQuestion();
    this.renderQuestionPalette();

    // Reveal Exam Engine Modal Fullscreen
    const modal = document.getElementById("examEngineModal");
    if (modal) {
      modal.classList.remove("hidden");
      modal.style.display = "flex";
    }
    document.body.style.overflow = "hidden"; // lock background scrolling

    window.app.showToast("Exam started! Timer is running.", "info");
  }

  startTimer() {
    clearInterval(this.timerInterval);
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.remainingSeconds--;
      this.updateTimerDisplay();

      if (this.remainingSeconds <= 0) {
        clearInterval(this.timerInterval);
        window.app.showToast("Time is up! Exam automatically submitted.", "warning");
        this.submitExam(true);
      }
    }, 1000);
  }

  updateTimerDisplay() {
    const mins = Math.max(0, Math.floor(this.remainingSeconds / 60));
    const secs = Math.max(0, this.remainingSeconds % 60);
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const display = document.getElementById("engineTimerDisplay");
    const box = document.getElementById("engineTimerBox");
    if (display) display.textContent = formatted;

    // Visual warning when time is low (< 2 minutes)
    if (box) {
      if (this.remainingSeconds <= 120) {
        box.classList.add("timer-warning");
      } else {
        box.classList.remove("timer-warning");
      }
    }
  }

  setupAntiCheatListener() {
    if (this.boundVisibilityHandler) {
      document.removeEventListener("visibilitychange", this.boundVisibilityHandler);
    }

    this.boundVisibilityHandler = () => {
      if (document.hidden && this.activeExam) {
        this.tabSwitchWarnings++;
        const banner = document.getElementById("engineAntiCheatBanner");
        const countBadge = document.getElementById("engineWarningCount");
        if (banner) banner.classList.remove("hidden");
        if (countBadge) countBadge.textContent = this.tabSwitchWarnings;
        window.app.showToast(`Warning! Window or tab switch detected (${this.tabSwitchWarnings})`, "danger");
      }
    };

    document.addEventListener("visibilitychange", this.boundVisibilityHandler);
  }

  renderCurrentQuestion() {
    if (!this.examQuestions || this.examQuestions.length === 0) return;
    const q = this.examQuestions[this.currentQIndex];
    if (!q) return;

    this.visitedFlags[q.id] = true;

    // Meta Bar
    const qNumEl = document.getElementById("currentQNum");
    const totalQEl = document.getElementById("totalQNum");
    if (qNumEl) qNumEl.textContent = this.currentQIndex + 1;
    if (totalQEl) totalQEl.textContent = this.examQuestions.length;

    const typeLabel = q.type === 'single' ? 'Single Choice MCQ' : (q.type === 'multiple' ? 'Multiple Choice (Checkboxes)' : (q.type === 'true_false' ? 'True / False' : 'Short Answer'));
    const typeBadge = document.getElementById("currentQTypeBadge");
    const marksBadge = document.getElementById("currentQMarksBadge");
    if (typeBadge) typeBadge.textContent = typeLabel;
    if (marksBadge) marksBadge.textContent = `+${q.marks} Marks`;

    // Question Title
    const titleEl = document.getElementById("currentQTitle");
    if (titleEl) titleEl.textContent = q.title;

    // Options Container
    const optionsContainer = document.getElementById("currentQOptionsContainer");
    if (optionsContainer) {
      optionsContainer.innerHTML = "";

      const userAns = this.studentAnswers[q.id];

      if (q.type === "single" || q.type === "true_false") {
        const opts = q.type === "true_false" ? ["True", "False"] : (q.options || []);
        optionsContainer.innerHTML = opts.map((opt, idx) => {
          const isSelected = userAns === idx;
          return `
            <div class="option-choice-item ${isSelected ? 'selected' : ''}" onclick="window.student.selectOption(${idx})">
              <div class="option-indicator">${isSelected ? '<i class="fa-solid fa-check"></i>' : String.fromCharCode(65 + idx)}</div>
              <div class="option-text-val">${opt}</div>
            </div>
          `;
        }).join('');
      } else if (q.type === "multiple") {
        const opts = q.options || [];
        const selectedArr = Array.isArray(userAns) ? userAns : [];
        optionsContainer.innerHTML = opts.map((opt, idx) => {
          const isSelected = selectedArr.includes(idx);
          return `
            <div class="option-choice-item type-checkbox ${isSelected ? 'selected' : ''}" onclick="window.student.toggleMultiOption(${idx})">
              <div class="option-indicator">${isSelected ? '<i class="fa-solid fa-check"></i>' : ''}</div>
              <div class="option-text-val">${opt}</div>
            </div>
          `;
        }).join('');
      } else if (q.type === "short_answer") {
        optionsContainer.innerHTML = `
          <div class="form-group" style="margin-top:1rem;">
            <label style="font-size:0.9rem; font-weight:600;">Type your answer below:</label>
            <input type="text" id="engineShortAnswerInput" class="form-control" value="${userAns || ''}" placeholder="Enter response..." oninput="window.student.recordShortAnswer(this.value)" style="font-size:1.05rem; padding:0.85rem;" />
          </div>
        `;
      }
    }

    // Review Button text
    const isReviewed = !!this.reviewFlags[q.id];
    const reviewBtnText = document.getElementById("btnMarkReviewText");
    if (reviewBtnText) reviewBtnText.textContent = isReviewed ? "Unmark Review" : "Mark for Review";

    // Nav buttons
    const prevBtn = document.getElementById("btnPrevQ");
    const nextBtn = document.getElementById("btnNextQ");

    if (prevBtn) prevBtn.disabled = this.currentQIndex === 0;

    if (nextBtn) {
      const isLast = this.currentQIndex === this.examQuestions.length - 1;
      if (isLast) {
        nextBtn.innerHTML = `Finish & Submit <i class="fa-solid fa-circle-check"></i>`;
        nextBtn.className = "btn btn-success";
      } else {
        nextBtn.innerHTML = `Next <i class="fa-solid fa-arrow-right"></i>`;
        nextBtn.className = "btn btn-primary";
      }
    }

    this.renderQuestionPalette();
  }

  selectOption(idx) {
    const q = this.examQuestions[this.currentQIndex];
    if (!q) return;
    this.studentAnswers[q.id] = idx;
    this.renderCurrentQuestion();
  }

  toggleMultiOption(idx) {
    const q = this.examQuestions[this.currentQIndex];
    if (!q) return;
    let selected = Array.isArray(this.studentAnswers[q.id]) ? [...this.studentAnswers[q.id]] : [];
    if (selected.includes(idx)) {
      selected = selected.filter(i => i !== idx);
    } else {
      selected.push(idx);
    }
    this.studentAnswers[q.id] = selected;
    this.renderCurrentQuestion();
  }

  recordShortAnswer(val) {
    const q = this.examQuestions[this.currentQIndex];
    if (!q) return;
    this.studentAnswers[q.id] = val.trim();
    this.renderQuestionPalette();
  }

  clearCurrentAnswer() {
    const q = this.examQuestions[this.currentQIndex];
    if (!q) return;
    delete this.studentAnswers[q.id];
    this.renderCurrentQuestion();
  }

  toggleMarkReview() {
    const q = this.examQuestions[this.currentQIndex];
    if (!q) return;
    this.reviewFlags[q.id] = !this.reviewFlags[q.id];
    this.renderCurrentQuestion();
  }

  navigateQuestion(delta) {
    const newIdx = this.currentQIndex + delta;
    if (newIdx >= this.examQuestions.length) {
      // Reached past end: prompt finish
      this.confirmFinishExam();
      return;
    }
    if (newIdx >= 0 && newIdx < this.examQuestions.length) {
      this.currentQIndex = newIdx;
      this.renderCurrentQuestion();
    }
  }

  jumpToQuestion(index) {
    if (index >= 0 && index < this.examQuestions.length) {
      this.currentQIndex = index;
      this.renderCurrentQuestion();
    }
  }

  renderQuestionPalette() {
    const grid = document.getElementById("enginePaletteGrid");
    if (!grid) return;

    let answeredCount = 0;
    let reviewCount = 0;
    let notAnsweredCount = 0;

    grid.innerHTML = this.examQuestions.map((q, idx) => {
      const isCurrent = idx === this.currentQIndex;
      const ans = this.studentAnswers[q.id];
      const isAnswered = ans !== undefined && ans !== "" && (!Array.isArray(ans) || ans.length > 0);
      const isReview = !!this.reviewFlags[q.id];
      const isVisited = !!this.visitedFlags[q.id];

      let statusClass = "status-not-visited";
      if (isReview) {
        statusClass = "status-review";
        reviewCount++;
      } else if (isAnswered) {
        statusClass = "status-answered";
        answeredCount++;
      } else if (isVisited) {
        statusClass = "status-not-answered";
        notAnsweredCount++;
      }

      return `
        <button class="palette-q-btn ${statusClass} ${isCurrent ? 'current' : ''}" onclick="window.student.jumpToQuestion(${idx})" title="Question ${idx + 1}">
          ${idx + 1}
        </button>
      `;
    }).join('');

    const summaryBox = document.getElementById("paletteSummaryBox");
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:0.3rem;">
          <span>Answered:</span> <strong>${answeredCount} / ${this.examQuestions.length}</strong>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.3rem;">
          <span>Marked for Review:</span> <strong>${reviewCount}</strong>
        </div>
        <div style="display:flex; justify-content:space-between;">
          <span>Unanswered:</span> <strong>${this.examQuestions.length - answeredCount}</strong>
        </div>
      `;
    }
  }

  confirmFinishExam() {
    const totalQ = this.examQuestions.length;
    let answeredCount = 0;
    this.examQuestions.forEach(q => {
      const ans = this.studentAnswers[q.id];
      if (ans !== undefined && ans !== "" && (!Array.isArray(ans) || ans.length > 0)) {
        answeredCount++;
      }
    });

    const unanswered = totalQ - answeredCount;
    const msg = unanswered > 0
      ? `You have answered ${answeredCount} of ${totalQ} questions (${unanswered} unanswered).\n\nAre you sure you want to finish and submit your exam?`
      : `You have answered all ${totalQ} questions!\n\nSubmit now for automated grading and instant scorecard?`;

    if (confirm(msg)) {
      this.submitExam(false);
    }
  }

  // ==========================================
  // AUTOMATIC EVALUATION & SCORING ENGINE
  // ==========================================
  submitExam(isAuto = false) {
    clearInterval(this.timerInterval);
    if (this.boundVisibilityHandler) {
      document.removeEventListener("visibilitychange", this.boundVisibilityHandler);
    }

    const exam = this.activeExam;
    if (!exam) return;

    const user = window.auth.getCurrentUser();
    const studentId = user ? user.id : "usr_student_1";
    const studentName = user ? user.name : "Alex Rivera";

    let totalScore = 0;
    const evaluation = [];

    this.examQuestions.forEach(q => {
      const studentAns = this.studentAnswers[q.id];
      let isCorrect = false;

      if (q.type === "single" || q.type === "true_false") {
        isCorrect = studentAns === q.correctAnswer;
      } else if (q.type === "multiple") {
        const correctSet = new Set(Array.isArray(q.correctAnswer) ? q.correctAnswer : []);
        const studentSet = new Set(Array.isArray(studentAns) ? studentAns : []);
        isCorrect = correctSet.size === studentSet.size && [...correctSet].every(x => studentSet.has(x));
      } else if (q.type === "short_answer") {
        if (typeof studentAns === "string" && typeof q.correctAnswer === "string") {
          isCorrect = studentAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
        }
      }

      let marksAwarded = 0;
      if (isCorrect) {
        marksAwarded = q.marks;
      } else if (studentAns !== undefined && studentAns !== "" && (!Array.isArray(studentAns) || studentAns.length > 0)) {
        // Answered incorrectly -> check if negative marking applies
        if (exam.negativeMarking && exam.negativeDeduction > 0) {
          marksAwarded = -parseFloat(exam.negativeDeduction);
        }
      }

      totalScore += marksAwarded;
      evaluation.push({
        questionId: q.id,
        isCorrect,
        marksAwarded,
        studentAnswer: studentAns
      });
    });

    // Score cannot be less than 0
    totalScore = Math.max(0, Math.round(totalScore * 100) / 100);
    const percentage = exam.totalMarks > 0 ? parseFloat(((totalScore / exam.totalMarks) * 100).toFixed(1)) : 0;
    const passed = totalScore >= exam.passingMarks;
    const timeTakenSeconds = Math.max(1, this.totalDurationSeconds - this.remainingSeconds);

    const resultRecord = {
      examId: exam.id,
      studentId,
      studentName,
      examTitle: exam.title,
      subjectId: exam.subjectId,
      totalMarks: exam.totalMarks,
      score: totalScore,
      percentage,
      passingMarks: exam.passingMarks,
      passed,
      timeTakenSeconds,
      tabSwitchCount: this.tabSwitchWarnings,
      answers: this.studentAnswers,
      evaluation
    };

    const savedResult = window.storage.saveResult(resultRecord);

    // Close Exam Engine Modal
    const engineModal = document.getElementById("examEngineModal");
    if (engineModal) {
      engineModal.classList.add("hidden");
      engineModal.style.display = "none";
    }
    document.body.style.overflow = "auto";
    this.activeExam = null;

    // Toast and show scorecard
    window.app.showToast(`Exam submitted! Score: ${totalScore}/${exam.totalMarks} (${percentage}%)`, passed ? "success" : "warning");

    // Refresh student view
    this.renderView(this.currentTab || "overview");

    // Display instant Scorecard Modal
    if (savedResult && savedResult.id) {
      window.app.showScorecard(savedResult.id);
    }
  }
}

if (typeof window !== "undefined") {
  window.student = new StudentController();
}
if (typeof global !== "undefined") {
  global.student = global.student || (typeof window !== "undefined" ? window.student : new StudentController());
}
