/**
 * ExamGuru - Teacher Dashboard Controller
 * Handles Question Bank authoring, Exam creation/configuration, student assignment, and grading analytics.
 */

class TeacherController {
  constructor() {
    this.currentTab = "overview";
    this.currentEditingQuestionOptions = [];
  }

  renderView(tab = "overview") {
    this.currentTab = tab;
    const container = document.getElementById("mainContent");
    if (!container) return;

    switch (tab) {
      case "overview":
        container.innerHTML = this.renderOverviewHTML();
        break;
      case "questions":
        container.innerHTML = this.renderQuestionsHTML();
        this.bindQuestionFilters();
        break;
      case "exams":
        container.innerHTML = this.renderExamsHTML();
        break;
      case "analytics":
        container.innerHTML = this.renderAnalyticsHTML();
        this.bindAnalyticsFilters();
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
    // Teacher sees their own created exams and student submissions for their exams
    const allExams = window.storage.getExams({ teacherId: user ? user.id : null });
    const allQuestions = window.storage.getQuestions({ teacherId: user ? user.id : null });
    
    // Submissions for this teacher's exams
    const teacherExamIds = allExams.map(e => e.id);
    const allResults = window.storage.getResults().filter(r => teacherExamIds.includes(r.examId));

    const passedSubs = allResults.filter(s => s.passed);
    const avgScore = allResults.length > 0 ? (allResults.reduce((a, b) => a + (b.percentage || 0), 0) / allResults.length).toFixed(1) : 0;

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Faculty Instructor Dashboard</h1>
          <p>Welcome back, <strong>${user ? user.name : 'Professor'}</strong> (${user ? (user.department || 'Faculty') : ''}). Manage assessments, author questions, and review student scorecards.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.teacher.openCreateExamModal()">
            <i class="fa-solid fa-calendar-plus"></i> Create Exam
          </button>
          <button class="btn btn-secondary" onclick="window.teacher.openAddQuestionModal()">
            <i class="fa-solid fa-circle-question"></i> Add Question
          </button>
        </div>
      </div>

      <!-- Stat Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Active Exams</span>
            <span class="stat-value">${allExams.length}</span>
            <span class="stat-sub">${allExams.filter(e => e.status === 'published').length} published tests</span>
          </div>
          <div class="stat-icon icon-indigo"><i class="fa-solid fa-file-signature"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Question Bank</span>
            <span class="stat-value">${allQuestions.length}</span>
            <span class="stat-sub">Across all curriculum subjects</span>
          </div>
          <div class="stat-icon icon-blue"><i class="fa-solid fa-database"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Student Submissions</span>
            <span class="stat-value">${allResults.length}</span>
            <span class="stat-sub">${passedSubs.length} candidate passes</span>
          </div>
          <div class="stat-icon icon-emerald"><i class="fa-solid fa-users"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Average Score</span>
            <span class="stat-value">${avgScore}%</span>
            <span class="stat-sub">Overall student mastery</span>
          </div>
          <div class="stat-icon icon-amber"><i class="fa-solid fa-chart-pie"></i></div>
        </div>
      </div>

      <!-- Quick Action Panels: Active Exams -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i class="fa-solid fa-bolt"></i> Active Department Examinations</h3>
          <button class="btn btn-outline-primary btn-sm" onclick="window.app.navigate('exams')">Exam Builder Console</button>
        </div>
        <div class="card-body">
          <div class="exam-cards-grid">
            ${allExams.slice(0, 3).map(e => this.renderExamCardHTML(e)).join('')}
            ${allExams.length === 0 ? '<p class="text-muted">No exams created yet. Click "Create Exam" to begin.</p>' : ''}
          </div>
        </div>
      </div>

      <!-- Recent Student Submissions with Direct Review Sheet Access -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i class="fa-solid fa-file-invoice"></i> Recent Student Submissions & Answer Sheets</h3>
          <button class="btn btn-outline-secondary btn-sm" onclick="window.app.navigate('analytics')">View All Submissions</button>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Exam Title</th>
                  <th>Submitted At</th>
                  <th>Score / Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Review Sheet</th>
                </tr>
              </thead>
              <tbody>
                ${this.generateSubmissionRows(allResults.slice(0, 5))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // VIEW: QUESTION BANK
  // ==========================================
  renderQuestionsHTML() {
    const subjects = window.storage.getSubjects();
    const questions = window.storage.getQuestions();

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Question Bank Repository</h1>
          <p>Author, categorize, and organize multi-format questions with automated evaluation criteria.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.teacher.openAddQuestionModal()">
            <i class="fa-solid fa-plus"></i> Add New Question
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="toolbar-bar">
            <div class="search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" id="qSearchInput" placeholder="Search questions by keyword or concept..." />
            </div>
            <div class="filter-group">
              <select id="qSubjectFilter" class="form-control" style="width: auto;">
                <option value="all">All Subjects</option>
                ${subjects.map(s => `<option value="${s.id}">${s.code} - ${s.name}</option>`).join('')}
              </select>
              <select id="qTypeFilter" class="form-control" style="width: auto;">
                <option value="all">All Types</option>
                <option value="single">Single Choice MCQ</option>
                <option value="multiple">Multiple Choice (Checkboxes)</option>
                <option value="true_false">True / False</option>
                <option value="short_answer">Short Answer</option>
              </select>
              <select id="qDifficultyFilter" class="form-control" style="width: auto;">
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div id="questionsListContainer">
            ${this.generateQuestionCards(questions)}
          </div>
        </div>
      </div>
    `;
  }

  generateQuestionCards(questionsList) {
    if (!questionsList || questionsList.length === 0) {
      return `<div style="text-align:center; padding: 3rem 1rem; color:var(--text-muted);">
        <i class="fa-solid fa-circle-question" style="font-size:2.5rem; margin-bottom:1rem; opacity:0.4;"></i>
        <p>No questions found matching your filter criteria.</p>
      </div>`;
    }

    const subjects = window.storage.getSubjects();

    return questionsList.map(q => {
      const sub = subjects.find(s => s.id === q.subjectId) || { code: 'SUB', name: 'General', color: '#4f46e5' };
      const diffBadge = q.difficulty === 'easy' ? 'badge-success' : (q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning');
      const typeLabel = q.type === 'single' ? 'Single Choice MCQ' : (q.type === 'multiple' ? 'Multi-Select MCQ' : (q.type === 'true_false' ? 'True / False' : 'Short Answer'));

      return `
        <div class="question-item-card">
          <div class="q-item-header">
            <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
              <span class="badge" style="background:${sub.color}18; color:${sub.color}; font-weight:700;">${sub.code}</span>
              <span class="badge badge-info">${typeLabel}</span>
              <span class="badge ${diffBadge}">${q.difficulty.toUpperCase()}</span>
              <span class="badge badge-neutral">+${q.marks} Marks</span>
            </div>
            <div class="table-actions">
              <button class="action-icon-btn" title="Edit Question" onclick="window.teacher.openEditQuestionModal('${q.id}')">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="action-icon-btn danger" title="Delete Question" onclick="window.teacher.deleteQuestion('${q.id}')">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>

          <div class="q-item-title">${q.title}</div>

          <!-- Options Preview -->
          ${q.type !== 'short_answer' && q.options ? `
            <div class="q-options-preview">
              ${q.options.map((opt, idx) => {
                let isCorrect = false;
                if (q.type === 'multiple') {
                  isCorrect = Array.isArray(q.correctAnswer) && q.correctAnswer.includes(idx);
                } else {
                  isCorrect = q.correctAnswer === idx;
                }
                return `
                  <div class="q-option-pill ${isCorrect ? 'is-correct' : ''}">
                    <i class="fa-solid ${isCorrect ? 'fa-check' : 'fa-circle-dot'}" style="font-size:0.75rem;"></i>
                    <span>${opt}</span>
                    ${isCorrect ? '<strong style="margin-left:auto; font-size:0.7rem;">[CORRECT]</strong>' : ''}
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div style="margin-bottom:0.75rem; font-size:0.85rem;">
              <strong>Correct Answer:</strong> <code style="background:#f1f5f9; padding:0.2rem 0.5rem; border-radius:4px;">${q.correctAnswer}</code>
            </div>
          `}

          ${q.explanation ? `
            <div class="text-muted" style="font-size:0.8rem; background:#f8fafc; padding:0.6rem 0.85rem; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
              <i class="fa-regular fa-lightbulb" style="color:var(--warning);"></i> <strong>Explanation:</strong> ${q.explanation}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  bindQuestionFilters() {
    const searchInput = document.getElementById("qSearchInput");
    const subFilter = document.getElementById("qSubjectFilter");
    const typeFilter = document.getElementById("qTypeFilter");
    const diffFilter = document.getElementById("qDifficultyFilter");

    const apply = () => {
      const term = (searchInput ? searchInput.value : "").toLowerCase();
      const subject = subFilter ? subFilter.value : "all";
      const type = typeFilter ? typeFilter.value : "all";
      const difficulty = diffFilter ? diffFilter.value : "all";

      const filtered = window.storage.getQuestions({
        search: term,
        subjectId: subject,
        type: type,
        difficulty: difficulty
      });

      const container = document.getElementById("questionsListContainer");
      if (container) container.innerHTML = this.generateQuestionCards(filtered);
    };

    if (searchInput) searchInput.addEventListener("input", apply);
    if (subFilter) subFilter.addEventListener("change", apply);
    if (typeFilter) typeFilter.addEventListener("change", apply);
    if (diffFilter) diffFilter.addEventListener("change", apply);
  }

  // ==========================================
  // VIEW: EXAMS MANAGEMENT (EXAM BUILDER)
  // ==========================================
  renderExamsHTML() {
    const user = window.auth.getCurrentUser();
    const exams = window.storage.getExams({ teacherId: user ? user.id : null });

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Exam Builder & Assessment Management</h1>
          <p>Assemble custom tests, configure duration, assign question banks, and monitor student evaluations.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.teacher.openCreateExamModal()">
            <i class="fa-solid fa-plus-circle"></i> Create New Examination
          </button>
        </div>
      </div>

      <!-- Quick Exam Builder Action Card -->
      <div class="card" style="background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%); border-left: 4px solid var(--primary); margin-bottom: 2rem;">
        <div class="card-body" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div>
            <h3 style="font-size:1.25rem; font-weight:800; color:var(--text-main); margin-bottom:0.25rem;">
              <i class="fa-solid fa-calendar-plus" style="color:var(--primary);"></i> Exam Builder Console
            </h3>
            <p style="color:var(--text-muted); font-size:0.875rem;">
              Create timed quizzes with multi-type questions, negative marking, randomized question shuffling, and automated grading.
            </p>
          </div>
          <button class="btn btn-primary btn-lg" onclick="window.teacher.openCreateExamModal()">
            <i class="fa-solid fa-plus-circle"></i> Launch Exam Builder
          </button>
        </div>
      </div>

      <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:1rem; color:var(--text-main);">
        <i class="fa-solid fa-list-check"></i> Published & Draft Assessments (${exams.length})
      </h3>

      <div class="exam-cards-grid">
        ${exams.map(e => this.renderExamCardHTML(e)).join('')}
        ${exams.length === 0 ? '<div style="grid-column: 1/-1; text-align:center; padding:3rem;"><p>No exams created yet. Click "Launch Exam Builder" to create your first exam.</p></div>' : ''}
      </div>
    `;
  }

  renderExamCardHTML(e) {
    const subjects = window.storage.getSubjects();
    const sub = subjects.find(s => s.id === e.subjectId) || { code: 'EXAM', name: 'General', color: '#4f46e5' };
    const isPublished = e.status === "published";

    return `
      <div class="exam-card">
        <div class="exam-card-header">
          <span class="exam-subject-tag" style="background:${sub.color || '#4f46e5'};">
            ${sub.code}
          </span>
          <span class="badge ${isPublished ? 'badge-success' : 'badge-neutral'}">
            ${e.status.toUpperCase()}
          </span>
        </div>

        <h3 class="exam-card-title">${e.title}</h3>
        <p class="exam-card-desc">${e.description || 'Comprehensive assessment designed for academic evaluation.'}</p>

        <div class="exam-meta-pills">
          <div class="meta-pill"><i class="fa-regular fa-clock"></i> <strong>${e.durationMinutes}</strong> mins</div>
          <div class="meta-pill"><i class="fa-solid fa-circle-question"></i> <strong>${e.questionIds ? e.questionIds.length : 0}</strong> Qs</div>
          <div class="meta-pill"><i class="fa-solid fa-star"></i> <strong>${e.totalMarks}</strong> Marks</div>
          <div class="meta-pill"><i class="fa-solid fa-flag-checkered"></i> Pass: <strong>${e.passingMarks}</strong></div>
          ${e.negativeMarking ? `<div class="meta-pill text-danger"><i class="fa-solid fa-circle-minus"></i> -${e.negativeDeduction} neg</div>` : ''}
        </div>

        <div class="exam-card-footer" style="flex-direction:column; gap:0.6rem; align-items:stretch;">
          <div style="display:flex; gap:0.5rem;">
            <button class="btn btn-sm btn-outline-primary" style="flex:1;" onclick="window.teacher.viewExamSubmissions('${e.id}')" title="View Submissions & Candidate Answer Sheets">
              <i class="fa-solid fa-file-invoice"></i> View Submissions
            </button>
            <button class="btn btn-sm ${isPublished ? 'btn-outline-secondary' : 'btn-success'}" onclick="window.teacher.togglePublish('${e.id}')">
              <i class="fa-solid ${isPublished ? 'fa-eye-slash' : 'fa-upload'}"></i> ${isPublished ? 'Unpublish' : 'Publish'}
            </button>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.4rem;">
            <button class="action-icon-btn" title="Edit Exam" onclick="window.teacher.openEditExamModal('${e.id}')">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="action-icon-btn danger" title="Delete Exam" onclick="window.teacher.deleteExam('${e.id}')">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  viewExamSubmissions(examId) {
    this.currentTab = "analytics";
    window.app.navigate("analytics");
    setTimeout(() => {
      const select = document.getElementById("teacherExamFilter");
      if (select) {
        select.value = examId;
        select.dispatchEvent(new Event("change"));
      }
    }, 100);
  }

  // ==========================================
  // VIEW: ANALYTICS & RESULTS (REVIEW SHEETS)
  // ==========================================
  renderAnalyticsHTML() {
    const user = window.auth.getCurrentUser();
    // Teacher sees their own exams and submissions for their exams
    const allExams = window.storage.getExams({ teacherId: user ? user.id : null });
    const teacherExamIds = allExams.map(e => e.id);
    const submissions = window.storage.getResults().filter(r => teacherExamIds.includes(r.examId));

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Student Results & Grading Analytics</h1>
          <p>Review student answer submissions, scorecard breakdowns, and inspect individual answer sheets.</p>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="toolbar-bar">
            <div class="search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" id="teacherAnalyticsSearch" placeholder="Search by student name or exam title..." />
            </div>
            <div class="filter-group">
              <select id="teacherExamFilter" class="form-control" style="width: auto;">
                <option value="all">All Examinations (${allExams.length})</option>
                ${allExams.map(e => `<option value="${e.id}">${e.title}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Exam Title</th>
                  <th>Submitted At</th>
                  <th>Time Taken</th>
                  <th>Security Flags</th>
                  <th>Score / Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Review Sheet</th>
                </tr>
              </thead>
              <tbody id="teacherAnalyticsTableBody">
                ${this.generateSubmissionRows(submissions)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  generateSubmissionRows(subs) {
    if (!subs || subs.length === 0) {
      return `<tr><td colspan="9" style="text-align:center; padding:2.5rem; color:var(--text-muted);"><i class="fa-solid fa-file-circle-xmark" style="font-size:2rem; margin-bottom:0.5rem; opacity:0.5;"></i><p>No student exam submissions match criteria.</p></td></tr>`;
    }

    return subs.map(r => {
      const minutes = Math.floor((r.timeTakenSeconds || 0) / 60);
      const seconds = (r.timeTakenSeconds || 0) % 60;
      return `
        <tr>
          <td>
            <div class="table-user-cell">
              <div class="table-user-avatar" style="background:#e0e7ff; color:#4338ca; display:flex; align-items:center; justify-content:center; font-weight:700; border-radius:50%; width:34px; height:34px;">
                ${(r.studentName || 'S').charAt(0)}
              </div>
              <div>
                <strong>${r.studentName}</strong>
                <div class="text-muted" style="font-size:0.75rem;">${r.studentId || 'Student'}</div>
              </div>
            </div>
          </td>
          <td><strong>${r.examTitle}</strong></td>
          <td>${new Date(r.submittedAt).toLocaleString()}</td>
          <td>${minutes}m ${seconds}s</td>
          <td>
            ${r.tabSwitchCount > 0 ? `<span class="badge badge-danger">${r.tabSwitchCount} tab switch(es)</span>` : '<span class="badge badge-success">Clean</span>'}
          </td>
          <td><strong>${r.score}</strong> / ${r.totalMarks}</td>
          <td><strong>${r.percentage}%</strong></td>
          <td>
            <span class="badge ${r.passed ? 'badge-success' : 'badge-danger'}">
              ${r.passed ? 'PASSED' : 'FAILED'}
            </span>
          </td>
          <td>
            <button class="btn btn-outline-primary btn-sm" onclick="window.app.showScorecard('${r.id}')" title="Inspect Candidate Answer Sheet">
              <i class="fa-solid fa-file-invoice"></i> Review Sheet
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  bindAnalyticsFilters() {
    const search = document.getElementById("teacherAnalyticsSearch");
    const examFilter = document.getElementById("teacherExamFilter");
    const user = window.auth.getCurrentUser();
    const teacherExams = window.storage.getExams({ teacherId: user ? user.id : null });
    const teacherExamIds = teacherExams.map(e => e.id);

    const apply = () => {
      let subs = window.storage.getResults().filter(r => teacherExamIds.includes(r.examId));

      const term = (search ? search.value : "").toLowerCase();
      const examId = examFilter ? examFilter.value : "all";

      if (examId !== "all") subs = subs.filter(s => s.examId === examId);
      if (term) subs = subs.filter(s => s.studentName.toLowerCase().includes(term) || s.examTitle.toLowerCase().includes(term));

      const body = document.getElementById("teacherAnalyticsTableBody");
      if (body) body.innerHTML = this.generateSubmissionRows(subs);
    };

    if (search) search.addEventListener("input", apply);
    if (examFilter) examFilter.addEventListener("change", apply);
  }

  // ==========================================
  // QUESTION MODAL BUILDER
  // ==========================================
  openAddQuestionModal() {
    const subjects = window.storage.getSubjects();
    const select = document.getElementById("qSubjectSelect");
    if (select) {
      select.innerHTML = subjects.map(s => `<option value="${s.id}">${s.code} - ${s.name}</option>`).join('');
    }

    document.getElementById("questionModalTitle").innerHTML = `<i class="fa-solid fa-circle-question"></i> Create Question`;
    document.getElementById("questionIdInput").value = "";
    document.getElementById("qTitleInput").value = "";
    document.getElementById("qMarksInput").value = "2";
    document.getElementById("qDifficultySelect").value = "medium";
    document.getElementById("qTypeSelect").value = "single";
    document.getElementById("qExplanationInput").value = "";

    this.currentEditingQuestionOptions = ["Option A", "Option B", "Option C", "Option D"];
    this.renderAnswersBuilderUI("single", 0);
    window.app.openModal("questionModal");
  }

  openEditQuestionModal(id) {
    const q = window.storage.getQuestionById(id);
    if (!q) return;

    const subjects = window.storage.getSubjects();
    const select = document.getElementById("qSubjectSelect");
    if (select) {
      select.innerHTML = subjects.map(s => `<option value="${s.id}" ${s.id === q.subjectId ? 'selected' : ''}>${s.code} - ${s.name}</option>`).join('');
    }

    document.getElementById("questionModalTitle").innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Edit Question`;
    document.getElementById("questionIdInput").value = q.id;
    document.getElementById("qTitleInput").value = q.title;
    document.getElementById("qMarksInput").value = q.marks;
    document.getElementById("qDifficultySelect").value = q.difficulty;
    document.getElementById("qTypeSelect").value = q.type;
    document.getElementById("qExplanationInput").value = q.explanation || "";

    this.currentEditingQuestionOptions = q.options && q.options.length ? [...q.options] : ["Option A", "Option B"];
    this.renderAnswersBuilderUI(q.type, q.correctAnswer);
    window.app.openModal("questionModal");
  }

  onQuestionTypeChange(type) {
    this.renderAnswersBuilderUI(type, type === "multiple" ? [0] : (type === "short_answer" ? "" : 0));
  }

  renderAnswersBuilderUI(type, currentCorrect) {
    const container = document.getElementById("qAnswersContainer");
    if (!container) return;

    if (type === "single" || type === "multiple") {
      const isMulti = type === "multiple";
      const correctArr = Array.isArray(currentCorrect) ? currentCorrect : [currentCorrect];

      container.innerHTML = `
        <div style="margin-bottom:0.75rem; display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Answer Choices (${isMulti ? 'Select all correct answers' : 'Select one correct answer'})</label>
          <button type="button" class="btn btn-outline-primary btn-sm" onclick="window.teacher.addOptionField('${type}')">
            <i class="fa-solid fa-plus"></i> Add Option
          </button>
        </div>
        <div id="optionsInputsList" style="display:flex; flex-direction:column; gap:0.6rem;">
          ${this.currentEditingQuestionOptions.map((opt, idx) => `
            <div style="display:flex; align-items:center; gap:0.6rem;">
              <input type="${isMulti ? 'checkbox' : 'radio'}" name="correctChoiceRadio" value="${idx}" ${correctArr.includes(idx) ? 'checked' : ''} style="width:18px; height:18px; cursor:pointer;" title="Mark as correct" />
              <input type="text" class="form-control opt-text-input" data-index="${idx}" value="${opt}" placeholder="Option text..." required />
              ${this.currentEditingQuestionOptions.length > 2 ? `
                <button type="button" class="action-icon-btn danger" onclick="window.teacher.removeOptionField(${idx}, '${type}')">
                  <i class="fa-solid fa-xmark"></i>
                </button>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `;
    } else if (type === "true_false") {
      const isTrue = currentCorrect === 0 || currentCorrect === true || currentCorrect === "0";
      container.innerHTML = `
        <div class="form-group">
          <label>Correct Answer *</label>
          <div style="display:flex; gap:1.5rem; margin-top:0.4rem;">
            <label class="checkbox-label">
              <input type="radio" name="tfCorrectRadio" value="0" ${isTrue ? 'checked' : ''} />
              <span>True</span>
            </label>
            <label class="checkbox-label">
              <input type="radio" name="tfCorrectRadio" value="1" ${!isTrue ? 'checked' : ''} />
              <span>False</span>
            </label>
          </div>
        </div>
      `;
    } else if (type === "short_answer") {
      container.innerHTML = `
        <div class="form-group">
          <label>Expected Correct Answer / Key Term *</label>
          <input type="text" id="shortAnswerCorrectInput" class="form-control" value="${currentCorrect || ''}" placeholder="e.g. Document Object Model" required />
          <small class="text-muted">Student answers will be evaluated case-insensitively.</small>
        </div>
      `;
    }
  }

  addOptionField(type) {
    this.syncOptionsFromInputs();
    this.currentEditingQuestionOptions.push(`Option ${String.fromCharCode(65 + this.currentEditingQuestionOptions.length)}`);
    this.renderAnswersBuilderUI(type, 0);
  }

  removeOptionField(idx, type) {
    this.syncOptionsFromInputs();
    this.currentEditingQuestionOptions.splice(idx, 1);
    this.renderAnswersBuilderUI(type, 0);
  }

  syncOptionsFromInputs() {
    const inputs = document.querySelectorAll(".opt-text-input");
    if (inputs.length > 0) {
      this.currentEditingQuestionOptions = Array.from(inputs).map(inp => inp.value);
    }
  }

  handleSaveQuestion(e) {
    if (e && e.preventDefault) e.preventDefault();
    const id = document.getElementById("questionIdInput").value;
    const subjectId = document.getElementById("qSubjectSelect").value;
    const type = document.getElementById("qTypeSelect").value;
    const difficulty = document.getElementById("qDifficultySelect").value;
    const title = document.getElementById("qTitleInput").value.trim();
    const marks = parseFloat(document.getElementById("qMarksInput").value) || 2;
    const explanation = document.getElementById("qExplanationInput").value.trim();

    let options = [];
    let correctAnswer = null;

    if (type === "single") {
      this.syncOptionsFromInputs();
      options = [...this.currentEditingQuestionOptions];
      const selected = document.querySelector('input[name="correctChoiceRadio"]:checked');
      if (!selected) {
        window.app.showToast("Please mark one correct option!", "warning");
        return;
      }
      correctAnswer = parseInt(selected.value, 10);
    } else if (type === "multiple") {
      this.syncOptionsFromInputs();
      options = [...this.currentEditingQuestionOptions];
      const checked = Array.from(document.querySelectorAll('input[name="correctChoiceRadio"]:checked')).map(el => parseInt(el.value, 10));
      if (checked.length === 0) {
        window.app.showToast("Please mark at least one correct option for multi-select!", "warning");
        return;
      }
      correctAnswer = checked;
    } else if (type === "true_false") {
      options = ["True", "False"];
      const radio = document.querySelector('input[name="tfCorrectRadio"]:checked');
      correctAnswer = radio ? parseInt(radio.value, 10) : 0;
    } else if (type === "short_answer") {
      options = [];
      correctAnswer = document.getElementById("shortAnswerCorrectInput").value.trim();
    }

    const questionData = {
      subjectId,
      type,
      difficulty,
      title,
      marks,
      options,
      correctAnswer,
      explanation,
      createdBy: window.auth.getCurrentUser() ? window.auth.getCurrentUser().id : "usr_teacher_1"
    };

    if (id) questionData.id = id;

    window.storage.saveQuestion(questionData);
    window.app.closeModal("questionModal");
    window.app.showToast("Question saved to question bank!", "success");
    this.renderView(this.currentTab);
  }

  deleteQuestion(id) {
    if (confirm("Are you sure you want to delete this question? It will be removed from all exams.")) {
      window.storage.deleteQuestion(id);
      window.app.showToast("Question deleted.", "warning");
      this.renderView(this.currentTab);
    }
  }

  // ==========================================
  // EXAM MODAL BUILDER
  // ==========================================
  openCreateExamModal() {
    const subjects = window.storage.getSubjects();
    const select = document.getElementById("examSubjectSelect");
    if (select) {
      select.innerHTML = subjects.map(s => `<option value="${s.id}">${s.code} - ${s.name}</option>`).join('');
    }

    document.getElementById("examModalTitle").innerHTML = `<i class="fa-solid fa-calendar-plus"></i> Create Examination`;
    document.getElementById("examIdInput").value = "";
    document.getElementById("examTitleInput").value = "";
    document.getElementById("examDescInput").value = "";
    document.getElementById("examDurationInput").value = "15";
    document.getElementById("examPassMarksInput").value = "6";
    document.getElementById("examNegativeMarkingCheck").checked = false;
    document.getElementById("examNegDeductGroup").style.display = "none";
    document.getElementById("examNegDeductInput").value = "0.5";
    document.getElementById("examShuffleCheck").checked = true;

    if (subjects.length > 0) {
      this.renderQuestionsPicker(subjects[0].id, []);
    }

    window.app.openModal("examModal");
  }

  openEditExamModal(id) {
    const exam = window.storage.getExamById(id);
    if (!exam) return;

    const subjects = window.storage.getSubjects();
    const select = document.getElementById("examSubjectSelect");
    if (select) {
      select.innerHTML = subjects.map(s => `<option value="${s.id}" ${s.id === exam.subjectId ? 'selected' : ''}>${s.code} - ${s.name}</option>`).join('');
    }

    document.getElementById("examModalTitle").innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Edit Examination`;
    document.getElementById("examIdInput").value = exam.id;
    document.getElementById("examTitleInput").value = exam.title;
    document.getElementById("examDescInput").value = exam.description || "";
    document.getElementById("examDurationInput").value = exam.durationMinutes;
    document.getElementById("examPassMarksInput").value = exam.passingMarks;
    document.getElementById("examNegativeMarkingCheck").checked = !!exam.negativeMarking;
    document.getElementById("examNegDeductGroup").style.display = exam.negativeMarking ? "block" : "none";
    document.getElementById("examNegDeductInput").value = exam.negativeDeduction || 0.5;
    document.getElementById("examShuffleCheck").checked = !!exam.shuffleQuestions;

    this.renderQuestionsPicker(exam.subjectId, exam.questionIds || []);
    window.app.openModal("examModal");
  }

  onExamSubjectChange(subjectId) {
    this.renderQuestionsPicker(subjectId, []);
  }

  renderQuestionsPicker(subjectId, selectedIds = []) {
    let questions = window.storage.getQuestions({ subjectId });
    if (questions.length === 0) {
      // If subject has no questions, show all available questions so teacher is not blocked
      questions = window.storage.getQuestions();
    }
    const container = document.getElementById("examQuestionsPickerList");
    if (!container) return;

    if (questions.length === 0) {
      container.innerHTML = `<p class="text-muted" style="padding:1rem;">No questions available in question bank. Please author questions first!</p>`;
      this.updatePickerTotals();
      return;
    }

    container.innerHTML = questions.map(q => {
      const isChecked = selectedIds.includes(q.id);
      return `
        <label class="exam-q-label" style="display:flex; align-items:flex-start; gap:0.75rem; padding:0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-sm); margin-bottom:0.5rem; cursor:pointer; background:${isChecked ? 'var(--primary-light)' : '#fff'};">
          <input type="checkbox" class="exam-q-checkbox" value="${q.id}" data-marks="${q.marks}" ${isChecked ? 'checked' : ''} onchange="window.teacher.onQuestionCheckboxChange(this)" style="margin-top:0.25rem; width:16px; height:16px;" />
          <div style="flex:1;">
            <div style="font-size:0.875rem; font-weight:600; color:var(--text-main);">${q.title}</div>
            <div style="font-size:0.75rem; color:var(--text-muted); display:flex; gap:0.5rem; margin-top:0.2rem;">
              <span>+${q.marks} Marks</span> • <span>${q.type.toUpperCase()}</span> • <span>${q.difficulty}</span>
            </div>
          </div>
        </label>
      `;
    }).join('');

    this.updatePickerTotals();
  }

  onQuestionCheckboxChange(checkbox) {
    const label = checkbox.closest('label');
    if (label) {
      label.style.background = checkbox.checked ? 'var(--primary-light)' : '#fff';
    }
    this.updatePickerTotals();
  }

  selectAllQuestionsForExam() {
    const checkboxes = document.querySelectorAll(".exam-q-checkbox");
    checkboxes.forEach(cb => {
      cb.checked = true;
      const label = cb.closest('label');
      if (label) label.style.background = 'var(--primary-light)';
    });
    this.updatePickerTotals();
  }

  updatePickerTotals() {
    const checkboxes = document.querySelectorAll(".exam-q-checkbox:checked");
    let count = checkboxes.length;
    let marks = 0;
    checkboxes.forEach(cb => {
      marks += parseFloat(cb.getAttribute("data-marks")) || 0;
    });

    const countEl = document.getElementById("selectedQuestionsCount");
    const marksEl = document.getElementById("selectedTotalMarks");
    if (countEl) countEl.textContent = count;
    if (marksEl) marksEl.textContent = marks;

    const passMarksInput = document.getElementById("examPassMarksInput");
    if (passMarksInput && (!passMarksInput.value || parseFloat(passMarksInput.value) > marks)) {
      passMarksInput.value = Math.max(1, Math.ceil(marks * 0.5));
    }
  }

  handleSaveExam(e) {
    if (e && e.preventDefault) e.preventDefault();
    const id = document.getElementById("examIdInput").value;
    const title = document.getElementById("examTitleInput").value.trim();
    const subjectId = document.getElementById("examSubjectSelect").value;
    const description = document.getElementById("examDescInput").value.trim();
    const durationMinutes = parseInt(document.getElementById("examDurationInput").value, 10) || 15;
    const passingMarks = parseFloat(document.getElementById("examPassMarksInput").value) || 5;
    const negativeMarking = document.getElementById("examNegativeMarkingCheck").checked;
    const negativeDeduction = negativeMarking ? parseFloat(document.getElementById("examNegDeductInput").value) || 0.5 : 0;
    const shuffleQuestions = document.getElementById("examShuffleCheck").checked;

    const checkedBoxes = Array.from(document.querySelectorAll(".exam-q-checkbox:checked"));
    if (checkedBoxes.length === 0) {
      window.app.showToast("Please select at least one question for the exam!", "warning");
      return;
    }

    const questionIds = checkedBoxes.map(cb => cb.value);
    let totalMarks = 0;
    checkedBoxes.forEach(cb => { totalMarks += parseFloat(cb.getAttribute("data-marks")) || 0; });

    if (passingMarks > totalMarks) {
      window.app.showToast(`Passing marks (${passingMarks}) cannot exceed total marks (${totalMarks})!`, "warning");
      return;
    }

    const user = window.auth.getCurrentUser();
    const examData = {
      title,
      subjectId,
      description,
      durationMinutes,
      totalMarks,
      passingMarks,
      negativeMarking,
      negativeDeduction,
      shuffleQuestions,
      questionIds,
      teacherId: user ? user.id : "usr_teacher_1",
      status: "published"
    };

    if (id) examData.id = id;

    window.storage.saveExam(examData);
    window.app.closeModal("examModal");
    window.app.showToast(`Exam "${title}" successfully saved and published!`, "success");
    this.renderView(this.currentTab);
  }

  togglePublish(id) {
    const newStatus = window.storage.toggleExamPublish(id);
    window.app.showToast(`Exam status changed to ${newStatus.toUpperCase()}`, "info");
    this.renderView(this.currentTab);
  }

  deleteExam(id) {
    if (confirm("Are you sure you want to delete this exam?")) {
      window.storage.deleteExam(id);
      window.app.showToast("Exam deleted.", "warning");
      this.renderView(this.currentTab);
    }
  }
}

if (typeof window !== "undefined") {
  window.teacher = new TeacherController();
}
if (typeof global !== "undefined") {
  global.teacher = global.teacher || (typeof window !== "undefined" ? window.teacher : new TeacherController());
}
