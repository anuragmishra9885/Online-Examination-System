/**
 * ExamGuru - Initial Seed Data
 * Provides default users, subjects, question bank, exams, and sample results.
 */

const SEED_DATA = {
  users: [
    {
      id: "usr_admin_1",
      name: "Dr. Sarah Jenkins",
      email: "admin@examguru.com",
      password: "admin123",
      role: "admin",
      department: "Administration",
      status: "active",
      createdAt: "2026-01-10T08:00:00Z",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
    },
    {
      id: "usr_teacher_1",
      name: "Prof. Alan Turing",
      email: "teacher@examguru.com",
      password: "teach123",
      role: "teacher",
      department: "Computer Science",
      status: "active",
      createdAt: "2026-01-12T09:30:00Z",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
    },
    {
      id: "usr_teacher_2",
      name: "Dr. Marie Curie",
      email: "teacher2@examguru.com",
      password: "teach123",
      role: "teacher",
      department: "Physics & Natural Sciences",
      status: "active",
      createdAt: "2026-01-15T11:00:00Z",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
    },
    {
      id: "usr_student_1",
      name: "Alex Rivera",
      email: "student@examguru.com",
      password: "student123",
      role: "student",
      department: "Computer Science",
      batch: "Batch 2026-A",
      studentId: "20260101",
      status: "active",
      createdAt: "2026-02-01T10:00:00Z",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
    },
    {
      id: "usr_student_2",
      name: "Emma Watson",
      email: "student2@examguru.com",
      password: "student123",
      role: "student",
      department: "Computer Science",
      batch: "Batch 2026-A",
      studentId: "20260102",
      status: "active",
      createdAt: "2026-02-02T10:30:00Z",
      avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80"
    },
    {
      id: "usr_student_3",
      name: "Marcus Vance",
      email: "student3@examguru.com",
      password: "student123",
      role: "student",
      department: "Applied Mathematics",
      batch: "Batch 2026-B",
      studentId: "20260205",
      status: "active",
      createdAt: "2026-02-03T11:45:00Z",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
    }
  ],

  subjects: [
    {
      id: "sub_cs101",
      code: "CS101",
      name: "Computer Science & Web Architecture",
      department: "Computer Science",
      description: "Foundational concepts of computing, internet protocols, web architecture, and modern JavaScript.",
      icon: "code",
      color: "#4f46e5"
    },
    {
      id: "sub_math201",
      code: "MATH201",
      name: "Discrete Mathematics & Calculus",
      department: "Applied Mathematics",
      description: "Logic proofs, set theory, graph theory, limits, derivatives, and algorithmic complexity.",
      icon: "calculator",
      color: "#0891b2"
    },
    {
      id: "sub_phy101",
      code: "PHY101",
      name: "General Physics & Mechanics",
      department: "Physics & Natural Sciences",
      description: "Classical Newtonian mechanics, energy conservation, electromagnetism fundamentals, and wave optics.",
      icon: "atom",
      color: "#059669"
    },
    {
      id: "sub_sec301",
      code: "SEC301",
      name: "Cybersecurity & Cryptography",
      department: "Computer Science",
      description: "Public key infrastructure, symmetric encryption, OWASP top 10 vulnerabilities, and network defense.",
      icon: "shield-alert",
      color: "#dc2626"
    }
  ],

  questions: [
    // CS101 Questions
    {
      id: "q_cs_1",
      subjectId: "sub_cs101",
      type: "single", // single MCQ
      title: "Which HTTP status code signifies that a requested resource was not found?",
      options: ["200 OK", "301 Moved Permanently", "404 Not Found", "500 Internal Server Error"],
      correctAnswer: 2,
      marks: 2,
      difficulty: "easy",
      explanation: "HTTP 404 indicates the client can communicate with the server, but the server cannot find the requested resource.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_cs_2",
      subjectId: "sub_cs101",
      type: "multiple", // multiple select MCQ
      title: "Which of the following are valid primitives or data types in JavaScript? (Select all that apply)",
      options: ["String", "Float64", "Symbol", "Boolean", "Pointer"],
      correctAnswer: [0, 2, 3], // String, Symbol, Boolean
      marks: 3,
      difficulty: "medium",
      explanation: "JavaScript primitives include String, Number, BigInt, Boolean, Undefined, Symbol, and Null. Float64 and Pointer are not JS primitive types.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_cs_3",
      subjectId: "sub_cs101",
      type: "true_false",
      title: "In modern JavaScript, 'const' variables can be reassigned a new primitive value after declaration.",
      options: ["True", "False"],
      correctAnswer: 1, // False
      marks: 2,
      difficulty: "easy",
      explanation: "Variables defined with 'const' cannot be reassigned or re-declared within their scope.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_cs_4",
      subjectId: "sub_cs101",
      type: "single",
      title: "What is the average time complexity of searching an element in a balanced Binary Search Tree (BST)?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctAnswer: 1,
      marks: 3,
      difficulty: "medium",
      explanation: "A balanced BST cuts the search space in half at each step, resulting in O(log n) average time complexity.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_cs_5",
      subjectId: "sub_cs101",
      type: "short_answer",
      title: "What does the DOM acronym stand for in web browsers?",
      options: [],
      correctAnswer: "Document Object Model",
      marks: 2,
      difficulty: "easy",
      explanation: "DOM stands for Document Object Model, which represents the page so programs can change document structure, style, and content.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_cs_6",
      subjectId: "sub_cs101",
      type: "single",
      title: "Which protocol operates at the Transport Layer of the OSI model providing reliable, connection-oriented data transmission?",
      options: ["UDP", "IP", "TCP", "HTTP"],
      correctAnswer: 2,
      marks: 2,
      difficulty: "medium",
      explanation: "Transmission Control Protocol (TCP) is a connection-oriented transport layer protocol ensuring reliable delivery with checksums and handshakes.",
      createdBy: "usr_teacher_1"
    },

    // MATH201 Questions
    {
      id: "q_math_1",
      subjectId: "sub_math201",
      type: "single",
      title: "What is the derivative of f(x) = 3x^3 - 5x + 7 with respect to x?",
      options: ["9x^2 - 5", "6x^2 - 5x", "9x^3 - 5", "3x^2 - 5"],
      correctAnswer: 0,
      marks: 3,
      difficulty: "easy",
      explanation: "Using the power rule d/dx[x^n] = n*x^(n-1): d/dx(3x^3) = 9x^2, d/dx(-5x) = -5, and d/dx(7) = 0. Thus, 9x^2 - 5.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_math_2",
      subjectId: "sub_math201",
      type: "true_false",
      title: "The empty set is a subset of every set.",
      options: ["True", "False"],
      correctAnswer: 0, // True
      marks: 2,
      difficulty: "easy",
      explanation: "By mathematical convention and definition of subsets, the empty set ∅ is vacuously a subset of every set A.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_math_3",
      subjectId: "sub_math201",
      type: "single",
      title: "What is the value of limit as x approaches 0 of sin(x) / x?",
      options: ["0", "Infinity", "1", "Undefined"],
      correctAnswer: 2,
      marks: 3,
      difficulty: "medium",
      explanation: "lim (x->0) [sin(x) / x] = 1, a foundational limit in calculus derived from geometric squeeze theorem or L'Hopital's rule.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_math_4",
      subjectId: "sub_math201",
      type: "multiple",
      title: "Which of the following numbers are prime numbers? (Select all that apply)",
      options: ["17", "21", "29", "33", "37"],
      correctAnswer: [0, 2, 4], // 17, 29, 37
      marks: 3,
      difficulty: "easy",
      explanation: "17, 29, and 37 have no positive divisors other than 1 and themselves. 21 is divisible by 3 and 7; 33 is divisible by 3 and 11.",
      createdBy: "usr_teacher_1"
    },

    // PHY101 Questions
    {
      id: "q_phy_1",
      subjectId: "sub_phy101",
      type: "single",
      title: "According to Newton's Second Law of Motion, what is the formula for force (F)?",
      options: ["F = m / a", "F = m * a", "F = m * v^2", "F = 0.5 * m * a^2"],
      correctAnswer: 1,
      marks: 2,
      difficulty: "easy",
      explanation: "Newton's second law states that Force equals mass multiplied by acceleration (F = m * a).",
      createdBy: "usr_teacher_2"
    },
    {
      id: "q_phy_2",
      subjectId: "sub_phy101",
      type: "single",
      title: "What is the SI unit of electrical resistance?",
      options: ["Watt", "Joule", "Ohm", "Ampere"],
      correctAnswer: 2,
      marks: 2,
      difficulty: "easy",
      explanation: "The SI unit of electrical resistance is the Ohm (symbol: Ω).",
      createdBy: "usr_teacher_2"
    },
    {
      id: "q_phy_3",
      subjectId: "sub_phy101",
      type: "true_false",
      title: "The speed of light in a vacuum is approximately 300,000 kilometers per second.",
      options: ["True", "False"],
      correctAnswer: 0, // True
      marks: 2,
      difficulty: "easy",
      explanation: "The speed of light in vacuum 'c' is 299,792,458 m/s, approximately 3.0 x 10^5 km/s.",
      createdBy: "usr_teacher_2"
    },

    // SEC301 Questions
    {
      id: "q_sec_1",
      subjectId: "sub_sec301",
      type: "single",
      title: "Which type of cipher uses two distinct mathematical keys: one public and one private?",
      options: ["Symmetric Cipher", "Asymmetric (Public Key) Cipher", "Caesar Cipher", "Stream Cipher"],
      correctAnswer: 1,
      marks: 3,
      difficulty: "easy",
      explanation: "Asymmetric cryptography (such as RSA or ECC) uses a pair of asymmetric keys: a public key for encryption/verification and a private key for decryption/signing.",
      createdBy: "usr_teacher_1"
    },
    {
      id: "q_sec_2",
      subjectId: "sub_sec301",
      type: "multiple",
      title: "Which of the following are prominent OWASP Top 10 Web Application Security Risks? (Select all that apply)",
      options: ["Broken Access Control", "SQL Injection", "CSS Margin Collapse", "Cryptographic Failures"],
      correctAnswer: [0, 1, 3],
      marks: 3,
      difficulty: "medium",
      explanation: "Broken Access Control, Injection, and Cryptographic Failures are classic OWASP Top 10 risks. CSS Margin Collapse is merely a CSS layout behavior.",
      createdBy: "usr_teacher_1"
    }
  ],

  exams: [
    {
      id: "ex_cs101_mid",
      title: "CS101: Web Computing & JavaScript Midterm",
      subjectId: "sub_cs101",
      teacherId: "usr_teacher_1",
      description: "Mid-semester examination covering JavaScript data types, HTTP status codes, DOM architecture, and data structures.",
      durationMinutes: 15,
      totalMarks: 12,
      passingMarks: 7,
      negativeMarking: true,
      negativeDeduction: 0.5,
      shuffleQuestions: true,
      status: "published", // draft, published, archived
      assignedTo: "all", // "all" or array of student IDs
      questionIds: ["q_cs_1", "q_cs_2", "q_cs_3", "q_cs_4", "q_cs_5"],
      instructions: [
        "The exam contains 5 questions with a duration of 15 minutes.",
        "Negative marking is active: 0.5 marks deducted for each incorrect answer.",
        "Ensure stable internet connection and avoid switching browser tabs during the test.",
        "Anti-cheating window monitor is active. Exiting full-screen or switching tabs generates penalty warnings.",
        "Test will automatically auto-submit once the timer reaches 00:00."
      ],
      createdAt: "2026-02-15T09:00:00Z"
    },
    {
      id: "ex_math201_mid",
      title: "MATH201: Calculus & Discrete Math Sprint",
      subjectId: "sub_math201",
      teacherId: "usr_teacher_1",
      description: "Speed quiz on polynomial derivatives, calculus limits, prime number verification, and set theory.",
      durationMinutes: 12,
      totalMarks: 11,
      passingMarks: 6,
      negativeMarking: false,
      negativeDeduction: 0,
      shuffleQuestions: false,
      status: "published",
      assignedTo: "all",
      questionIds: ["q_math_1", "q_math_2", "q_math_3", "q_math_4"],
      instructions: [
        "This exam consists of 4 questions covering Calculus and Discrete logic.",
        "No negative marking will be applied on incorrect responses.",
        "Scratch calculations on paper are allowed. Scientific calculators are not permitted.",
        "Auto-submission will execute when time runs out."
      ],
      createdAt: "2026-02-18T10:30:00Z"
    },
    {
      id: "ex_phy101_quiz",
      title: "PHY101: Fundamental Mechanics Quiz",
      subjectId: "sub_phy101",
      teacherId: "usr_teacher_2",
      description: "Conceptual assessment on Newton's laws of motion, speed of light, and electrical resistance units.",
      durationMinutes: 10,
      totalMarks: 6,
      passingMarks: 4,
      negativeMarking: true,
      negativeDeduction: 0.25,
      shuffleQuestions: true,
      status: "published",
      assignedTo: "all",
      questionIds: ["q_phy_1", "q_phy_2", "q_phy_3"],
      instructions: [
        "Short 3-question conceptual quiz.",
        "Negative marking of 0.25 marks per wrong answer.",
        "Ensure all questions are answered or marked for review before final submission."
      ],
      createdAt: "2026-02-20T14:00:00Z"
    },
    {
      id: "ex_sec301_chal",
      title: "SEC301: Cryptography & AppSec Assessment",
      subjectId: "sub_sec301",
      teacherId: "usr_teacher_1",
      description: "Advanced challenge testing practical understanding of asymmetric encryption schemes and web vulnerability remediation.",
      durationMinutes: 20,
      totalMarks: 6,
      passingMarks: 4,
      negativeMarking: false,
      negativeDeduction: 0,
      shuffleQuestions: true,
      status: "draft", // teacher can publish this!
      assignedTo: "all",
      questionIds: ["q_sec_1", "q_sec_2"],
      instructions: [
        "2 questions covering cryptography and web vulnerabilities.",
        "Read each scenario carefully before marking selections."
      ],
      createdAt: "2026-02-22T16:00:00Z"
    }
  ],

  results: [
    {
      id: "res_init_1",
      examId: "ex_cs101_mid",
      studentId: "usr_student_2", // Emma Watson
      studentName: "Emma Watson",
      examTitle: "CS101: Web Computing & JavaScript Midterm",
      subjectId: "sub_cs101",
      totalMarks: 12,
      score: 10,
      percentage: 83.3,
      passingMarks: 7,
      passed: true,
      timeTakenSeconds: 520,
      tabSwitchCount: 0,
      submittedAt: "2026-02-23T14:22:10Z",
      answers: {
        "q_cs_1": 2, // correct (+2)
        "q_cs_2": [0, 2, 3], // correct (+3)
        "q_cs_3": 1, // correct (+2)
        "q_cs_4": 2, // wrong: picked O(n) instead of O(log n) -> -0.5
        "q_cs_5": "Document Object Model" // correct (+2)
      },
      evaluation: [
        { questionId: "q_cs_1", isCorrect: true, marksAwarded: 2 },
        { questionId: "q_cs_2", isCorrect: true, marksAwarded: 3 },
        { questionId: "q_cs_3", isCorrect: true, marksAwarded: 2 },
        { questionId: "q_cs_4", isCorrect: false, marksAwarded: -0.5 },
        { questionId: "q_cs_5", isCorrect: true, marksAwarded: 2 }
      ]
    },
    {
      id: "res_init_2",
      examId: "ex_math201_mid",
      studentId: "usr_student_3", // Marcus Vance
      studentName: "Marcus Vance",
      examTitle: "MATH201: Calculus & Discrete Math Sprint",
      subjectId: "sub_math201",
      totalMarks: 11,
      score: 5,
      percentage: 45.5,
      passingMarks: 6,
      passed: false,
      timeTakenSeconds: 610,
      tabSwitchCount: 1,
      submittedAt: "2026-02-24T11:15:00Z",
      answers: {
        "q_math_1": 0, // correct (+3)
        "q_math_2": 1, // wrong (+0)
        "q_math_3": 0, // wrong (+0)
        "q_math_4": [0, 2] // partial/wrong (+0)
      },
      evaluation: [
        { questionId: "q_math_1", isCorrect: true, marksAwarded: 3 },
        { questionId: "q_math_2", isCorrect: false, marksAwarded: 0 },
        { questionId: "q_math_3", isCorrect: false, marksAwarded: 0 },
        { questionId: "q_math_4", isCorrect: false, marksAwarded: 0 }
      ]
    }
  ]
};

// Ensure available globally across scripts
if (typeof window !== "undefined") {
  window.SEED_DATA = SEED_DATA;
}
if (typeof global !== "undefined") {
  global.SEED_DATA = SEED_DATA;
}

