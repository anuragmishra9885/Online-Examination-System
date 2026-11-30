/**
 * ExamGuru - Authentication & Role-Based Access Control
 * Handles login, registration (Sign Up), session storage, and route authorization.
 */

class AuthController {
  constructor() {
    this.currentUser = null;
    this.activeAuthTab = "signin"; // "signin" or "signup"
    this.init();
  }

  init() {
    // Check if an existing session is in localStorage
    const saved = window.storage.getActiveSession();
    if (saved && saved.id) {
      // Re-validate against database
      const freshUser = window.storage.getUserById(saved.id);
      if (freshUser && freshUser.status === "active") {
        this.currentUser = freshUser;
      } else {
        window.storage.clearSession();
        this.currentUser = null;
      }
    } else {
      // STRICT GUEST MODE: Do NOT auto-login when opening for the first time
      this.currentUser = null;
    }

    this.renderNavUser();
    this.renderSidebarUser();

    // Listen for storage events (e.g. system reset)
    window.addEventListener("examguru_data_change", (e) => {
      if (e.detail && e.detail.type === "system_reset") {
        this.logout();
      }
    });
  }

  setSession(user) {
    this.currentUser = user;
    window.storage.setActiveSession(user);
    this.renderNavUser();
    this.renderSidebarUser();
    this.updateRoleSwitcherUI();

    // Trigger router update in main app
    if (window.app) {
      window.app.onUserRoleChanged(user ? user.role : null);
    }
  }

  getCurrentUser() {
    return this.currentUser;
  }

  isLoggedIn() {
    return !!(this.currentUser && this.currentUser.id);
  }

  hasRole(role) {
    return this.currentUser && this.currentUser.role === role;
  }

  /**
   * Switch between Sign In and Sign Up tabs in Auth View or Modal
   */
  showAuthTab(tabName) {
    this.activeAuthTab = tabName;
    
    // If not logged in, tell app to render that auth tab in main content
    if (!this.isLoggedIn() && window.app) {
      window.app.renderGuestLanding(tabName);
    } else if (window.app) {
      // If modal is open
      this.syncModalAuthTab(tabName);
    }
  }

  syncModalAuthTab(tabName) {
    const signinTabBtn = document.getElementById("modalTabBtnSignIn");
    const signupTabBtn = document.getElementById("modalTabBtnSignUp");
    const signinSection = document.getElementById("modalSignInSection");
    const signupSection = document.getElementById("modalSignUpSection");

    if (tabName === "signup") {
      if (signinTabBtn) signinTabBtn.classList.remove("active");
      if (signupTabBtn) signupTabBtn.classList.add("active");
      if (signinSection) signinSection.classList.add("hidden");
      if (signupSection) signupSection.classList.remove("hidden");
    } else {
      if (signinTabBtn) signinTabBtn.classList.add("active");
      if (signupTabBtn) signupTabBtn.classList.remove("active");
      if (signinSection) signinSection.classList.remove("hidden");
      if (signupSection) signupSection.classList.add("hidden");
    }
  }

  /**
   * Quick 1-Click Login for testing of role presets
   */
  quickLogin(email) {
    const targetUser = window.storage.getUserByEmail(email);
    if (!targetUser) {
      if (window.app) window.app.showToast("User account not found!", "danger");
      return;
    }

    // Role Escalation Prevention:
    // If already logged in:
    // - A Student cannot quick-switch to Teacher or Admin
    // - A Teacher cannot quick-switch to Admin
    if (this.currentUser) {
      if (this.currentUser.role === "student" && targetUser.role !== "student") {
        if (window.app) window.app.showToast("Unauthorized: Students cannot access staff roles. Please sign out first.", "danger");
        return;
      }
      if (this.currentUser.role === "teacher" && targetUser.role === "admin") {
        if (window.app) window.app.showToast("Unauthorized: Teachers cannot access Administrator role. Please sign out first.", "danger");
        return;
      }
    }

    if (targetUser.status === "inactive") {
      if (window.app) window.app.showToast("This user account is deactivated!", "warning");
      return;
    }

    this.setSession(targetUser);
    if (window.app) {
      window.app.closeModal("authModal");
      window.app.closeModal("loginModal");
      window.app.showToast(`Logged in as ${targetUser.name} (${targetUser.role.toUpperCase()})`, "success");
    }
  }

  /**
   * Universal Login Handler for both in-page form and modal form
   */
  handleLogin(e, prefix = "login") {
    if (e && e.preventDefault) e.preventDefault();

    const emailInput = document.getElementById(`${prefix}Email`);
    const passInput = document.getElementById(`${prefix}Password`);
    const errorEl = document.getElementById(`${prefix}ErrorMessage`);

    if (errorEl) {
      errorEl.classList.add("hidden");
      errorEl.textContent = "";
    }

    const email = emailInput ? emailInput.value.trim() : "";
    const password = passInput ? passInput.value : "";

    if (!email || !password) {
      this.showAuthError(errorEl, "Please enter both your email address and password.");
      return;
    }

    const user = window.storage.getUserByEmail(email);
    if (!user) {
      this.showAuthError(errorEl, "No account found with this email. Please check spelling or Sign Up.");
      return;
    }

    if (user.password !== password) {
      this.showAuthError(errorEl, "Incorrect password. For demo accounts use: admin123, teach123, or student123.");
      return;
    }

    if (user.status === "inactive") {
      this.showAuthError(errorEl, "Your account is marked inactive. Contact the system administrator.");
      return;
    }

    // Success
    this.setSession(user);
    if (window.app) {
      window.app.closeModal("authModal");
      window.app.closeModal("loginModal");
      window.app.showToast(`Welcome back, ${user.name}!`, "success");
    }
  }

  /**
   * Universal Sign Up (Registration) Handler
   */
  handleSignUp(e, prefix = "signup") {
    if (e && e.preventDefault) e.preventDefault();

    const nameInput = document.getElementById(`${prefix}Name`);
    const emailInput = document.getElementById(`${prefix}Email`);
    const roleSelect = document.getElementById(`${prefix}Role`);
    const deptInput = document.getElementById(`${prefix}Dept`);
    const studentIdInput = document.getElementById(`${prefix}StudentId`);
    const batchInput = document.getElementById(`${prefix}Batch`);
    const passInput = document.getElementById(`${prefix}Password`);
    const passConfirmInput = document.getElementById(`${prefix}PasswordConfirm`);
    const errorEl = document.getElementById(`${prefix}ErrorMessage`);

    if (errorEl) {
      errorEl.classList.add("hidden");
      errorEl.textContent = "";
    }

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
    const role = roleSelect ? roleSelect.value : "student";
    const department = deptInput ? deptInput.value.trim() : "General";
    const studentId = studentIdInput ? studentIdInput.value.trim() : "";
    const batch = batchInput ? batchInput.value.trim() : "";
    const password = passInput ? passInput.value : "";
    const passwordConfirm = passConfirmInput ? passConfirmInput.value : "";

    // Validation
    if (!name || !email || !password) {
      this.showAuthError(errorEl, "Please fill in all required fields (*).");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      this.showAuthError(errorEl, "Please enter a valid email address.");
      return;
    }

    if (password.length < 4) {
      this.showAuthError(errorEl, "Password must be at least 4 characters long.");
      return;
    }

    if (password !== passwordConfirm) {
      this.showAuthError(errorEl, "Passwords do not match. Please re-enter.");
      return;
    }

    // Roll Number validation for students (exactly 8 digits)
    if (role === "student") {
      if (!studentId) {
        this.showAuthError(errorEl, "Please enter your 8-digit Roll Number.");
        return;
      }
      if (!/^\d{8}$/.test(studentId)) {
        this.showAuthError(errorEl, "Roll Number must be exactly 8 numeric digits (e.g., 20260101).");
        return;
      }
    }

    // Check if email already registered
    const existing = window.storage.getUserByEmail(email);
    if (existing) {
      this.showAuthError(errorEl, `An account with email "${email}" already exists. Please Sign In.`);
      return;
    }

    // Create new user record
    const newUser = {
      name,
      email,
      role,
      department: department || (role === "student" ? "Computer Science" : "Faculty Department"),
      password,
      status: "active",
      avatar: `https://images.unsplash.com/photo-${role === 'student' ? '1534528741775-53994a69daeb' : '1507003211169-0a1dd7228f2d'}?w=150`
    };

    if (role === "student") {
      newUser.studentId = studentId;
      newUser.batch = batch || `Batch ${new Date().getFullYear()}-A`;
    }

    window.storage.saveUser(newUser);

    // Fetch saved user with generated ID
    const registeredUser = window.storage.getUserByEmail(email);

    // Auto-login newly registered user
    this.setSession(registeredUser || newUser);

    if (window.app) {
      window.app.closeModal("authModal");
      window.app.closeModal("loginModal");
      window.app.showToast(`Account created successfully! Welcome to Online Examination System, ${name}!`, "success");
    }
  }

  showAuthError(errorEl, message) {
    if (errorEl) {
      errorEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>${message}</span>`;
      errorEl.classList.remove("hidden");
    } else if (window.app) {
      window.app.showToast(message, "danger");
    }
  }

  onSignUpRoleChange(role, prefix = "signup") {
    const studentFields = document.getElementById(`${prefix}StudentFields`);
    if (studentFields) {
      studentFields.style.display = role === "student" ? "block" : "none";
    }
  }

  togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPass = input.type === "password";
    input.type = isPass ? "text" : "password";
    if (btn) {
      btn.innerHTML = `<i class="fa-solid ${isPass ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
    }
  }

  logout() {
    window.storage.clearSession();
    this.currentUser = null;
    this.renderNavUser();
    this.renderSidebarUser();
    this.updateRoleSwitcherUI();

    if (window.app) {
      window.app.onUserRoleChanged(null);
      window.app.showToast("Signed out successfully. Dashboards locked.", "info");
    }
  }

  /**
   * Render top navbar user profile chip & actions
   */
  renderNavUser() {
    const container = document.getElementById("navUserSection");
    if (!container) return;

    if (!this.currentUser) {
      container.innerHTML = `
        <button class="btn btn-primary btn-sm" onclick="window.auth.showAuthTab('signin'); window.app.openModal('authModal')">
          <i class="fa-solid fa-right-to-bracket"></i> Sign In
        </button>
        <button class="btn btn-outline-primary btn-sm" onclick="window.auth.showAuthTab('signup'); window.app.openModal('authModal')">
          <i class="fa-solid fa-user-plus"></i> Sign Up
        </button>
      `;
      return;
    }

    const u = this.currentUser;
    const roleBadgeClass = u.role === "admin" ? "badge-admin" : (u.role === "teacher" ? "badge-teacher" : "badge-student");

    container.innerHTML = `
      <div class="nav-user-chip">
        <img src="${u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" alt="${u.name}" class="user-avatar-img" />
        <div class="nav-user-meta">
          <span class="nav-user-name">${u.name}</span>
          <span class="nav-user-role-badge ${roleBadgeClass}">${u.role}</span>
        </div>
      </div>
      <button class="btn btn-outline-danger btn-sm" title="Sign Out" onclick="window.auth.logout()">
        <i class="fa-solid fa-arrow-right-from-bracket"></i> Sign Out
      </button>
    `;
  }

  /**
   * Render sidebar user profile card
   */
  renderSidebarUser() {
    const container = document.getElementById("sidebarUserCard");
    if (!container) return;

    if (!this.currentUser) {
      container.innerHTML = `
        <div class="sidebar-avatar" style="background:#1e293b; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:1.25rem;">
          <i class="fa-solid fa-user-lock"></i>
        </div>
        <div class="sidebar-user-details">
          <span class="sidebar-name">Guest Visitor</span>
          <span class="sidebar-role" style="color:#ef4444;">🔴 Not Signed In</span>
          <span class="sidebar-dept">Portal Locked</span>
        </div>
      `;
      return;
    }

    const u = this.currentUser;
    container.innerHTML = `
      <img src="${u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" alt="${u.name}" class="sidebar-avatar" />
      <div class="sidebar-user-details">
        <span class="sidebar-name">${u.name}</span>
        <span class="sidebar-role">${u.role.toUpperCase()} • ${u.status === 'active' ? '🟢 Active' : '🔴 Inactive'}</span>
        <span class="sidebar-dept">${u.department || 'General'}</span>
      </div>
    `;
  }

  /**
   * Highlights the active button in the quick role switcher
   * And hides Admin button if logged in user is a Teacher or Student
   */
  updateRoleSwitcherUI() {
    const switcher = document.getElementById("demoRoleSwitcher");
    const buttons = document.querySelectorAll(".role-pill-btn");

    buttons.forEach(btn => {
      const btnText = btn.textContent.toLowerCase();
      const isAdminBtn = btnText.includes("admin");
      const isTeacherBtn = btnText.includes("teacher");

      // Role isolation:
      // If logged in as Teacher: cannot see or switch to Admin
      // If logged in as Student: cannot see or switch to Teacher or Admin
      if (this.currentUser) {
        if (this.currentUser.role === "teacher" && isAdminBtn) {
          btn.style.display = "none";
        } else if (this.currentUser.role === "student" && (isAdminBtn || isTeacherBtn)) {
          btn.style.display = "none";
        } else {
          btn.style.display = "inline-flex";
        }
      } else {
        // Guest: all buttons visible for quick demo testing
        btn.style.display = "inline-flex";
      }

      const isRole = this.currentUser && btnText.includes(this.currentUser.role);
      if (isRole) {
        btn.classList.add("active-role");
      } else {
        btn.classList.remove("active-role");
      }
    });
  }
}

if (typeof window !== "undefined") {
  window.auth = new AuthController();
}
if (typeof global !== "undefined") {
  global.auth = global.auth || (typeof window !== "undefined" ? window.auth : new AuthController());
}

