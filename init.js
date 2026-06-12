const db = require('./db').db;
const bcrypt = require('bcryptjs');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','teacher','student','parent')),
    name TEXT,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    class TEXT,
    section TEXT,
    roll_number TEXT UNIQUE,
    email TEXT,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    subject TEXT,
    assigned_class TEXT,
    email TEXT,
    phone TEXT,
    qualification TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    target TEXT DEFAULT 'all',
    posted_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS teacher_meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    meeting_date TEXT NOT NULL,
    meeting_time TEXT,
    agenda TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS hourly_attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    date TEXT,
    hour TEXT,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    student_name TEXT,
    class TEXT,
    date TEXT,
    status TEXT CHECK(status IN ('present','absent','leave')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS fees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    total_fee REAL DEFAULT 0,
    paid_amount REAL DEFAULT 0,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    maths REAL DEFAULT 0,
    science REAL DEFAULT 0,
    english REAL DEFAULT 0,
    grade TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS parent_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT,
    student_name TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pdf_uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_name TEXT,
    subject TEXT,
    class TEXT,
    file_name TEXT,
    file_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS question_papers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT,
    class TEXT,
    questions TEXT,
    generated_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS answer_sheets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    subject TEXT,
    answers TEXT,
    score INTEGER,
    feedback TEXT,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS student_subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    subject_id INTEGER,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
  );

  CREATE TABLE IF NOT EXISTS academic_calendar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    event_date TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS internal_marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    subject TEXT,
    marks REAL,
    total_marks REAL DEFAULT 50,
    exam_type TEXT DEFAULT 'Internal',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS leave_applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    from_date TEXT,
    to_date TEXT,
    reason TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS grievances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    category TEXT,
    description TEXT,
    status TEXT DEFAULT 'Open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    title TEXT,
    description TEXT,
    achievement_type TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    category TEXT,
    rating INTEGER,
    comments TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT,
    isbn TEXT,
    quantity INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS lms_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT,
    title TEXT,
    description TEXT,
    content TEXT,
    file_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS outpass_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    from_date TEXT,
    to_date TEXT,
    reason TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT,
    amount REAL,
    payment_mode TEXT,
    transaction_id TEXT,
    status TEXT DEFAULT 'Completed',
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const hash = bcrypt.hashSync('admin123', 10);
const hteacher = bcrypt.hashSync('teacher123', 10);
const hstudent = bcrypt.hashSync('student123', 10);
const hparent = bcrypt.hashSync('parent123', 10);

const insertUser = db.prepare('INSERT OR IGNORE INTO users (username, password, role, name) VALUES (?, ?, ?, ?)');
insertUser.run('admin', hash, 'admin', 'Administrator');
insertUser.run('teacher', hteacher, 'teacher', 'John Teacher');
insertUser.run('student', hstudent, 'student', 'Jane Student');
insertUser.run('parent', hparent, 'parent', 'Bob Parent');

const insertStudent = db.prepare('INSERT OR IGNORE INTO students (name, class, section, roll_number) VALUES (?, ?, ?, ?)');
insertStudent.run('Jane Student', '10', 'A', 'S001');
insertStudent.run('John Doe', '10', 'A', 'S002');
insertStudent.run('Alice Smith', '9', 'B', 'S003');

const insertTeacher = db.prepare('INSERT OR IGNORE INTO teachers (name, subject, email) VALUES (?, ?, ?)');
insertTeacher.run('John Teacher', 'Mathematics', 'teacher@school.com');
insertTeacher.run('Sarah Wilson', 'Science', 'sarah@school.com');

const insertSubject = db.prepare('INSERT OR IGNORE INTO subjects (name, code, description) VALUES (?, ?, ?)');
insertSubject.run('Mathematics', 'MATH01', 'Algebra, Geometry, Calculus');
insertSubject.run('Science', 'SCI01', 'Physics, Chemistry, Biology');
insertSubject.run('English', 'ENG01', 'Grammar, Literature, Writing');
insertSubject.run('History', 'HIS01', 'World History and Geography');
insertSubject.run('Computer Science', 'CS01', 'Programming and Web Development');

const studentId = db.prepare('SELECT id FROM students WHERE name = ?').get('Jane Student');
if (studentId) {
  const link = db.prepare('INSERT OR IGNORE INTO student_subjects (student_id, subject_id) VALUES (?, ?)');
  for (let i = 1; i <= 5; i++) link.run(studentId.id, i);
}

const insertEvent = db.prepare('INSERT OR IGNORE INTO academic_calendar (title, event_date, description) VALUES (?, ?, ?)');
insertEvent.run('Summer Vacation', '2026-05-01', 'School closed for summer break');
insertEvent.run('Term 1 Exams Start', '2026-07-15', 'First term examinations begin');
insertEvent.run('Annual Sports Day', '2026-08-20', 'Annual sports and athletics meet');
insertEvent.run('Parent-Teacher Meeting', '2026-09-10', 'Quarterly parent-teacher interaction');
insertEvent.run('Winter Break', '2026-12-20', 'Winter holidays begin');

const insertBook = db.prepare('INSERT OR IGNORE INTO books (title, author, isbn, quantity) VALUES (?, ?, ?, ?)');
insertBook.run('Mathematics for Class 10', 'R.D. Sharma', '978-81-265-1', 10);
insertBook.run('Science for Class 10', 'NCERT', '978-81-265-2', 15);
insertBook.run('English Literature', 'William Shakespeare', '978-81-265-3', 8);
insertBook.run('Computer Science Fundamentals', 'John Smith', '978-81-265-4', 5);
insertBook.run('World History', 'David Brown', '978-81-265-5', 6);

const insertLMaterial = db.prepare('INSERT OR IGNORE INTO lms_materials (subject, title, description, content) VALUES (?, ?, ?, ?)');
insertLMaterial.run('Mathematics', 'Quadratic Equations', 'Chapter 4 - Quadratic Equations', 'A quadratic equation is an equation of the second degree...');
insertLMaterial.run('Science', 'Newton\'s Laws', 'Chapter 2 - Laws of Motion', 'Newton\'s first law states that an object at rest stays at rest...');
insertLMaterial.run('English', 'Grammar Basics', 'Parts of Speech', 'Nouns, verbs, adjectives, adverbs, pronouns, prepositions, conjunctions...');

const insertAnnouncement = db.prepare('INSERT OR IGNORE INTO announcements (title, content, target, posted_by) VALUES (?, ?, ?, ?)');
insertAnnouncement.run('Welcome to the New Academic Year', 'Classes for the 2026-27 session begin on July 1st. Please collect your timetables from the admin office.', 'all', 'Administrator');
insertAnnouncement.run('Science Fair Announcement', 'The annual science fair will be held on August 15th. Interested students should register by July 30th.', 'student', 'Administrator');
insertAnnouncement.run('Parent-Teacher Meeting', 'The quarterly parent-teacher meeting is scheduled for September 10th. All parents are requested to attend.', 'parent', 'Administrator');

console.log('Database initialized and seeded successfully.');
