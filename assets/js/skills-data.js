// PLACEHOLDER digital skills courses. Written for this demo.
// Task 2 moves courses, lessons and progress into Supabase (courses, lessons, lesson_progress tables);
// keep this shape so the screens do not need to change.
// Lesson body items: a plain string is a paragraph; { steps: [...] } is a numbered list.
// Quiz: c = index of the correct option.
(function () {
  var KEY = 'tic_skills_progress'; // demo only: progress is kept in this browser until Supabase is connected

  var S = window.TIC_SKILLS = {
    courses: [
      {
        id: 'basics', title: 'Computer basics', level: 'Beginner', blurb: 'Know your computer and use it with confidence.',
        lessons: [
          { t: 'Parts of a computer', mins: 5,
            body: ['A computer has hardware (the parts you can touch) and software (the programs that run on it).',
              'Input devices send information in: the keyboard, mouse and microphone. Output devices send information out: the screen, speakers and printer.',
              'The processor (CPU) is the brain. Memory (RAM) holds what you are working on right now. Storage keeps your files even when the power is off.'],
            tip: 'When a computer is slow, closing programs you are not using frees up memory.',
            quiz: [{ q: 'Which of these is an input device?', o: ['Printer', 'Keyboard', 'Speaker', 'Screen'], c: 1 },
                   { q: 'Which part keeps your files when the power is off?', o: ['RAM', 'Storage', 'Mouse', 'Speaker'], c: 1 }] },
          { t: 'Using the mouse and keyboard', mins: 6,
            body: ['Left-click selects or opens something. Right-click opens a menu of extra choices. Double-click opens a file or program.',
              'Useful keyboard shortcuts save time:',
              { steps: ['Ctrl + C copies what you selected.', 'Ctrl + V pastes it somewhere else.', 'Ctrl + Z undoes your last action.', 'Ctrl + S saves your work.'] }],
            tip: 'On a Mac, use the Command key instead of Ctrl.',
            quiz: [{ q: 'Which shortcut undoes your last action?', o: ['Ctrl + S', 'Ctrl + V', 'Ctrl + Z', 'Ctrl + C'], c: 2 },
                   { q: 'What does a right-click usually open?', o: ['A menu of choices', 'The shutdown screen', 'A new file always', 'Nothing'], c: 0 }] },
          { t: 'Files and folders', mins: 6,
            body: ['A file is one item, such as a photo, a document or a song. A folder is a container that keeps related files together.',
              'Give files clear names, like "Biology notes Term 1", not "New document 7". Put them in folders by subject so you can find them quickly.',
              { steps: ['Right-click an empty space.', 'Choose New, then Folder.', 'Type a name and press Enter.', 'Drag files into the folder.'] }],
            tip: 'If you cannot find a file, use the search box on your computer and type part of its name.',
            quiz: [{ q: 'What is a folder for?', o: ['Playing music', 'Keeping related files together', 'Connecting to the internet', 'Making the screen brighter'], c: 1 },
                   { q: 'Which is the clearest file name?', o: ['New document 7', 'asdf', 'Biology notes Term 1', 'file'], c: 2 }] },
          { t: 'Shutting down and staying safe', mins: 4,
            body: ['Always shut down from the Start menu instead of holding the power button. This lets the computer close your files safely.',
              'Save your work often. Press Ctrl + S every few minutes so a power cut does not cost you your work.',
              'Never plug in a flash drive you found, and ask a teacher before installing a program.'],
            tip: 'Keep a copy of important schoolwork on a second device or in the cloud.',
            quiz: [{ q: 'What is the best way to turn off a computer?', o: ['Hold the power button', 'Pull out the plug', 'Use Shut down in the Start menu', 'Close the lid and leave'], c: 2 },
                   { q: 'How often should you save your work?', o: ['Only at the end of the day', 'Never', 'Every few minutes', 'Once a week'], c: 2 }] }
        ]
      },
      {
        id: 'typing', title: 'Typing', level: 'Beginner', blurb: 'Type faster and with fewer mistakes.',
        lessons: [
          { t: 'Home row and posture', mins: 5,
            body: ['Sit upright with your feet flat on the floor and your wrists relaxed, not bent. Keep the screen at eye level.',
              'Rest your fingers on the home row: A S D F for your left hand and J K L ; for your right hand. Your thumbs rest on the space bar.',
              'The small bumps on F and J help you find the home row without looking down.'],
            tip: 'Take a short break every 20 minutes to rest your eyes and hands.',
            quiz: [{ q: 'Which keys does your left hand rest on?', o: ['A S D F', 'Q W E R', 'Z X C V', 'U I O P'], c: 0 },
                   { q: 'What do the bumps on F and J help you do?', o: ['Type faster by themselves', 'Find the home row without looking', 'Hold the keyboard still', 'Show which keys are broken'], c: 1 }] },
          { t: 'Top and bottom rows', mins: 6,
            body: ['Reach up or down from the home row with the finger closest to the key, then return to the home row each time.',
              'Practise short words first: "the", "and", "with", "school". Speed comes after accuracy.'],
            tip: 'Accuracy first. If you rush and make mistakes, you will fix them more slowly than you typed.',
            quiz: [{ q: 'After pressing a key in the top row, your finger should', o: ['Stay there', 'Return to the home row', 'Move to the space bar', 'Lift off the keyboard for a minute'], c: 1 },
                   { q: 'What should you build first?', o: ['Speed', 'Accuracy', 'Volume', 'Brightness'], c: 1 }] },
          { t: 'Numbers and punctuation', mins: 6,
            body: ['The number row sits above the letters. Use the finger nearest each number and return to the home row.',
              'Capital letters need Shift. Hold Shift with the opposite hand, then press the letter.',
              'Common punctuation: full stop (.), comma (,), question mark (?). Leave one space after each.'],
            tip: 'Press Shift with your pinky on the opposite side from the letter you want.',
            quiz: [{ q: 'Which key do you hold to type a capital letter?', o: ['Tab', 'Shift', 'Enter', 'Esc'], c: 1 },
                   { q: 'How many spaces go after a full stop?', o: ['None', 'One', 'Three', 'Five'], c: 1 }] },
          { t: 'Building speed', mins: 5,
            body: ['Typing speed is measured in words per minute (WPM). A good target for students is 30 to 40 WPM with few mistakes.',
              { steps: ['Practise 10 to 15 minutes every day.', 'Look at the screen, not the keys.', 'Keep a steady rhythm.', 'Test yourself once a week and note your WPM.'] }],
            tip: 'Short daily practice beats one long session a week.',
            quiz: [{ q: 'What does WPM stand for?', o: ['Words per minute', 'Writing per month', 'Windows per mouse', 'Wires per machine'], c: 0 },
                   { q: 'What practice schedule works best?', o: ['Once a month', 'A little every day', 'Only before exams', 'Never look at the screen again'], c: 1 }] }
        ]
      },
      {
        id: 'safety', title: 'Online safety', level: 'Beginner', blurb: 'Protect yourself and your accounts on the internet.',
        lessons: [
          { t: 'Strong passwords', mins: 5,
            body: ['A strong password is long, at least 12 characters, and hard to guess. A phrase of random words works well.',
              'Do not use your name, birthday or phone number. Use a different password for each important account.',
              'Never share your password, not even with friends. A teacher or school office will never ask for it by message.'],
            tip: 'A password manager on a trusted device can remember them all for you.',
            quiz: [{ q: 'Which password is the strongest?', o: ['tinuola123', 'password', 'river-lamp-orange-seven-cloud', '12345678'], c: 2 },
                   { q: 'Who should you share your password with?', o: ['Your best friend', 'No one', 'Anyone who asks nicely', 'Everyone in class'], c: 1 }] },
          { t: 'Spotting scams and fake messages', mins: 6,
            body: ['Scam messages often create panic or promise free money: "Your account will close today", "You won a prize".',
              'Warning signs: spelling mistakes, an unknown sender, a strange link, or a request for your password or bank details.',
              { steps: ['Stop. Do not click the link.', 'Check who really sent it.', 'Ask a parent or teacher.', 'Delete it and block the sender.'] }],
            tip: 'Real banks and schools never ask for your PIN or password by message.',
            quiz: [{ q: 'A message says you won a prize and asks for your PIN. What should you do?', o: ['Send the PIN quickly', 'Click the link to check', 'Do not respond, and tell an adult', 'Forward it to all your friends'], c: 2 },
                   { q: 'Which is a warning sign of a scam?', o: ['A message from a known friend you expected', 'Urgent pressure to act now', 'A message with your correct name only', 'A normal greeting'], c: 1 }] },
          { t: 'Privacy on social media', mins: 5,
            body: ['Anything you post can be copied and may stay online for years. Think before you post.',
              'Keep your home address, phone number and school timetable private. Set your profile to friends only and accept only people you know.'],
            tip: 'If you would not say it in front of your parents or teacher, do not post it.',
            quiz: [{ q: 'Which should you keep private online?', o: ['Your favourite colour', 'Your home address', 'A school sports result', 'A recipe'], c: 1 },
                   { q: 'Who should you accept as a friend?', o: ['Anyone who asks', 'Only people you know', 'Strangers with good photos', 'Everyone in your area'], c: 1 }] },
          { t: 'Being kind and getting help', mins: 4,
            body: ['Treat people online the way you would face to face. Do not share unkind messages or embarrassing photos of anyone.',
              'If someone bullies you or makes you uncomfortable, do not reply. Save the evidence, block them and tell a trusted adult.'],
            tip: 'Telling someone is not tattling. It is how problems get fixed.',
            quiz: [{ q: 'Someone is bullying you online. What is a good first step?', o: ['Reply with insults', 'Keep it secret', 'Save the evidence and tell a trusted adult', 'Delete everything and say nothing'], c: 2 },
                   { q: 'Should you share an embarrassing photo of a classmate?', o: ['Yes, it is funny', 'Only with a few friends', 'Never', 'If they are not online'], c: 2 }] }
        ]
      }
    ]
  };

  // ---- Progress (demo: stored in this browser only) ----
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  S.doneList = function (courseId) {
    var a = load()[courseId];
    return Array.isArray(a) ? a : [];
  };
  S.markDone = function (courseId, n) {
    try {
      var all = load();
      var a = Array.isArray(all[courseId]) ? all[courseId] : [];
      if (a.indexOf(n) === -1) a.push(n);
      all[courseId] = a;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (e) { /* storage blocked: progress simply will not persist */ }
  };
  S.find = function (id) {
    for (var i = 0; i < S.courses.length; i++) if (S.courses[i].id === id) return S.courses[i];
    return null;
  };
  // First lesson that is not done yet (0-based), or the last one when all are done.
  S.nextIndex = function (c) {
    var d = S.doneList(c.id);
    for (var i = 0; i < c.lessons.length; i++) if (d.indexOf(i) === -1) return i;
    return c.lessons.length - 1;
  };
})();
