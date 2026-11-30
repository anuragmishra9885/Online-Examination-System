/**
 * ExamGuru - Admin Dashboard Controller
 * Handles user management, subject catalog, exams oversight, and analytical reports.
 */

class AdminController {
  constructor() {
    this.currentTab = "overview";
  }

  /**
   * Main render dispatch for Admin views
   */
  renderView(tab = "overview") {
    this.currentTab = tab;
    const container = document.getElementById("mainContent");
    if (!container) return;

    switch (tab) {
      case "overview":
        container.innerHTML = this.renderOverviewHTML();
        break;
      case "users":
        container.innerHTML = this.renderUsersHTML();
        this.bindUserFilters();
        break;
      case "subjects":
        container.innerHTML = this.renderSubjectsHTML();
        break;
      case "exams":
        container.innerHTML = this.renderExamsHTML();
        break;
      case "reports":
        container.innerHTML = this.renderReportsHTML();
        this.bindReportFilters();
        break;
      default:
        container.innerHTML = this.renderOverviewHTML();
    }
  }

  // ==========================================
  // VIEW: OVERVIEW
  // ==========================================
  renderOverviewHTML() {
    const users = window.storage.getUsers();
    const students = users.filter(u => u.role === "student");
    const teachers = users.filter(u => u.role === "teacher");
    const subjects = window.storage.getSubjects();
    const questions = window.storage.getQuestions();
    const exams = window.storage.getExams();
    const results = window.storage.getResults();

    const passedResults = results.filter(r => r.passed);
    const passRate = results.length > 0 ? ((passedResults.length / results.length) * 100).toFixed(1) : 0;
    const avgScore = results.length > 0 ? (results.reduce((acc, r) => acc + (r.percentage || 0), 0) / results.length).toFixed(1) : 0;

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>System Administration Dashboard</h1>
          <p>Global oversight of institutional exams, faculty, students, and academic analytics.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.admin.openAddUserModal()">
            <i class="fa-solid fa-user-plus"></i> Add User
          </button>
          <button class="btn btn-secondary" onclick="window.admin.openAddSubjectModal()">
            <i class="fa-solid fa-book-medical"></i> Add Subject
          </button>
        </div>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Enrolled Students</span>
            <span class="stat-value">${students.length}</span>
            <span class="stat-sub">${students.filter(s => s.status === 'active').length} active accounts</span>
          </div>
          <div class="stat-icon icon-blue"><i class="fa-solid fa-user-graduate"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Teaching Faculty</span>
            <span class="stat-value">${teachers.length}</span>
            <span class="stat-sub">Across ${subjects.length} academic depts</span>
          </div>
          <div class="stat-icon icon-emerald"><i class="fa-solid fa-chalkboard-user"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Total Examinations</span>
            <span class="stat-value">${exams.length}</span>
            <span class="stat-sub">${exams.filter(e => e.status === 'published').length} published active</span>
          </div>
          <div class="stat-icon icon-indigo"><i class="fa-solid fa-file-signature"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-meta">
            <span class="stat-label">Institutional Pass Rate</span>
            <span class="stat-value">${passRate}%</span>
            <span class="stat-sub">Average score: ${avgScore}%</span>
          </div>
          <div class="stat-icon icon-amber"><i class="fa-solid fa-chart-line"></i></div>
        </div>
      </div>

      <!-- Recent Examination Results Audit -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i class="fa-solid fa-clock-rotate-left"></i> Recent Submissions & Evaluations</h3>
          <button class="btn btn-outline-primary btn-sm" onclick="window.app.navigate('reports')">View All Reports</button>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Exam Title</th>
                  <th>Date & Time</th>
                  <th>Score / Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${results.slice(0, 5).map(r => {
                  const stu = window.storage.getUserById(r.studentId) || { name: r.studentName, avatar: '' };
                  return `
                    <tr>
                      <td>
                        <div class="table-user-cell">
                          <img src="${stu.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" class="table-user-avatar" />
                          <div>
                            <strong>${r.studentName}</strong>
                            <div class="text-muted" style="font-size:0.75rem;">${stu.studentId || 'ID: ' + r.studentId}</div>
                          </div>
                        </div>
                      </td>
                      <td><strong>${r.examTitle}</strong></td>
                      <td>${new Date(r.submittedAt).toLocaleString()}</td>
                      <td><strong>${r.score}</strong> / ${r.totalMarks}</td>
                      <td><strong>${r.percentage}%</strong></td>
                      <td>
                        <span class="badge ${r.passed ? 'badge-success' : 'badge-danger'}">
                          ${r.passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                      <td>
                        <button class="btn btn-outline-secondary btn-sm" onclick="window.app.showScorecard('${r.id}')">
                          <i class="fa-solid fa-eye"></i> Review
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
                ${results.length === 0 ? '<tr><td colspan="7" class="text-center py-4">No exam attempts recorded yet.</td></tr>' : ''}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // VIEW: USER MANAGEMENT
  // ==========================================
  renderUsersHTML() {
    const users = window.storage.getUsers();

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>User Management</h1>
          <p>Create, manage, and audit student accounts, teaching staff, and administrators.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.admin.openAddUserModal()">
            <i class="fa-solid fa-user-plus"></i> Add New User
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="toolbar-bar">
            <div class="search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" id="userSearchInput" placeholder="Search by name, email, or roll number..." />
            </div>
            <div class="filter-group">
              <select id="userRoleFilter" class="form-control" style="width: auto;">
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="teacher">Teachers</option>
                <option value="admin">Administrators</option>
              </select>
              <select id="userStatusFilter" class="form-control" style="width: auto;">
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table" id="usersTable">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>Role</th>
                  <th>Department / Class</th>
                  <th>Roll / Identifier</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="usersTableBody">
                ${this.generateUserRows(users)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  generateUserRows(usersList) {
    if (!usersList || usersList.length === 0) {
      return `<tr><td colspan="6" style="text-align:center; padding: 2rem;">No matching users found.</td></tr>`;
    }

    return usersList.map(u => {
      const roleBadge = u.role === 'admin' ? 'badge-admin' : (u.role === 'teacher' ? 'badge-teacher' : 'badge-student');
      return `
        <tr>
          <td>
            <div class="table-user-cell">
              <img src="${u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" class="table-user-avatar" />
              <div>
                <strong>${u.name}</strong>
                <div class="text-muted" style="font-size: 0.78rem;">${u.email}</div>
              </div>
            </div>
          </td>
          <td><span class="nav-user-role-badge ${roleBadge}">${u.role}</span></td>
          <td>${u.department || 'N/A'} ${u.batch ? `<br><small class="text-muted">${u.batch}</small>` : ''}</td>
          <td><code>${u.studentId || u.id}</code></td>
          <td>
            <span class="badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}">
              ${u.status === 'active' ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button class="action-icon-btn" title="Edit User" onclick="window.admin.openEditUserModal('${u.id}')">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="action-icon-btn" title="Toggle Active Status" onclick="window.admin.toggleUserStatus('${u.id}')">
                <i class="fa-solid fa-power-off"></i>
              </button>
              <button class="action-icon-btn danger" title="Delete User" onclick="window.admin.deleteUser('${u.id}')">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  bindUserFilters() {
    const searchInput = document.getElementById("userSearchInput");
    const roleFilter = document.getElementById("userRoleFilter");
    const statusFilter = document.getElementById("userStatusFilter");

    const applyFilter = () => {
      const term = (searchInput ? searchInput.value : "").toLowerCase();
      const role = roleFilter ? roleFilter.value : "all";
      const status = statusFilter ? statusFilter.value : "all";

      let filtered = window.storage.getUsers();
      if (role !== "all") filtered = filtered.filter(u => u.role === role);
      if (status !== "all") filtered = filtered.filter(u => u.status === status);
      if (term) {
        filtered = filtered.filter(u => 
          u.name.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term) ||
          (u.studentId && u.studentId.toLowerCase().includes(term))
        );
      }

      const body = document.getElementById("usersTableBody");
      if (body) body.innerHTML = this.generateUserRows(filtered);
    };

    if (searchInput) searchInput.addEventListener("input", applyFilter);
    if (roleFilter) roleFilter.addEventListener("change", applyFilter);
    if (statusFilter) statusFilter.addEventListener("change", applyFilter);
  }

  // ==========================================
  // VIEW: SUBJECTS & CURRICULUM
  // ==========================================
  renderSubjectsHTML() {
    const subjects = window.storage.getSubjects();
    const questions = window.storage.getQuestions();
    const exams = window.storage.getExams();

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Curriculum & Subject Catalog</h1>
          <p>Organize academic departments, course modules, question banks, and exams.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-primary" onclick="window.admin.openAddSubjectModal()">
            <i class="fa-solid fa-book-medical"></i> Add Subject
          </button>
        </div>
      </div>

      <div class="exam-cards-grid">
        ${subjects.map(s => {
          const subQuestions = questions.filter(q => q.subjectId === s.id);
          const subExams = exams.filter(e => e.subjectId === s.id);
          return `
            <div class="card" style="margin-bottom:0; border-top: 4px solid ${s.color || 'var(--primary)'};">
              <div class="card-body">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.75rem;">
                  <span class="badge" style="background:${s.color || '#4f46e5'}18; color:${s.color || '#4f46e5'}; font-weight:700;">
                    ${s.code}
                  </span>
                  <div class="table-actions">
                    <button class="action-icon-btn" title="Edit" onclick="window.admin.openEditSubjectModal('${s.id}')">
                      <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="action-icon-btn danger" title="Delete" onclick="window.admin.deleteSubject('${s.id}')">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>

                <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:0.4rem; color:var(--text-main);">${s.name}</h3>
                <div class="text-muted" style="font-size:0.8rem; margin-bottom:1rem;"><i class="fa-solid fa-building-columns"></i> ${s.department}</div>
                <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.4; margin-bottom:1.25rem;">
                  ${s.description || 'No description provided.'}
                </p>

                <div class="exam-meta-pills" style="margin-bottom:0; padding-bottom:0; border-bottom:none;">
                  <div class="meta-pill"><i class="fa-solid fa-circle-question"></i> <strong>${subQuestions.length}</strong> Questions</div>
                  <div class="meta-pill"><i class="fa-solid fa-file-signature"></i> <strong>${subExams.length}</strong> Exams</div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ==========================================
  // VIEW: EXAMS OVERSIGHT
  // ==========================================
  renderExamsHTML() {
    const exams = window.storage.getExams();
    const subjects = window.storage.getSubjects();
    const teachers = window.storage.getUsers('teacher');

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Examinations Directory</h1>
          <p>Global monitor of all tests, quizzes, and assessments across departments.</p>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Exam Title</th>
                  <th>Subject</th>
                  <th>Faculty Instructor</th>
                  <th>Questions / Marks</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${exams.map(e => {
                  const sub = subjects.find(s => s.id === e.subjectId) || { name: 'Unknown', code: 'N/A' };
                  const teacher = teachers.find(t => t.id === e.teacherId) || { name: 'Faculty Member' };
                  return `
                    <tr>
                      <td>
                        <strong>${e.title}</strong>
                        <div class="text-muted" style="font-size:0.75rem;">Created: ${new Date(e.createdAt).toLocaleDateString()}</div>
                      </td>
                      <td><span class="badge badge-primary">${sub.code}</span> ${sub.name}</td>
                      <td>${teacher.name}</td>
                      <td><strong>${e.questionIds ? e.questionIds.length : 0}</strong> Qs / <strong>${e.totalMarks}</strong> Marks</td>
                      <td><i class="fa-regular fa-clock"></i> ${e.durationMinutes} mins</td>
                      <td>
                        <span class="badge ${e.status === 'published' ? 'badge-success' : 'badge-neutral'}">
                          ${e.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div class="table-actions">
                          <button class="action-icon-btn danger" title="Delete Exam" onclick="window.admin.deleteExam('${e.id}')">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
                ${exams.length === 0 ? '<tr><td colspan="7" class="text-center py-4">No exams created yet.</td></tr>' : ''}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // VIEW: REPORTS & ANALYTICS
  // ==========================================
  renderReportsHTML() {
    const results = window.storage.getResults();
    const subjects = window.storage.getSubjects();

    return `
      <div class="view-header">
        <div class="view-header-left">
          <h1>Examination Reports & Academic Analytics</h1>
          <p>Detailed performance scorecards, pass/fail metrics, and data export options.</p>
        </div>
        <div class="view-header-actions">
          <button class="btn btn-outline-primary" onclick="window.admin.exportResultsCSV()">
            <i class="fa-solid fa-file-csv"></i> Export CSV
          </button>
          <button class="btn btn-outline-secondary" onclick="window.admin.exportResultsJSON()">
            <i class="fa-solid fa-code"></i> Export JSON
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="toolbar-bar">
            <div class="search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" id="reportSearchInput" placeholder="Filter by student name, exam title, or score..." />
            </div>
            <div class="filter-group">
              <select id="reportSubjectFilter" class="form-control" style="width: auto;">
                <option value="all">All Subjects</option>
                ${subjects.map(s => `<option value="${s.id}">${s.code} - ${s.name}</option>`).join('')}
              </select>
              <select id="reportStatusFilter" class="form-control" style="width: auto;">
                <option value="all">All Results</option>
                <option value="passed">Passed Only</option>
                <option value="failed">Failed Only</option>
              </select>
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Exam Title</th>
                  <th>Submitted At</th>
                  <th>Time Taken</th>
                  <th>Tab Switches</th>
                  <th>Score / Max</th>
                  <th>Percentage</th>
                  <th>Result</th>
                  <th>Scorecard</th>
                </tr>
              </thead>
              <tbody id="reportsTableBody">
                ${this.generateReportRows(results)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  generateReportRows(resultsList) {
    if (!resultsList || resultsList.length === 0) {
      return `<tr><td colspan="9" style="text-align:center; padding:2rem;">No student exam submissions match filter.</td></tr>`;
    }

    return resultsList.map(r => {
      const minutes = Math.floor(r.timeTakenSeconds / 60);
      const seconds = r.timeTakenSeconds % 60;
      return `
        <tr>
          <td><strong>${r.studentName}</strong></td>
          <td>${r.examTitle}</td>
          <td>${new Date(r.submittedAt).toLocaleString()}</td>
          <td>${minutes}m ${seconds}s</td>
          <td>
            ${r.tabSwitchCount > 0 ? `<span class="badge badge-warning">${r.tabSwitchCount} warning(s)</span>` : '<span class="text-muted">None</span>'}
          </td>
          <td><strong>${r.score}</strong> / ${r.totalMarks}</td>
          <td><strong>${r.percentage}%</strong></td>
          <td>
            <span class="badge ${r.passed ? 'badge-success' : 'badge-danger'}">
              ${r.passed ? 'PASSED' : 'FAILED'}
            </span>
          </td>
          <td>
            <button class="btn btn-outline-secondary btn-sm" onclick="window.app.showScorecard('${r.id}')">
              <i class="fa-solid fa-file-lines"></i> View
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  bindReportFilters() {
    const searchInput = document.getElementById("reportSearchInput");
    const subFilter = document.getElementById("reportSubjectFilter");
    const statusFilter = document.getElementById("reportStatusFilter");

    const applyFilter = () => {
      const term = (searchInput ? searchInput.value : "").toLowerCase();
      const subject = subFilter ? subFilter.value : "all";
      const status = statusFilter ? statusFilter.value : "all";

      let filtered = window.storage.getResults();
      if (subject !== "all") filtered = filtered.filter(r => r.subjectId === subject);
      if (status === "passed") filtered = filtered.filter(r => r.passed);
      if (status === "failed") filtered = filtered.filter(r => !r.passed);
      if (term) {
        filtered = filtered.filter(r => 
          r.studentName.toLowerCase().includes(term) ||
          r.examTitle.toLowerCase().includes(term)
        );
      }

      const body = document.getElementById("reportsTableBody");
      if (body) body.innerHTML = this.generateReportRows(filtered);
    };

    if (searchInput) searchInput.addEventListener("input", applyFilter);
    if (subFilter) subFilter.addEventListener("change", applyFilter);
    if (statusFilter) statusFilter.addEventListener("change", applyFilter);
  }

  // ==========================================
  // USER MODAL & ACTIONS
  // ==========================================
  openAddUserModal() {
    document.getElementById("userModalTitle").innerHTML = `<i class="fa-solid fa-user-plus"></i> Add New User`;
    document.getElementById("userIdInput").value = "";
    document.getElementById("userNameInput").value = "";
    document.getElementById("userEmailInput").value = "";
    document.getElementById("userRoleSelect").value = "student";
    document.getElementById("userDeptInput").value = "";
    document.getElementById("userStudentIdInput").value = "";
    document.getElementById("userBatchInput").value = "";
    document.getElementById("userPasswordInput").value = "secret123";
    this.onRoleChange("student");
    window.app.openModal("userModal");
  }

  openEditUserModal(id) {
    const user = window.storage.getUserById(id);
    if (!user) return;

    document.getElementById("userModalTitle").innerHTML = `<i class="fa-solid fa-user-pen"></i> Edit User`;
    document.getElementById("userIdInput").value = user.id;
    document.getElementById("userNameInput").value = user.name;
    document.getElementById("userEmailInput").value = user.email;
    document.getElementById("userRoleSelect").value = user.role;
    document.getElementById("userDeptInput").value = user.department || "";
    document.getElementById("userStudentIdInput").value = user.studentId || "";
    document.getElementById("userBatchInput").value = user.batch || "";
    document.getElementById("userPasswordInput").value = user.password || "secret123";
    this.onRoleChange(user.role);
    window.app.openModal("userModal");
  }

  onRoleChange(role) {
    const studentFields = document.getElementById("studentFieldsRow");
    if (studentFields) {
      studentFields.style.display = role === "student" ? "flex" : "none";
    }
  }

  handleSaveUser(e) {
    e.preventDefault();
    const id = document.getElementById("userIdInput").value;
    const name = document.getElementById("userNameInput").value.trim();
    const email = document.getElementById("userEmailInput").value.trim();
    const role = document.getElementById("userRoleSelect").value;
    const department = document.getElementById("userDeptInput").value.trim();
    const studentId = document.getElementById("userStudentIdInput").value.trim();
    const batch = document.getElementById("userBatchInput").value.trim();
    const password = document.getElementById("userPasswordInput").value;

    if (role === "student") {
      if (!studentId || !/^\d{8}$/.test(studentId)) {
        window.app.showToast("Student Roll Number must be exactly 8 numeric digits!", "warning");
        return;
      }
    }

    const userData = {
      name,
      email,
      role,
      department,
      password,
      avatar: `https://images.unsplash.com/photo-${role === 'student' ? '1534528741775-53994a69daeb' : (role === 'teacher' ? '1507003211169-0a1dd7228f2d' : '1494790108377-be9c29b29330')}?w=150`
    };

    if (id) userData.id = id;
    if (role === "student") {
      userData.studentId = studentId;
      userData.batch = batch;
    }

    window.storage.saveUser(userData);
    window.app.closeModal("userModal");
    window.app.showToast(`User ${name} saved successfully!`, "success");
    this.renderView(this.currentTab);
  }

  toggleUserStatus(id) {
    const newStatus = window.storage.toggleUserStatus(id);
    window.app.showToast(`User account status updated to ${newStatus}`, "info");
    this.renderView(this.currentTab);
  }

  deleteUser(id) {
    const user = window.storage.getUserById(id);
    if (!user) return;
    if (confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      window.storage.deleteUser(id);
      window.app.showToast(`User "${user.name}" deleted.`, "warning");
      this.renderView(this.currentTab);
    }
  }

  // ==========================================
  // SUBJECT MODAL & ACTIONS
  // ==========================================
  openAddSubjectModal() {
    document.getElementById("subjectModalTitle").innerHTML = `<i class="fa-solid fa-book-medical"></i> Add Subject`;
    document.getElementById("subjectIdInput").value = "";
    document.getElementById("subjectCodeInput").value = "";
    document.getElementById("subjectNameInput").value = "";
    document.getElementById("subjectDeptInput").value = "";
    document.getElementById("subjectColorInput").value = "#4f46e5";
    document.getElementById("subjectDescInput").value = "";
    window.app.openModal("subjectModal");
  }

  openEditSubjectModal(id) {
    const sub = window.storage.getSubjectById(id);
    if (!sub) return;

    document.getElementById("subjectModalTitle").innerHTML = `<i class="fa-solid fa-book-open"></i> Edit Subject`;
    document.getElementById("subjectIdInput").value = sub.id;
    document.getElementById("subjectCodeInput").value = sub.code;
    document.getElementById("subjectNameInput").value = sub.name;
    document.getElementById("subjectDeptInput").value = sub.department;
    document.getElementById("subjectColorInput").value = sub.color || "#4f46e5";
    document.getElementById("subjectDescInput").value = sub.description || "";
    window.app.openModal("subjectModal");
  }

  handleSaveSubject(e) {
    e.preventDefault();
    const id = document.getElementById("subjectIdInput").value;
    const code = document.getElementById("subjectCodeInput").value.trim().toUpperCase();
    const name = document.getElementById("subjectNameInput").value.trim();
    const department = document.getElementById("subjectDeptInput").value.trim();
    const color = document.getElementById("subjectColorInput").value;
    const description = document.getElementById("subjectDescInput").value.trim();

    const subjectData = { code, name, department, color, description };
    if (id) subjectData.id = id;

    window.storage.saveSubject(subjectData);
    window.app.closeModal("subjectModal");
    window.app.showToast(`Subject ${name} saved!`, "success");
    this.renderView(this.currentTab);
  }

  deleteSubject(id) {
    const sub = window.storage.getSubjectById(id);
    if (!sub) return;
    if (confirm(`Are you sure you want to delete subject "${sub.name}"?`)) {
      window.storage.deleteSubject(id);
      window.app.showToast(`Subject deleted.`, "warning");
      this.renderView(this.currentTab);
    }
  }

  deleteExam(id) {
    const exam = window.storage.getExamById(id);
    if (!exam) return;
    if (confirm(`Are you sure you want to delete exam "${exam.title}"?`)) {
      window.storage.deleteExam(id);
      window.app.showToast(`Exam removed.`, "warning");
      this.renderView(this.currentTab);
    }
  }

  // ==========================================
  // EXPORTS
  // ==========================================
  exportResultsCSV() {
    const results = window.storage.getResults();
    if (results.length === 0) {
      window.app.showToast("No results data to export.", "warning");
      return;
    }

    const headers = ["Student Name", "Student ID", "Exam Title", "Score", "Total Marks", "Percentage", "Passed", "Time Taken (s)", "Tab Warnings", "Submitted At"];
    const rows = results.map(r => [
      `"${r.studentName}"`,
      `"${r.studentId || ''}"`,
      `"${r.examTitle}"`,
      r.score,
      r.totalMarks,
      r.percentage,
      r.passed ? "YES" : "NO",
      r.timeTakenSeconds,
      r.tabSwitchCount,
      `"${r.submittedAt}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Online_Exam_Results_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.app.showToast("CSV report generated and downloaded!", "success");
  }

  exportResultsJSON() {
    const results = window.storage.getResults();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Online_Exam_Results_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    window.app.showToast("JSON report downloaded!", "success");
  }
}

window.admin = new AdminController();
