// PLACEHOLDER DATA for the portal screens.
// Task 2 replaces every value here with real data from Supabase.
// Keep the shape the same so the screens do not need to change.
window.TIC_DEMO = {
  student: { name: 'Adaeze Okafor', studentId: 'TIC/2026/001', classLevel: 'SS3' },

  // The open test a student can resume (null when there is none).
  activeAttempt: { exam: 'JAMB', mode: 'Mock test', total: 40, answered: 18, minutesLeft: 24 },

  recent: [
    { exam: 'JAMB', subject: 'Mathematics', score: 31, total: 40, date: '18 Dec' },
    { exam: 'WAEC', subject: 'English Language', score: 22, total: 40, date: '16 Dec' },
    { exam: 'NECO', subject: 'Biology', score: 27, total: 40, date: '12 Dec' },
    { exam: 'JAMB', subject: 'Physics', score: 17, total: 30, date: '09 Dec' }
  ],

  courses: [
    { title: 'Computer basics', done: 6, lessons: 8 },
    { title: 'Typing', done: 3, lessons: 10 },
    { title: 'Online safety', done: 0, lessons: 6 }
  ]
};
