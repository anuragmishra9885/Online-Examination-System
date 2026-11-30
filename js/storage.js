/**
 * ExamGuru - LocalStorage Data Store & Management Layer
 * Handles data persistence, real-time reactive sync, CRUD operations, and cross-dashboard communications.
 */

class StorageManager {
  constructor() {
    this.STORAGE_KEY = "examguru_database_v1";
    this.SESSION_KEY = "examguru_active_session_v1";
    this.init();
  }

  /**
   * Safe access to default seed data
   */
  getSeed() {
    if (typeof window !== "undefined" && window.SEED_DATA) return window.SEED_DATA;
    if (typeof global !== "undefined" && global.SEED_DATA) return global.SEED_DATA;
    return typeof SEED_DATA !== "undefined" ? SEED_DATA : { users: [], subjects: [], questions: [], exams: [], results: [] };
  }

  /**
   * Initializes database with seed data if not present or corrupt
   */
  init(forceReset = false) {
    try {
      const existing = localStorage.getItem(this.STORAGE_KEY);
      if (!existing || forceReset) {
        // Deep clone seed data
        const freshData = JSON.parse(JSON.stringify(this.getSeed()));
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(freshData));
        if (forceReset) {
          // Keep session or reset
          this.broadcastUpdate("system_reset");
        }
      }
    } catch (e) {
      console.error("Storage initialization error:", e);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.getSeed()));
    }
  }

  /**
   * Get entire database snapshot
   */
  getDB() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : JSON.parse(JSON.stringify(this.getSeed()));
    } catch (e) {
      console.error("Failed to parse database:", e);
      return JSON.parse(JSON.stringify(this.getSeed()));
    }
  }

  /**
   * Save whole database snapshot
   */
  saveDB(db) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(db));
      this.broadcastUpdate("db_updated");
    } catch (e) {
      console.error("Failed to save database:", e);
    }
  }

  /**
   * Broadcast custom event to keep views reactive across UI components
   */
  broadcastUpdate(eventType, detail = {}) {
    window.dispatchEvent(new CustomEvent("examguru_data_change", {
      detail: { type: eventType, ...detail, timestamp: Date.now() }
    }));
  }

  // ==========================================
  // SESSION & USER AUTH
  // ==========================================

  getActiveSession() {
    try {
      const s = localStorage.getItem(this.SESSION_KEY);
      return s ? JSON.parse(s) : null;
    } catch (e) {
      return null;
    }
  }

  setActiveSession(user) {
    if (!user) {
      localStorage.removeItem(this.SESSION_KEY);
    } else {
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    }
    this.broadcastUpdate("session_change", { user });
  }

  clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
    this.broadcastUpdate("session_change", { user: null });
  }

  // ==========================================
  // USERS
  // ==========================================

  getUsers(role = null) {
    const db = this.getDB();
    if (!role) return db.users;
    return db.users.filter(u => u.role === role);
  }

  getUserById(id) {
    const db = this.getDB();
    return db.users.find(u => u.id === id) || null;
  }

  getUserByEmail(email) {
    const db = this.getDB();
    return db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
  }

  saveUser(userData) {
    const db = this.getDB();
    if (userData.id) {
      // Update
      const idx = db.users.findIndex(u => u.id === userData.id);
      if (idx !== -1) {
        db.users[idx] = { ...db.users[idx], ...userData };
      }
    } else {
      // Create
      const newUser = {
        id: "usr_" + Date.now().toString(36) + "_" + Math.random().toString(36).substr(2, 4),
        createdAt: new Date().toISOString(),
        status: "active",
        ...userData
      };
      db.users.push(newUser);
    }
    this.saveDB(db);
    return true;
  }

  deleteUser(userId) {
    const db = this.getDB();
    db.users = db.users.filter(u => u.id !== userId);
    this.saveDB(db);
    return true;
  }

  toggleUserStatus(userId) {
    const db = this.getDB();
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.status = user.status === "active" ? "inactive" : "active";
      this.saveDB(db);
      return user.status;
    }
    return null;
  }

  // ==========================================
  // SUBJECTS
  // ==========================================

  getSubjects() {
    return this.getDB().subjects || [];
  }

  getSubjectById(id) {
    return this.getSubjects().find(s => s.id === id) || null;
  }

  saveSubject(subjectData) {
    const db = this.getDB();
    if (subjectData.id) {
      const idx = db.subjects.findIndex(s => s.id === subjectData.id);
      if (idx !== -1) {
        db.subjects[idx] = { ...db.subjects[idx], ...subjectData };
      }
    } else {
      const newSubject = {
        id: "sub_" + (subjectData.code ? subjectData.code.toLowerCase().replace(/[^a-z0-9]/g, "") : Date.now()),
        ...subjectData
      };
      db.subjects.push(newSubject);
    }
    this.saveDB(db);
    return true;
  }

  deleteSubject(subjectId) {
    const db = this.getDB();
    db.subjects = db.subjects.filter(s => s.id !== subjectId);
    // Also remove questions and exams tied or cascade
    this.saveDB(db);
    return true;
  }

  // ==========================================
  // QUESTIONS
  // ==========================================

  getQuestions(filters = {}) {
    let questions = this.getDB().questions || [];
    if (filters.subjectId && filters.subjectId !== "all") {
      questions = questions.filter(q => q.subjectId === filters.subjectId);
    }
    if (filters.difficulty && filters.difficulty !== "all") {
      questions = questions.filter(q => q.difficulty === filters.difficulty);
    }
    if (filters.type && filters.type !== "all") {
      questions = questions.filter(q => q.type === filters.type);
    }
    if (filters.search) {
      const term = filters.search.toLowerCase();
      questions = questions.filter(q => 
        q.title.toLowerCase().includes(term) || 
        (q.options && q.options.some(opt => opt.toLowerCase().includes(term)))
      );
    }
    return questions;
  }

  getQuestionById(id) {
    return (this.getDB().questions || []).find(q => q.id === id) || null;
  }

  saveQuestion(questionData) {
    const db = this.getDB();
    if (questionData.id) {
      const idx = db.questions.findIndex(q => q.id === questionData.id);
      if (idx !== -1) {
        db.questions[idx] = { ...db.questions[idx], ...questionData };
      }
    } else {
      const newQuestion = {
        id: "q_" + Date.now().toString(36) + "_" + Math.random().toString(36).substr(2, 4),
        createdAt: new Date().toISOString(),
        ...questionData
      };
      db.questions.push(newQuestion);
    }
    this.saveDB(db);
    return true;
  }

  deleteQuestion(questionId) {
    const db = this.getDB();
    db.questions = db.questions.filter(q => q.id !== questionId);
    // Also remove from any exams that include it
    db.exams.forEach(ex => {
      if (ex.questionIds) {
        ex.questionIds = ex.questionIds.filter(qid => qid !== questionId);
      }
    });
    this.saveDB(db);
    return true;
  }

  // ==========================================
  // EXAMS
  // ==========================================

  getExams(filters = {}) {
    let exams = this.getDB().exams || [];
    if (filters.subjectId && filters.subjectId !== "all") {
      exams = exams.filter(e => e.subjectId === filters.subjectId);
    }
    if (filters.status && filters.status !== "all") {
      exams = exams.filter(e => e.status === filters.status);
    }
    if (filters.teacherId) {
      exams = exams.filter(e => e.teacherId === filters.teacherId);
    }
    return exams;
  }

  getExamById(id) {
    return (this.getDB().exams || []).find(e => e.id === id) || null;
  }

  saveExam(examData) {
    const db = this.getDB();
    if (examData.id) {
      const idx = db.exams.findIndex(e => e.id === examData.id);
      if (idx !== -1) {
        db.exams[idx] = { ...db.exams[idx], ...examData, updatedAt: new Date().toISOString() };
        this.saveDB(db);
        return db.exams[idx];
      }
    }
    const generatedId = "ex_" + Date.now().toString(36) + "_" + Math.random().toString(36).substr(2, 4);
    const newExam = {
      ...examData,
      id: examData.id || generatedId,
      createdAt: examData.createdAt || new Date().toISOString(),
      status: examData.status || "published",
      questionIds: examData.questionIds || [],
      instructions: examData.instructions || [
        "Please read each question carefully before submitting your answer.",
        "Keep an eye on the remaining countdown timer.",
        "Do not switch tabs or leave the test browser window."
      ]
    };
    db.exams.push(newExam);
    this.saveDB(db);
    return newExam;
  }

  deleteExam(examId) {
    const db = this.getDB();
    db.exams = db.exams.filter(e => e.id !== examId);
    this.saveDB(db);
    return true;
  }

  toggleExamPublish(examId) {
    const db = this.getDB();
    const exam = db.exams.find(e => e.id === examId);
    if (exam) {
      exam.status = exam.status === "published" ? "draft" : "published";
      this.saveDB(db);
      return exam.status;
    }
    return null;
  }

  // ==========================================
  // RESULTS & EVALUATIONS
  // ==========================================

  getResults(filters = {}) {
    let results = this.getDB().results || [];
    if (filters.studentId) {
      results = results.filter(r => r.studentId === filters.studentId);
    }
    if (filters.examId && filters.examId !== "all") {
      results = results.filter(r => r.examId === filters.examId);
    }
    if (filters.subjectId && filters.subjectId !== "all") {
      results = results.filter(r => r.subjectId === filters.subjectId);
    }
    // Sort newest first
    return results.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  }

  getResultById(id) {
    return (this.getDB().results || []).find(r => r.id === id) || null;
  }

  saveResult(resultData) {
    const db = this.getDB();
    const newResult = {
      id: "res_" + Date.now().toString(36) + "_" + Math.random().toString(36).substr(2, 4),
      submittedAt: new Date().toISOString(),
      ...resultData
    };
    db.results.push(newResult);
    this.saveDB(db);
    return newResult;
  }

  /**
   * Reset database back to default seed state
   */
  resetToDefaults() {
    this.init(true);
  }
}

// Global instance and class export
if (typeof window !== "undefined") {
  window.StorageManager = StorageManager;
  window.storage = new StorageManager();
}
if (typeof global !== "undefined") {
  global.StorageManager = StorageManager;
  if (!global.storage) global.storage = new StorageManager();
}

