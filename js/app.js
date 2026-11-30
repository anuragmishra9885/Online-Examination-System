/**
 * ExamGuru - Application Orchestrator & Master Controller
 * Handles global navigation, responsive sidebar, modals, notifications, and strict access gating.
 */

class AppController {
  constructor() {
    this.currentView = "overview";
    this.init();
  }

  init() {
    // Setup Sidebar Toggle for mobile/tablet
    const toggleBtn = document.getElementById("sidebarToggleBtn");
    const sidebar = document.getElementById("appSidebar");
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
      });
    }

    // Close modals on clicking outside overlay
    document.querySelectorAll(".modal-overlay").forEach(overlay => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
          overlay.classList.add("hidden");
        }
      });
    });

    // Close modals on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay:not(.hidden)").forEach(m => m.classList.add("hidden"));
      }
    });

    // Listen for storage change events to keep UI in sync
    window.addEventListener("examguru_data_change", (e) => {
      if (e.detail && e.detail.type === "db_updated") {
        this.refreshActiveView();
      }
    });

    // Initial load based on user role
    const user = window.auth.getCurrentUser();
    this.onUserRoleChanged(user ? user.role : null);
  }

  /**
   * Called when session changes role (e.g. Guest -> Admin, Teacher, Student or Sign Out)
   */
  onUserRoleChanged(role) {
    this.renderSidebarNavigation(role);
    if (!role) {
      this.renderGuestLanding("signin");
    } else {
      this.navigate("overview");
    }
  }

  /**
   * Renders role-specific navigation menu in the sidebar
   */
  renderSidebarNavigation(role) {
    const list = document.getElementById("sidebarNavList");
    const sectionTitle = document.getElementById("navSectionTitle");
    if (!list) return;

    if (!role) {
      // Guest: Locked navigation
      if (sectionTitle) sectionTitle.textContent = "PORTAL LOCKED";
      list.innerHTML = `
        <div class="sidebar-locked-box">
          <i class="fa-solid fa-lock"></i>
          <p>Please sign in or create an account to unlock examinations, question banks, and portal tools.</p>
          <button class="btn btn-primary btn-sm w-100" onclick="window.auth.showAuthTab('signin'); window.app.openModal('authModal')">
            <i class="fa-solid fa-right-to-bracket"></i> Sign In
          </button>
          <button class="btn btn-outline-secondary btn-sm w-100 mt-2" onclick="window.auth.showAuthTab('signup'); window.app.openModal('authModal')">
            <i class="fa-solid fa-user-plus"></i> Sign Up
          </button>
        </div>
      `;
      return;
    }

    let items = [];

    if (role === "admin") {
      sectionTitle.textContent = "ADMINISTRATION";
      items = [
        { id: "overview", icon: "fa-chart-pie", label: "Dashboard Overview" },
        { id: "users", icon: "fa-users-gear", label: "User Management" },
        { id: "subjects", icon: "fa-book-bookmark", label: "Subjects & Curriculum" },
        { id: "exams", icon: "fa-file-lines", label: "Examinations Directory" },
        { id: "reports", icon: "fa-chart-column", label: "Reports & Analytics" }
      ];
    } else if (role === "teacher") {
      sectionTitle.textContent = "TEACHER CONSOLE";
      items = [
        { id: "overview", icon: "fa-chart-pie", label: "Faculty Dashboard" },
        { id: "questions", icon: "fa-database", label: "Question Bank" },
        { id: "exams", icon: "fa-calendar-plus", label: "Exam Builder" },
        { id: "analytics", icon: "fa-square-poll-vertical", label: "Student Results & Grading" }
      ];
    } else {
      // Student
      sectionTitle.textContent = "STUDENT PORTAL";
      items = [
        { id: "overview", icon: "fa-house", label: "Student Home" },
        { id: "exams", icon: "fa-file-pen", label: "Available Exams" },
        { id: "practice", icon: "fa-graduation-cap", label: "Practice Question Bank" },
        { id: "history", icon: "fa-award", label: "My Results & History" }
      ];
    }

    list.innerHTML = items.map(item => `
      <li>
        <button class="nav-link-btn ${item.id === this.currentView ? 'active' : ''}" onclick="window.app.navigate('${item.id}')" data-nav="${item.id}">
          <i class="fa-solid ${item.icon}"></i>
          <span>${item.label}</span>
        </button>
      </li>
    `).join('');
  }

  /**
   * Navigate between tabs with strict authorization protection
   */
  navigate(viewId) {
    this.currentView = viewId;
    const user = window.auth.getCurrentUser();

    // STRICT GUEST GUARD: If not logged in, forbid access to dashboards
    if (!user || !user.role) {
      this.renderGuestLanding("signin");
      return;
    }

    const role = user.role;

    // Update active class on sidebar buttons
    document.querySelectorAll(".nav-link-btn").forEach(btn => {
      if (btn.getAttribute("data-nav") === viewId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Close mobile drawer if open
    const sidebar = document.getElementById("appSidebar");
    if (sidebar) sidebar.classList.remove("open");

    // Route to appropriate controller based on verified role
    if (role === "admin") {
      window.admin.renderView(viewId);
    } else if (role === "teacher") {
      window.teacher.renderView(viewId);
    } else if (role === "student") {
      window.student.renderView(viewId);
    } else {
      this.renderGuestLanding("signin");
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Renders the locked Gateway screen with Sign In and Sign Up tabs
   */
  renderGuestLanding(activeTab = "signin") {
    const container = document.getElementById("mainContent");
    if (!container) return;

    container.innerHTML = `
      <div class="auth-page-container">
        <!-- Hero Header -->
        <div class="auth-hero-banner">
          <div class="auth-hero-icon">
            <i class="fa-solid fa-graduation-cap"></i>
          </div>
          <h2 class="auth-hero-title">Online Examination System Portal</h2>
          <p class="auth-hero-sub">Sign in to your account or register to attempt online exams, author assessments, and track results.</p>
        </div>

        <!-- Navigation Tabs: Sign In vs Sign Up -->
        <div class="auth-nav-tabs">
          <button type="button" class="auth-tab-btn ${activeTab === 'signin' ? 'active' : ''}" onclick="window.app.renderGuestLanding('signin')">
            <i class="fa-solid fa-right-to-bracket"></i> Sign In
          </button>
          <button type="button" class="auth-tab-btn ${activeTab === 'signup' ? 'active' : ''}" onclick="window.app.renderGuestLanding('signup')">
            <i class="fa-solid fa-user-plus"></i> Create Account (Sign Up)
          </button>
        </div>

        <!-- Tab 1: Sign In -->
        <div class="auth-tab-content ${activeTab === 'signin' ? '' : 'hidden'}" id="pageSignInSection">
          
          <!-- Quick 1-Click Preset Access for Evaluators -->
          <div class="quick-preset-container">
            <span class="preset-title"><i class="fa-solid fa-bolt"></i> DEMO 1-CLICK INSTANT ACCESS</span>
            <div class="preset-buttons">
              <button type="button" class="preset-chip chip-admin" onclick="window.auth.quickLogin('admin@examguru.com')">
                <i class="fa-solid fa-shield-halved"></i>
                <div>
                  <strong>Admin Demo</strong>
                  <small>Dr. Sarah Jenkins (Full control)</small>
                </div>
              </button>
              <button type="button" class="preset-chip chip-teacher" onclick="window.auth.quickLogin('teacher@examguru.com')">
                <i class="fa-solid fa-chalkboard-user"></i>
                <div>
                  <strong>Teacher Demo</strong>
                  <small>Prof. Alan Turing (Create exams & Qs)</small>
                </div>
              </button>
              <button type="button" class="preset-chip chip-student" onclick="window.auth.quickLogin('student@examguru.com')">
                <i class="fa-solid fa-user-graduate"></i>
                <div>
                  <strong>Student Demo</strong>
                  <small>Alex Rivera (Attempt tests & reviews)</small>
                </div>
              </button>
            </div>
          </div>

          <div class="divider-text"><span>OR SIGN IN WITH YOUR EMAIL</span></div>

          <!-- Sign In Form -->
          <form id="pageLoginForm" onsubmit="window.auth.handleLogin(event, 'pageLogin')">
            <div class="form-group">
              <label for="pageLoginEmail"><i class="fa-regular fa-envelope"></i> Email Address *</label>
              <input type="email" id="pageLoginEmail" class="form-control" placeholder="name@examguru.com" required />
            </div>

            <div class="form-group">
              <label for="pageLoginPassword"><i class="fa-solid fa-lock"></i> Password *</label>
              <div class="password-input-wrapper">
                <input type="password" id="pageLoginPassword" class="form-control" placeholder="Enter password..." required />
                <button type="button" class="password-toggle-btn" onclick="window.auth.togglePasswordVisibility('pageLoginPassword', this)">
                  <i class="fa-solid fa-eye"></i>
                </button>
              </div>
            </div>

            <div id="pageLoginErrorMessage" class="auth-error-alert hidden"></div>

            <button type="submit" class="btn btn-primary w-100 btn-lg mt-3">
              <i class="fa-solid fa-right-to-bracket"></i> Sign In to Portal
            </button>
          </form>

          <div class="auth-switch-link">
            Don't have an account yet? <a onclick="window.app.renderGuestLanding('signup')">Sign Up here</a>
          </div>
        </div>

        <!-- Tab 2: Sign Up (Registration) -->
        <div class="auth-tab-content ${activeTab === 'signup' ? '' : 'hidden'}" id="pageSignUpSection">
          <form id="pageSignUpForm" onsubmit="window.auth.handleSignUp(event, 'pageSignUp')">
            <div class="form-group">
              <label for="pageSignUpName"><i class="fa-solid fa-user"></i> Full Name *</label>
              <input type="text" id="pageSignUpName" class="form-control" placeholder="e.g. Jessica Taylor" required />
            </div>

            <div class="form-group">
              <label for="pageSignUpEmail"><i class="fa-regular fa-envelope"></i> Email Address *</label>
              <input type="email" id="pageSignUpEmail" class="form-control" placeholder="jessica@example.com" required />
            </div>

            <div class="form-row">
              <div class="form-group col-6">
                <label for="pageSignUpRole"><i class="fa-solid fa-id-badge"></i> Account Role *</label>
                <select id="pageSignUpRole" class="form-control" onchange="window.auth.onSignUpRoleChange(this.value, 'pageSignUp')">
                  <option value="student" selected>Student</option>
                  <option value="teacher">Teacher / Instructor</option>
                </select>
              </div>
              <div class="form-group col-6">
                <label for="pageSignUpDept"><i class="fa-solid fa-building-columns"></i> Department *</label>
                <input type="text" id="pageSignUpDept" class="form-control" placeholder="e.g. Computer Science" value="Computer Science" required />
              </div>
            </div>

            <!-- Student specific fields -->
            <div id="pageSignUpStudentFields">
              <div class="form-row">
                <div class="form-group col-6">
                  <label for="pageSignUpStudentId">Roll Number (8 Digits) *</label>
                  <input type="text" id="pageSignUpStudentId" class="form-control" placeholder="e.g. 20260250" maxlength="8" pattern="\d{8}" title="Roll number must be exactly 8 digits" oninput="this.value = this.value.replace(/[^0-9]/g, '').slice(0, 8)" />
                </div>
                <div class="form-group col-6">
                  <label for="pageSignUpBatch">Class / Batch</label>
                  <input type="text" id="pageSignUpBatch" class="form-control" placeholder="Batch 2026-A" value="Batch 2026-A" />
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group col-6">
                <label for="pageSignUpPassword"><i class="fa-solid fa-lock"></i> Password *</label>
                <div class="password-input-wrapper">
                  <input type="password" id="pageSignUpPassword" class="form-control" placeholder="Min. 4 chars..." required minlength="4" />
                  <button type="button" class="password-toggle-btn" onclick="window.auth.togglePasswordVisibility('pageSignUpPassword', this)">
                    <i class="fa-solid fa-eye"></i>
                  </button>
                </div>
              </div>
              <div class="form-group col-6">
                <label for="pageSignUpPasswordConfirm"><i class="fa-solid fa-shield-check"></i> Confirm Password *</label>
                <div class="password-input-wrapper">
                  <input type="password" id="pageSignUpPasswordConfirm" class="form-control" placeholder="Re-enter password..." required minlength="4" />
                  <button type="button" class="password-toggle-btn" onclick="window.auth.togglePasswordVisibility('pageSignUpPasswordConfirm', this)">
                    <i class="fa-solid fa-eye"></i>
                  </button>
                </div>
              </div>
            </div>

            <div id="pageSignUpErrorMessage" class="auth-error-alert hidden"></div>

            <button type="submit" class="btn btn-success w-100 btn-lg mt-3">
              <i class="fa-solid fa-user-plus"></i> Create Account & Enter Portal
            </button>
          </form>

          <div class="auth-switch-link">
            Already have an account? <a onclick="window.app.renderGuestLanding('signin')">Sign In here</a>
          </div>
        </div>
      </div>
    `;
  }

  refreshActiveView() {
    if (!window.auth.isLoggedIn()) {
      this.renderGuestLanding("signin");
    } else {
      this.navigate(this.currentView);
    }
  }

  // ==========================================
  // MODAL MANAGEMENT
  // ==========================================
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("hidden");
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("hidden");
    }
  }

  // ==========================================
  // UNIVERSAL SCORECARD & QUESTION REVIEW MODAL
  // ==========================================
  showScorecard(resultId) {
    const res = window.storage.getResultById(resultId);
    if (!res) {
      this.showToast("Scorecard data not found.", "warning");
      return;
    }

    const currentUser = window.auth.getCurrentUser();
    if (!currentUser) {
      this.showToast("Please sign in to view scorecards.", "warning");
      return;
    }

    // Role-based visibility security:
    // 1. Student can ONLY view their own scorecard
    if (currentUser.role === "student" && res.studentId !== currentUser.id) {
      this.showToast("Access Denied: Students can only view their own scorecards.", "danger");
      return;
    }

    // 2. Teacher can view their own exams' student submissions (and not unassigned exams unless admin)
    if (currentUser.role === "teacher") {
      const exam = window.storage.getExamById(res.examId);
      if (exam && exam.teacherId && exam.teacherId !== currentUser.id) {
        // Teacher can only view submissions for their own exams
        this.showToast("Access Denied: Instructors can only review submissions for their own examinations.", "danger");
        return;
      }
    }

    const exam = window.storage.getExamById(res.examId);
    const questions = window.storage.getQuestions();
    const minutes = Math.floor((res.timeTakenSeconds || 0) / 60);
    const seconds = (res.timeTakenSeconds || 0) % 60;
    const isStaff = currentUser && (currentUser.role === "teacher" || currentUser.role === "admin");

    const modalTitle = document.getElementById("scorecardModalTitle");
    if (modalTitle) {
      modalTitle.innerHTML = isStaff 
        ? `<i class="fa-solid fa-file-invoice"></i> Candidate Answer Sheet & Review (${res.studentName})`
        : `<i class="fa-solid fa-award"></i> Examination Scorecard & Review`;
    }

    const modalBody = document.getElementById("scorecardModalBody");
    if (!modalBody) return;

    // Build evaluation items safely
    let evalList = res.evaluation;
    if (!evalList || evalList.length === 0) {
      const qIds = exam && exam.questionIds ? exam.questionIds : Object.keys(res.answers || {});
      evalList = qIds.map(qid => ({
        questionId: qid,
        isCorrect: true,
        marksAwarded: 2,
        studentAnswer: res.answers ? res.answers[qid] : undefined
      }));
    }

    modalBody.innerHTML = `
      <!-- Scorecard Hero -->
      <div class="scorecard-header-hero">
        <div class="scorecard-meta">
          <span class="badge ${res.passed ? 'badge-success' : 'badge-danger'}" style="margin-bottom:0.6rem;">
            ${res.passed ? 'STATUS: PASSED' : 'STATUS: FAILED'}
          </span>
          <h2>${res.examTitle}</h2>
          <p>
            Candidate: <strong>${res.studentName}</strong> • Date: ${new Date(res.submittedAt).toLocaleDateString()}
          </p>
          <p style="margin-top:0.25rem;">
            <i class="fa-regular fa-clock"></i> Time Spent: <strong>${minutes}m ${seconds}s</strong>
            ${res.tabSwitchCount > 0 ? ` • <span style="color:#f87171;"><i class="fa-solid fa-triangle-exclamation"></i> ${res.tabSwitchCount} tab switch warning(s)</span>` : ''}
          </p>
        </div>

        <div class="scorecard-visual">
          <div class="score-number">${res.score} <span style="font-size:1.1rem; opacity:0.7;">/ ${res.totalMarks}</span></div>
          <div class="score-percent">${res.percentage}% Score</div>
          <small style="color:#94a3b8;">Passing threshold: ${res.passingMarks}</small>
        </div>
      </div>

      <!-- Question by Question Review -->
      <h4 style="font-size:1.05rem; font-weight:700; margin-bottom:1rem; color:var(--text-main);">
        <i class="fa-solid fa-list-check"></i> ${isStaff ? 'Candidate Response Audit' : 'Question Review & Answer Key'}
      </h4>

      <div class="scorecard-review-list">
        ${evalList.map((ev, idx) => {
          const q = questions.find(item => item.id === ev.questionId) || { title: 'Question prompt', options: [], marks: 2, explanation: '' };
          const studentAns = res.answers ? res.answers[q.id] : ev.studentAnswer;

          let studentAnsText = "Not answered";
          if (studentAns !== undefined && studentAns !== "") {
            if (q.type === "multiple" && Array.isArray(studentAns)) {
              studentAnsText = studentAns.length > 0 ? studentAns.map(i => (q.options && q.options[i] ? q.options[i] : `Option ${i+1}`)).join(", ") : "No choices marked";
            } else if (q.type === "true_false") {
              studentAnsText = studentAns === 0 || studentAns === "0" || studentAns === true ? "True" : "False";
            } else if (q.type === "single") {
              studentAnsText = q.options && q.options[studentAns] ? q.options[studentAns] : `Option ${studentAns}`;
            } else {
              studentAnsText = String(studentAns);
            }
          }

          let correctAnsText = "";
          if (q.type === "multiple" && Array.isArray(q.correctAnswer)) {
            correctAnsText = q.correctAnswer.map(i => (q.options && q.options[i] ? q.options[i] : `Option ${i+1}`)).join(", ");
          } else if (q.type === "true_false") {
            correctAnsText = q.correctAnswer === 0 || q.correctAnswer === "0" || q.correctAnswer === true ? "True" : "False";
          } else if (q.type === "single") {
            correctAnsText = q.options && q.options[q.correctAnswer] ? q.options[q.correctAnswer] : `Option ${q.correctAnswer}`;
          } else {
            correctAnsText = String(q.correctAnswer || "N/A");
          }

          return `
            <div class="review-item ${ev.isCorrect ? 'status-pass' : 'status-fail'}">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
                <span style="font-size:0.8rem; font-weight:700; color:var(--text-muted);">QUESTION ${idx + 1}</span>
                <span class="badge ${ev.isCorrect ? 'badge-success' : 'badge-danger'}">
                  ${ev.marksAwarded >= 0 ? `+${ev.marksAwarded}` : ev.marksAwarded} Marks
                </span>
              </div>

              <div class="review-q-title">${q.title}</div>

              <div class="review-answer-row">
                <div>
                  <span class="text-muted">${isStaff ? 'Candidate Selection:' : 'Your Selection:'}</span>
                  <strong style="color:${ev.isCorrect ? 'var(--success)' : 'var(--danger)'};"> ${studentAnsText}</strong>
                </div>
                ${!ev.isCorrect ? `
                  <div>
                    <span class="text-muted">Correct Solution:</span>
                    <strong style="color:var(--success);"> ${correctAnsText}</strong>
                  </div>
                ` : ''}
              </div>

              ${q.explanation ? `
                <div class="review-explanation">
                  <i class="fa-solid fa-lightbulb" style="color:var(--warning);"></i> <strong>Solution Explanation:</strong> ${q.explanation}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    this.openModal("scorecardModal");
  }

  // ==========================================
  // TOAST NOTIFICATIONS
  // ==========================================
  showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const iconMap = {
      success: "fa-solid fa-circle-check",
      danger: "fa-solid fa-circle-exclamation",
      warning: "fa-solid fa-triangle-exclamation",
      info: "fa-solid fa-circle-info"
    };

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="${iconMap[type] || iconMap.info}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // ==========================================
  // DEMO DATA RESET
  // ==========================================
  confirmSystemReset() {
    if (confirm("Reset all data back to original demo state? This clears newly added custom users, exams, and student attempts.")) {
      window.storage.resetToDefaults();
      this.showToast("System database restored to initial sample state!", "success");
      this.refreshActiveView();
    }
  }
}

if (typeof window !== "undefined") {
  window.app = new AppController();
}
if (typeof global !== "undefined") {
  global.app = global.app || (typeof window !== "undefined" ? window.app : new AppController());
}
