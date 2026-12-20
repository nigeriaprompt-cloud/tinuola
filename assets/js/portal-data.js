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

  // Sample questions for the exam screen. Written for this demo, not past questions.
  // c = index of the correct option (0 to 3). In the live portal the browser NEVER
  // receives correct answers during a test (see supabase/README.md); only the
  // review after submitting does. Task 2 replaces this with Supabase calls.
  subjects: ['English Language', 'Mathematics', 'Biology', 'Physics', 'Chemistry'],
  questions: [
    { s: 'English Language', q: 'Choose the word that is opposite in meaning to "generous".', o: ['Kind', 'Stingy', 'Wealthy', 'Careful'], c: 1, e: 'Stingy means unwilling to give, the opposite of generous.' },
    { s: 'English Language', q: 'Choose the correct option: She ___ to school every day.', o: ['go', 'goes', 'going', 'gone'], c: 1, e: 'A singular subject (she) takes the verb with -s: goes.' },
    { s: 'Mathematics', q: 'Simplify 3(x + 4) - 2x.', o: ['x + 12', '5x + 12', 'x + 4', '5x + 4'], c: 0, e: '3(x + 4) = 3x + 12. Then 3x + 12 - 2x = x + 12.' },
    { s: 'Mathematics', q: 'What is 25% of 240?', o: ['40', '50', '60', '80'], c: 2, e: '25% is one quarter. 240 divided by 4 is 60.' },
    { s: 'Mathematics', q: 'If 2x + 6 = 14, find x.', o: ['2', '3', '4', '5'], c: 2, e: 'Subtract 6: 2x = 8. Divide by 2: x = 4.' },
    { s: 'Biology', q: 'Which part of a plant cell is the site of photosynthesis?', o: ['Mitochondrion', 'Chloroplast', 'Nucleus', 'Ribosome'], c: 1, e: 'Chloroplasts contain chlorophyll, where photosynthesis happens.' },
    { s: 'Biology', q: 'The basic unit of life is the', o: ['tissue', 'organ', 'cell', 'organism'], c: 2, e: 'All living things are made of one or more cells.' },
    { s: 'Physics', q: 'The SI unit of force is the', o: ['joule', 'watt', 'newton', 'pascal'], c: 2, e: 'Force is measured in newtons (N).' },
    { s: 'Physics', q: 'A car travels 120 km in 2 hours. What is its average speed?', o: ['40 km/h', '60 km/h', '80 km/h', '240 km/h'], c: 1, e: 'Speed = distance / time = 120 / 2 = 60 km/h.' },
    { s: 'Chemistry', q: 'What is the chemical symbol for sodium?', o: ['S', 'So', 'Na', 'N'], c: 2, e: 'Sodium comes from the Latin name natrium, so its symbol is Na.' }
  ],

  courses: [
    { title: 'Computer basics', done: 6, lessons: 8 },
    { title: 'Typing', done: 3, lessons: 10 },
    { title: 'Online safety', done: 0, lessons: 6 }
  ]
};
