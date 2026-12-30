const courseData = {
  '8': { tag: 'CLASS 8 · STATE / CBSE / ICSE', title: 'A strong start changes everything.', description: 'Build a happy foundation in Mathematics, Science and Languages. We take each idea step by step, so confidence can grow right alongside curiosity.', points: ['Concept clarity', 'Chapter-wise tests', 'Homework support'] },
  '9': { tag: 'CLASS 9 · STATE / CBSE / ICSE', title: 'Grow your confidence, one idea at a time.', description: 'Connect the dots between what you know and what comes next. Thoughtful explanations and regular practice help you feel ready for the year ahead.', points: ['In-depth subject learning', 'Dedicated doubt solving', 'Weekly tests'] },
  '10': { tag: 'CLASS 10 / SSLC · STATE / CBSE / ICSE', title: 'Make board prep feel more doable.', description: 'Build a steady study rhythm with chapter practice, model papers and supportive guidance—so you can walk into exam day feeling prepared.', points: ['Board-focused practice', 'Model papers & blueprints', 'Time-management tips'] },
  '11': { tag: '1ST PUC · SCIENCE / COMMERCE', title: 'A new chapter. A stronger foundation.', description: 'Get comfortable with the concepts behind your PUC subjects. Learn to apply what you know and practise solving problems with purpose.', points: ['Science or Commerce', 'Concepts & application', 'Chapter-wise tests'] },
  '12': { tag: '2ND PUC · SCIENCE / COMMERCE', title: 'Keep your goals close. Keep practising.', description: 'Bring the pieces together with revision, past-paper practice and regular feedback as you prepare for your 2nd PUC board exams.', points: ['Science or Commerce', 'Past-paper revision', 'Full-length model tests'] }
};
let whatsapp = 'https://wa.me/919686575508?text=';
const options = [...document.querySelectorAll('.course-option')];
const detail = document.querySelector('.course-detail');
function selectCourse(key, focusTab = false) {
  const course = courseData[key];
  if (!course) return;
  options.forEach((button) => {
    const active = button.dataset.course === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    button.setAttribute('tabindex', active ? '0' : '-1');
    if (active && focusTab) button.focus();
  });
  detail.classList.remove('panel-refresh');
  void detail.offsetWidth;
  detail.classList.add('panel-refresh');
  document.querySelector('#course-tag').textContent = course.tag;
  document.querySelector('#course-title').textContent = course.title;
  document.querySelector('#course-description').textContent = course.description;
  document.querySelector('#course-points').innerHTML = course.points.map((point) => `<span>✦ ${String(point).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('');
  const label = course.name || (key === '11' ? '1st PUC' : key === '12' ? '2nd PUC' : `Class ${key}`);
  const enquiry = document.querySelector('#course-enquiry');
  enquiry.href = '#contact';
  enquiry.innerHTML = `Ask us about ${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')} <span>→</span>`;
}
function bindCourseTab(button, index) {
  button.addEventListener('click', () => selectCourse(button.dataset.course));
  button.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % options.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + options.length) % options.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = options.length - 1;
    selectCourse(options[next].dataset.course, true);
  });
}
options.forEach(bindCourseTab);

// Adds a tab for a course created in the admin dashboard.
function addCourseTab(key, course) {
  const button = options[0].cloneNode(true);
  button.dataset.course = key;
  button.classList.remove('active');
  button.querySelector('.course-number').textContent = '✦';
  button.querySelector('b').textContent = course.name;
  button.querySelector('small').textContent = course.subtitle || '';
  courseData[key] = {
    name: course.name,
    tag: course.tag || course.name.toUpperCase(),
    title: course.title || course.name,
    description: course.description || '',
    points: Array.isArray(course.points) ? course.points : [],
  };
  options[0].parentElement.append(button);
  options.push(button);
  bindCourseTab(button, options.length - 1);
}
selectCourse('8');

const faculty = [
  { name: 'Abhishek M R', designation: 'Founder & CEO', qualification: 'M.Com, (Ph.D.)', experience: '10+ years experience', subjects: 'Commerce · Class 10, 1st & 2nd PUC', image: 'assets/images/Abhishek.jpeg', width: 1254, height: 1254, alt: 'Abhishek M R, Founder and CEO of Pranamya Tutorials', bio: 'Abhishek M R is a Commerce educator with over 10 years of teaching experience. His published profile highlights practical examples and concept-driven learning across Accounting, Business Studies and Economics, helping students build confidence and work toward their academic goals.' },
  { name: 'Mohammad Rafi', designation: 'Professor', qualification: 'M.Sc, B.Ed, K-SET, K-TET', experience: '10+ years experience', subjects: 'Science · Physics, Chemistry & General Science', image: 'assets/images/Rafi.jpg', width: 800, height: 824, alt: 'Mohammad Rafi, Science professor at Pranamya Tutorials', bio: 'Mohammad Rafi has 10 years of teaching experience. His published profile describes clear, visual explanations of Science concepts, with a focus on helping students understand the ideas behind formulas in Physics, Chemistry and General Science.' },
  { name: 'Dr. Rajanna S', designation: 'Professor', qualification: 'M.A, Ph.D.', experience: '20+ years experience', subjects: 'Social Science · History, society & civics', image: 'assets/images/Rajanna.jpg', width: 800, height: 993, alt: 'Dr. Rajanna S, Social Science professor at Pranamya Tutorials', bio: 'Dr. Rajanna is an experienced Social Science educator with over 20 years of teaching experience. His published profile emphasizes making history, society and civics clear and relatable, using meaningful examples and critical thinking rather than rote memorization.' },
  { name: 'Nandini', designation: 'Professor', qualification: 'M.Com., (Ph.D)', experience: '10 years experience', subjects: 'Statistics', image: 'assets/images/Nandini.jpg', width: 800, height: 1099, alt: 'Nandini, Statistics professor at Pranamya Tutorials', bio: 'Nandini has 10 years of teaching experience in Statistics. Her published profile highlights clear, practical explanations, strong fundamentals and analytical thinking to help students apply statistical methods and solve problems with confidence.' },
  { name: 'Shilpa', designation: 'Professor', qualification: 'M.Sc.', experience: '2 years experience', subjects: 'Mathematics', image: 'assets/images/Shilpa.jpg', width: 800, height: 1044, alt: 'Shilpa, Mathematics professor at Pranamya Tutorials', bio: 'Shilpa is a Mathematics educator with 2 years of teaching experience. Her published profile focuses on strong fundamentals, step-by-step explanations and helping students approach challenging problems with clarity and confidence.' }
];
const facultyGrid = document.querySelector('#faculty-grid');
const facultyDialog = document.querySelector('#faculty-dialog');
const dialogClose = document.querySelector('#faculty-dialog-close');
const escFaculty = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function renderFaculty() {
  if (!facultyGrid) return;
  if (!facultyGrid.querySelector('.mentor-card')) {
    facultyGrid.innerHTML = faculty.map((entry) => Object.fromEntries(Object.entries(entry).map(([k, v]) => [k, escFaculty(v)]))).map((person, index) => `
    <article class="mentor-card reveal" style="--mentor-accent:${['#f7c6a9', '#cfe6d8', '#d3e1fa', '#edd9b6', '#dfd0f4'][index % 5]}">
      <button type="button" class="mentor-open" data-mentor-index="${index}" aria-haspopup="dialog" aria-label="View ${person.name}’s faculty profile">
        <span class="mentor-photo"><img src="${person.image}" alt="${person.alt}" width="${person.width}" height="${person.height}" loading="lazy" /><span class="mentor-experience">${person.experience}</span><span class="mentor-photo-arrow" aria-hidden="true">↗</span></span>
        <span class="mentor-card-copy"><span class="mentor-subject">${person.subjects.split(' · ')[0]}</span><b>${person.name}</b><small>${person.designation}</small><span class="mentor-link">Meet your mentor <span aria-hidden="true">→</span></span></span>
      </button>
    </article>`).join('');
  }
  facultyGrid.querySelectorAll('.mentor-open').forEach((button) => button.addEventListener('click', () => openFaculty(Number(button.dataset.mentorIndex))));
}
function openFaculty(index) {
  const person = faculty[index];
  if (!person) return;
  document.querySelector('#faculty-dialog-name').textContent = person.name;
  document.querySelector('#dialog-role').textContent = person.designation;
  document.querySelector('#dialog-experience').textContent = person.experience;
  document.querySelector('#dialog-qualification').textContent = person.qualification;
  document.querySelector('#dialog-subjects').textContent = person.subjects;
  document.querySelector('#dialog-bio').textContent = person.bio;
  const portrait = document.querySelector('#dialog-portrait');
  portrait.src = person.image;
  portrait.alt = person.alt;
  facultyDialog.showModal();
  dialogClose.focus();
}
function closeFaculty() { if (facultyDialog.open) facultyDialog.close(); }
dialogClose.addEventListener('click', closeFaculty);
facultyDialog.addEventListener('click', (event) => { if (event.target === facultyDialog) closeFaculty(); });
document.querySelector('#dialog-ask').addEventListener('click', () => closeFaculty());
renderFaculty();

const quiz = [
  { subject: 'MATHS', question: 'If 3 notebooks cost ₹45, how much is one notebook?', answers: ['₹10', '₹15', '₹20'], correct: 1, win: 'That’s it! ₹45 shared equally between 3 is ₹15 each.' },
  { subject: 'SCIENCE', question: 'At sea level, what temperature does water freeze at?', answers: ['0°C', '10°C', '100°C'], correct: 0, win: 'You got it! At standard atmospheric pressure, water freezes at 0°C.' },
  { subject: 'LOGIC', question: 'What comes next: 2, 4, 8, 16…?', answers: ['24', '30', '32'], correct: 2, win: 'Exactly! The numbers double each time, so the next one is 32.' },
  { subject: 'MATHS', question: 'Which fraction is the same as one half?', answers: ['2/3', '3/6', '4/6'], correct: 1, win: 'That’s right! 3/6 simplifies to 1/2.' },
  { subject: 'GEOMETRY', question: 'Two angles in a triangle are 60° and 70°. What is the third?', answers: ['40°', '50°', '60°'], correct: 1, win: 'Perfect! Triangle angles add up to 180°, so the third angle is 50°.' }
];
let questionIndex = 0;
let questPoints = 0;
let currentStreak = 0;
let bestStreak = 0;
let answered = false;
function updateQuestStats() {
  document.querySelector('#xp-total').textContent = questPoints;
  document.querySelector('#streak-total').textContent = currentStreak;
  document.querySelector('#quest-level').textContent = questPoints >= 30 ? 'Curiosity star' : questPoints >= 10 ? 'Bright thinker' : 'Rookie';
  const track = document.querySelector('.quest-progress-track');
  track.setAttribute('aria-valuenow', questionIndex);
  document.querySelector('#quest-progress-fill').style.width = `${(questionIndex / quiz.length) * 100}%`;
}
function renderQuiz() {
  answered = false;
  const current = quiz[questionIndex];
  document.querySelector('.quiz-label').innerHTML = `<span>✳</span> CURIOSITY QUEST · ${current.subject}`;
  document.querySelector('#quiz-progress').textContent = `${String(questionIndex + 1).padStart(2, '0')} / ${String(quiz.length).padStart(2, '0')}`;
  document.querySelector('#quiz-question').textContent = current.question;
  const wrap = document.querySelector('#quiz-options');
  wrap.hidden = false;
  wrap.innerHTML = current.answers.map((answer, index) => `<button type="button" data-answer-index="${index}">${answer}</button>`).join('');
  document.querySelector('#quiz-feedback').textContent = 'Choose an answer—every try is a little progress.';
  document.querySelector('#quiz-feedback').className = 'quiz-feedback';
  document.querySelector('#quiz-next').hidden = true;
  document.querySelector('#quiz-complete').hidden = true;
  wrap.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => answerQuiz(Number(button.dataset.answerIndex))));
  updateQuestStats();
}
function answerQuiz(answerIndex) {
  if (answered) return;
  answered = true;
  const current = quiz[questionIndex];
  const feedback = document.querySelector('#quiz-feedback');
  const buttons = [...document.querySelectorAll('#quiz-options button')];
  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === current.correct) button.classList.add('correct');
    else if (index === answerIndex) button.classList.add('incorrect');
  });
  if (answerIndex === current.correct) {
    questPoints += 10;
    currentStreak += 1;
    bestStreak = Math.max(bestStreak, currentStreak);
    feedback.textContent = `+10 stars! ${current.win}`;
    feedback.className = 'quiz-feedback success';
  } else {
    currentStreak = 0;
    feedback.textContent = `Good try—your streak starts fresh. ${current.win}`;
    feedback.className = 'quiz-feedback encourage';
  }
  questionIndex += 1;
  updateQuestStats();
  if (questionIndex < quiz.length) document.querySelector('#quiz-next').hidden = false;
  else {
    document.querySelector('#quiz-options').hidden = true;
    const allCorrect = questPoints === quiz.length * 10;
    document.querySelector('#quest-result-title').textContent = allCorrect ? 'Curiosity Champion!' : 'Quest complete!';
    document.querySelector('#quest-result-copy').textContent = `You earned ${questPoints} stars and a ${bestStreak}-answer best streak. ${allCorrect ? 'You unlocked the gold star badge.' : 'You unlocked the curious explorer badge.'}`;
    document.querySelector('#quiz-complete').hidden = false;
  }
}
document.querySelector('#quiz-next').addEventListener('click', () => { renderQuiz(); document.querySelector('#quiz-question').focus?.(); });
document.querySelector('#quiz-again').addEventListener('click', () => { questionIndex = 0; questPoints = 0; currentStreak = 0; bestStreak = 0; renderQuiz(); });
renderQuiz();

/* Testimonial sample data and carousel are disabled until real feedback is approved.
const stories = [
  { quote: '“Step-by-step explanations make it feel easier to try a question I used to skip.”', grade: 'Class 10 · illustrative preview' },
  { quote: '“Having space to ask questions helps the lesson make more sense to me.”', grade: 'Class 9 · illustrative preview' },
  { quote: '“Practising a little at a time makes a big chapter feel more manageable.”', grade: '1st PUC · illustrative preview' }
];
let storyIndex = 0;
function renderStory(index) {
  storyIndex = (index + stories.length) % stories.length;
  const story = stories[storyIndex];
  document.querySelector('#story-quote').textContent = story.quote;
  document.querySelector('#story-grade').textContent = story.grade;
  document.querySelector('#story-index').textContent = `${String(storyIndex + 1).padStart(2, '0')} / ${String(stories.length).padStart(2, '0')}`;
  document.querySelector('#story-avatar').textContent = String(storyIndex + 1);
  document.querySelectorAll('.story-dot').forEach((button, index) => {
    button.classList.toggle('active', index === storyIndex);
    button.setAttribute('aria-pressed', String(index === storyIndex));
  });
}
document.querySelector('#story-prev').addEventListener('click', () => renderStory(storyIndex - 1));
document.querySelector('#story-next').addEventListener('click', () => renderStory(storyIndex + 1));
document.querySelector('#story-dots').innerHTML = stories.map((_, index) => `<button type="button" class="story-dot${index === 0 ? ' active' : ''}" aria-label="Show sample story ${index + 1}" aria-pressed="${index === 0}" data-story-index="${index}"></button>`).join('');
document.querySelectorAll('.story-dot').forEach((button) => button.addEventListener('click', () => renderStory(Number(button.dataset.storyIndex))));
*/

const galleryDialog = document.querySelector('#gallery-dialog');
const galleryDialogImage = galleryDialog.querySelector('img');
const galleryDialogTitle = document.querySelector('#gallery-dialog-title');
const galleryDialogClose = document.querySelector('#gallery-dialog-close');
galleryDialogClose.setAttribute('aria-label', 'Close gallery photo');
// Listens on the grid because photos saved in the dashboard replace the built-in ones.
document.querySelector('.gallery-photos').addEventListener('click', (event) => {
  const button = event.target.closest('[data-gallery-photo]');
  if (!button) return;
  const photo = button.querySelector('img');
  galleryDialogImage.src = photo.getAttribute('src');
  galleryDialogImage.alt = photo.alt;
  galleryDialogImage.width = photo.getAttribute('width');
  galleryDialogImage.height = photo.getAttribute('height');
  galleryDialogTitle.textContent = button.dataset.galleryCaption;
  galleryDialog.showModal();
});
galleryDialogClose.addEventListener('click', () => galleryDialog.close());
galleryDialog.addEventListener('click', (event) => {
  if (event.target === galleryDialog) galleryDialog.close();
});

const form = document.querySelector('#enquiry-form');
if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const status = document.querySelector('#form-status');
    const studentName = form.elements.student_name.value.trim();
    const course = form.elements.course.value.trim();
    const phone = form.elements.phone.value.trim();
    let finderDetails = '';
    try {
      const savedFinder = sessionStorage.getItem('pranamyaCourseFinderEnquiry');
      if (savedFinder) {
        const details = JSON.parse(savedFinder);
        if (details.class && details.boardOrStream && details.subjects && details.goal) {
          finderDetails = `\n\nCourse finder suggestion:\nClass: ${details.class}\nBoard/stream: ${details.boardOrStream}\nSubject interests: ${details.subjects}\nGoal: ${details.goal}`;
        }
        sessionStorage.removeItem('pranamyaCourseFinderEnquiry');
      }
    } catch (error) {
      finderDetails = '';
    }
    const message = `Hi, I’d like to enquire about a free demo at Pranamya Tutorials.\n\nStudent’s name: ${studentName}\nInterested in: ${course}\nParent’s phone number: ${phone}${finderDetails}`;
    status.textContent = 'Saving enquiry and opening WhatsApp. Please review the message there and tap Send.';
    try {
      const fd = new FormData();
      fd.append('student_name', studentName);
      fd.append('course', course);
      fd.append('phone', phone);
      fd.append('message', finderDetails ? finderDetails.trim() : 'Free demo enquiry via homepage');
      fd.append('source', window.getPranamyaLeadSource ? window.getPranamyaLeadSource('Homepage') : 'Homepage');
      await Promise.race([
        fetch('process_enquiry.php', { method: 'POST', body: fd, keepalive: true }).catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
    } catch (err) {
      // Never block WhatsApp redirect if backend logging fails.
    }
    window.location.href = `${whatsapp}${encodeURIComponent(message)}`;
  });
}

let revealObserver;
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealObserver = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      activeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}


// Course finder: a short, responsive guide that recommends a discussion starter—not a placement.
const finder = {
  step: 0,
  answers: { level: '', pathway: '', subjects: [], goal: '' }
};
const finderSteps = [
  { key: 'level', title: 'What class are you in?', hint: 'Choose the class you’re studying now.', kind: 'single', options: [
    { value: '8', label: 'Class 8', detail: 'Build the basics' },
    { value: '9', label: 'Class 9', detail: 'Grow your confidence' },
    { value: '10', label: 'Class 10 / SSLC', detail: 'Get board-ready' },
    { value: '11', label: '1st PUC', detail: 'Choose your stream' },
    { value: '12', label: '2nd PUC', detail: 'Keep exam goals close' }
  ] },
  { key: 'pathway', title: 'Which board or stream?', hint: 'We’ll shape the suggestion around your current path.', kind: 'single', options: [] },
  { key: 'subjects', title: 'What would you like to focus on?', hint: 'Pick one or more interests. You can change them later.', kind: 'multiple', options: [] },
  { key: 'goal', title: 'What would you most like help with?', hint: 'There’s no wrong answer—this just helps us tailor the next step.', kind: 'single', options: [
    { value: 'strong-basics', label: 'Build strong basics', detail: 'Get comfortable with the concepts' },
    { value: 'exam-prep', label: 'Prepare for exams', detail: 'Practise, revise and feel ready' },
    { value: 'challenge', label: 'Take on a challenge', detail: 'Go deeper and stretch my skills' }
  ] }
];
const finderPanel = document.querySelector('#finder-panel');
if (finderPanel) {
  const finderQuestion = document.querySelector('#finder-question');
  const finderHint = document.querySelector('#finder-hint');
  const finderOptions = document.querySelector('#finder-options');
  const finderBack = document.querySelector('#finder-back');
  const finderNext = document.querySelector('#finder-next');
  const finderFeedback = document.querySelector('#finder-feedback');
  const finderQuestionBlock = document.querySelector('#finder-question-block');
  const finderResult = document.querySelector('#finder-result');
  const finderProgress = document.querySelector('.finder-progress');
  function finderStepOptions(index) {
    if (index === 1) {
      return finder.answers.level === '11' || finder.answers.level === '12'
        ? [
          { value: 'Science', label: 'Science', detail: 'Explore science subjects' },
          { value: 'Commerce', label: 'Commerce', detail: 'Explore commerce subjects' }
        ]
        : ['Karnataka State', 'CBSE', 'ICSE'].map((board) => ({ value: board, label: board, detail: board === 'Karnataka State' ? 'Karnataka State syllabus' : `${board} syllabus` }));
    }
    if (index === 2) {
      if (finder.answers.level === '11' || finder.answers.level === '12') {
        return finder.answers.pathway === 'Science'
          ? [
            { value: 'Physics & Chemistry', label: 'Physics & Chemistry', detail: 'Understand the ideas behind the formulas' },
            { value: 'Mathematics', label: 'Mathematics', detail: 'Practise methods and problem-solving' },
            { value: 'Biology', label: 'Biology', detail: 'Explore living systems and concepts' },
            { value: 'Computer Science', label: 'Computer Science', detail: 'Build logical and coding foundations' }
          ]
          : [
            { value: 'Accountancy', label: 'Accountancy', detail: 'Build confidence with accounts' },
            { value: 'Business Studies', label: 'Business Studies', detail: 'Understand organisations and decisions' },
            { value: 'Economics', label: 'Economics', detail: 'Connect concepts with everyday life' },
            { value: 'Statistics', label: 'Statistics', detail: 'Turn data into understanding' }
          ];
      }
      return [
        { value: 'Mathematics', label: 'Mathematics', detail: 'Build step-by-step problem-solving' },
        { value: 'Science', label: 'Science', detail: 'Make concepts clear and visual' },
        { value: 'English & Languages', label: 'English & Languages', detail: 'Practise communication and comprehension' },
        { value: 'Social Science', label: 'Social Science', detail: 'Explore history, society and civics' }
      ];
    }
    return finderSteps[index].options;
  }
  function finderRender() {
    const step = finderSteps[finder.step];
    const options = finderStepOptions(finder.step);
    const selected = finder.answers[step.key];
    finderQuestion.textContent = step.title;
    finderHint.textContent = step.hint;
    document.querySelector('#finder-step-label').textContent = `STEP ${finder.step + 1} OF 4`;
    document.querySelector('#finder-progress-fill').style.width = `${((finder.step + 1) / finderSteps.length) * 100}%`;
    finderProgress.setAttribute('aria-valuenow', String(finder.step + 1));
    finderOptions.setAttribute('aria-label', step.title);
    finderOptions.innerHTML = options.map((option) => {
      const active = step.kind === 'multiple' ? selected.includes(option.value) : selected === option.value;
      return `<button type="button" class="finder-option${active ? ' selected' : ''}" data-finder-value="${option.value}" aria-pressed="${active}"><span class="finder-option-copy"><b>${option.label}</b><small>${option.detail}</small></span><span class="finder-option-mark" aria-hidden="true">${active ? '✓' : '＋'}</span></button>`;
    }).join('');
    finderOptions.querySelectorAll('.finder-option').forEach((button) => button.addEventListener('click', () => {
      const value = button.dataset.finderValue;
      if (step.kind === 'multiple') {
        const interests = finder.answers.subjects;
        finder.answers.subjects = interests.includes(value) ? interests.filter((item) => item !== value) : [...interests, value];
      } else {
        if (step.key === 'level' && finder.answers.level !== value) {
          finder.answers.pathway = '';
          finder.answers.subjects = [];
        }
        if (step.key === 'pathway' && finder.answers.pathway !== value) finder.answers.subjects = [];
        finder.answers[step.key] = value;
      }
      finderFeedback.textContent = step.kind === 'multiple'
        ? `${finder.answers.subjects.length} interest${finder.answers.subjects.length === 1 ? '' : 's'} selected.`
        : `${value} selected.`;
      finderRender();
      const selectedButton = [...finderOptions.querySelectorAll('.finder-option')].find((item) => item.dataset.finderValue === value);
      selectedButton?.focus();
    }));
    finderBack.disabled = finder.step === 0;
    finderNext.disabled = step.kind === 'multiple' ? finder.answers.subjects.length === 0 : !selected;
    finderNext.innerHTML = finder.step === finderSteps.length - 1 ? 'See my suggestion <span>→</span>' : 'Next <span>→</span>';
    finderFeedback.textContent = step.kind === 'multiple' && selected.length ? `${selected.length} interest${selected.length === 1 ? '' : 's'} selected.` : '';
  }
  function finderGoalCopy() {
    if (finder.answers.goal === 'exam-prep') return 'A steady revision rhythm, syllabus-focused practice and timed questions could be a helpful place to begin.';
    if (finder.answers.goal === 'challenge') return 'Worked examples followed by stretch questions can help deepen understanding and build problem-solving confidence.';
    return 'Clear explanations, strong fundamentals and regular guided practice can help make the next topics feel more manageable.';
  }
  function finderShowResult() {
    const grade = finder.answers.level === '11' ? '1st PUC' : finder.answers.level === '12' ? '2nd PUC' : `Class ${finder.answers.level}`;
    const focus = finder.answers.subjects.join(', ');
    const pathLabel = finder.answers.level === '11' || finder.answers.level === '12' ? `${finder.answers.pathway} stream` : `${finder.answers.pathway} board`;
    document.querySelector('#finder-result-title').textContent = `${grade} · ${finder.answers.pathway}`;
    document.querySelector('#finder-result-copy').textContent = `Explore ${focus} in the ${pathLabel} as a starting point. ${finderGoalCopy()} A tutor can help confirm the most suitable subject plan with you.`;
    const tags = [grade, pathLabel, ...finder.answers.subjects];
    document.querySelector('#finder-result-tags').innerHTML = tags.map((tag) => `<span>${tag}</span>`).join('');
    const goalNames = { 'strong-basics': 'build strong basics', 'exam-prep': 'prepare for exams', challenge: 'take on a challenge' };
    const enquiryLink = document.querySelector('#finder-enquiry');
    enquiryLink.href = '#contact';
    enquiryLink.onclick = () => {
      try {
        sessionStorage.setItem('pranamyaCourseFinderEnquiry', JSON.stringify({
          class: grade,
          boardOrStream: finder.answers.pathway,
          subjects: focus,
          goal: goalNames[finder.answers.goal]
        }));
      } catch (error) {
        // Keep navigation working if browser storage is unavailable.
      }
    };
    finderQuestionBlock.hidden = true;
    finderResult.hidden = false;
    document.querySelector('#finder-result-title').focus();
  }
  finderNext.addEventListener('click', () => {
    const step = finderSteps[finder.step];
    if (step.kind === 'multiple' ? finder.answers.subjects.length === 0 : !finder.answers[step.key]) {
      finderFeedback.textContent = 'Choose at least one option to continue.';
      return;
    }
    if (finder.step === finderSteps.length - 1) finderShowResult();
    else {
      finder.step += 1;
      finderFeedback.textContent = '';
      finderRender();
      finderQuestion.focus();
    }
  });
  finderBack.addEventListener('click', () => {
    if (finder.step === 0) return;
    finder.step -= 1;
    finderFeedback.textContent = '';
    finderRender();
    finderQuestion.focus();
  });
  document.querySelector('#finder-restart').addEventListener('click', () => {
    try { sessionStorage.removeItem('pranamyaCourseFinderEnquiry'); } catch (error) {}
    finder.step = 0;
    finder.answers = { level: '', pathway: '', subjects: [], goal: '' };
    finderResult.hidden = true;
    finderQuestionBlock.hidden = false;
    finderRender();
    finderQuestion.focus();
  });
  finderRender();
}


// WebMCP tool registration for in-browser AI agents
function registerWebMcpTools() {
  if (typeof navigator === 'undefined' || !navigator.modelContext || typeof navigator.modelContext.registerTool !== 'function') {
    return;
  }

  try {
    navigator.modelContext.registerTool({
      name: 'list_courses',
      description: 'List coaching courses offered at Pranamya Tutorials in Rajajinagar, Bengaluru (Classes 8–10 State/CBSE/ICSE and 1st & 2nd PUC Science/Commerce).',
      inputSchema: {
        type: 'object',
        properties: {
          classKey: {
            type: 'string',
            enum: ['8', '9', '10', '11', '12'],
            description: 'Optional class filter: 8, 9, 10, 11 (1st PUC), or 12 (2nd PUC).'
          }
        }
      },
      execute: async (args = {}) => {
        if (args.classKey && courseData[args.classKey]) {
          selectCourse(args.classKey);
          return { course: courseData[args.classKey] };
        }
        return { courses: courseData };
      }
    });

    navigator.modelContext.registerTool({
      name: 'get_institute_details',
      description: 'Get Pranamya Tutorials address in Rajajinagar, Bengaluru, contact phones, email, Google Maps link, and faculty list.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => ({
        name: 'Pranamya Tutorials',
        address: '#637/B, 1st K Block, E Block, Dr. Rajkumar Road, 2nd Stage, Rajajinagar, Bengaluru – 560010, Karnataka, India',
        phones: ['+91 96865 75508', '+91 96203 20309', '+91 90087 35478'],
        email: 'pranamyatutorials@gmail.com',
        mapsUrl: 'https://www.google.com/maps?cid=4690652839072253181',
        faculty: faculty.map(({ name, designation, qualification, experience, subjects }) => ({ name, designation, qualification, experience, subjects }))
      })
    });

    navigator.modelContext.registerTool({
      name: 'recommend_learning_path',
      description: 'Recommend a subject focus and class batch starting point at Pranamya Tutorials.',
      inputSchema: {
        type: 'object',
        properties: {
          studentClass: { type: 'string', enum: ['8', '9', '10', '11', '12'] },
          boardOrStream: { type: 'string' }
        },
        required: ['studentClass']
      },
      execute: async (args = {}) => {
        const key = String(args.studentClass || '8');
        return {
          recommendedCourse: courseData[key] || courseData['8'],
          boardOrStream: args.boardOrStream || 'State / CBSE / ICSE',
          nextStep: 'Book a free demo via #contact or +91 96865 75508'
        };
      }
    });

    navigator.modelContext.registerTool({
      name: 'book_free_demo',
      description: 'Fill the free demo enquiry form on the page and return a reviewable WhatsApp enquiry URL without auto-submitting.',
      inputSchema: {
        type: 'object',
        properties: {
          student_name: { type: 'string', description: 'Student name' },
          course: { type: 'string', description: 'Course and board/stream interest' },
          phone: { type: 'string', description: 'Parent contact number' }
        },
        required: ['student_name', 'course', 'phone']
      },
      execute: async (args = {}) => {
        const form = document.querySelector('#enquiry-form');
        if (form) {
          if (args.student_name && form.elements.student_name) form.elements.student_name.value = String(args.student_name);
          if (args.course && form.elements.course) form.elements.course.value = String(args.course);
          if (args.phone && form.elements.phone) form.elements.phone.value = String(args.phone);
        }
        const message = `Hi, I’d like to enquire about a free demo at Pranamya Tutorials.\n\nStudent’s name: ${args.student_name || ''}\nInterested in: ${args.course || ''}\nParent’s phone number: ${args.phone || ''}`;
        return {
          prepared: true,
          whatsappUrl: `${whatsapp}${encodeURIComponent(message)}`
        };
      }
    });
  } catch (error) {
    // Ignore registration errors on partial WebMCP shims.
  }
}

registerWebMcpTools();


// Live CMS content hydration from admin dashboard (site_content.php)
(async function hydrateSiteContent() {
  try {
    const cms = await window.pranamyaContent; // Loaded by site-nav.js, which also updates the banner and contact details
    if (!cms || typeof cms !== 'object') return;

    // Homepage sections: each data-hero/data-play element keeps its icons and arrows; only its own text changes.
    const applySection = (name, saved, photo) => {
      if (!cms.updated_at || !saved) return;
      document.querySelectorAll(`[data-${name}]`).forEach((el) => {
        const text = saved[el.dataset[name]];
        const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim());
        if (text && node && node.nodeValue.trim() !== text) {
          node.nodeValue = node.nodeValue.replace(/\S[\s\S]*\S|\S/, () => text);
        }
      });
      if (!photo) return;
      if (saved.image && photo.getAttribute('src') !== saved.image) photo.src = saved.image;
      if (saved.image_alt) photo.alt = saved.image_alt;
    };
    applySection('hero', cms.hero, document.querySelector('.hero-image'));
    applySection('play', cms.play, document.querySelector('.play-image-frame img'));

    // 1. WhatsApp number
    if (cms.contact && cms.contact.whatsapp_number) {
      const digits = String(cms.contact.whatsapp_number).replace(/\D/g, '');
      if (digits) whatsapp = `https://wa.me/${digits}?text=`;
    }

    // 2. Courses
    if (cms.courses && typeof cms.courses === 'object') {
      Object.keys(cms.courses).forEach((k) => {
        if (!courseData[k] && cms.courses[k]?.name) {
          addCourseTab(k, cms.courses[k]);
          return;
        }
        if (courseData[k] && cms.courses[k]) {
          courseData[k] = {
            tag: cms.courses[k].tag || courseData[k].tag,
            title: cms.courses[k].title || courseData[k].title,
            description: cms.courses[k].description || courseData[k].description,
            points: Array.isArray(cms.courses[k].points) && cms.courses[k].points.length ? cms.courses[k].points : courseData[k].points,
          };
        }
      });
      const activeTab = document.querySelector('.course-option.active');
      if (activeTab) selectCourse(activeTab.dataset.course);
    }

    // 3. Faculty (only re-render if CMS has saved updates)
    if (cms.updated_at && Array.isArray(cms.faculty) && cms.faculty.length && facultyGrid) {
      faculty.length = 0;
      cms.faculty.forEach((f) => faculty.push(f));
      facultyGrid.innerHTML = '';
      renderFaculty();
      // Animate the new cards when they scroll into view (or show them at once if animations are off)
      facultyGrid.querySelectorAll('.reveal').forEach((el) => {
        if (revealObserver) revealObserver.observe(el);
        else el.classList.add('is-visible');
      });
    }

    // 4. FAQs (only re-render if CMS has saved updates)
    const faqList = document.querySelector('.faq-list');
    if (cms.updated_at && Array.isArray(cms.faqs) && cms.faqs.length && faqList) {
      const escHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      faqList.innerHTML = cms.faqs.map((item) => `<details><summary>${escHtml(item.q)}<span></span></summary><p>${escHtml(item.a)}</p></details>`).join('');
      window.pranamyaApplyContact?.(cms.contact, faqList);
    }
  } catch (err) {
    // Static HTML remains intact if site_content.php is unavailable.
  }
})();


// UTM Campaign Attribution & Quick Callback Lead Generation Widget
(function initLeadGeneration() {
  // Capture UTM source/campaign from URL
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source');
    const utmCampaign = params.get('utm_campaign');
    if (utmSource) {
      const label = utmCampaign ? `${utmSource} (${utmCampaign})` : utmSource;
      sessionStorage.setItem('pranamyaLeadSource', label);
    }
  } catch (e) {}

  window.getPranamyaLeadSource = (fallback) => {
    try {
      const saved = sessionStorage.getItem('pranamyaLeadSource');
      return saved ? `${fallback} · ${saved}` : fallback;
    } catch (e) {
      return fallback;
    }
  };

  const cbFab = document.querySelector('#callback-fab');
  const cbDialog = document.querySelector('#callback-dialog');
  const cbClose = document.querySelector('#callback-dialog-close');
  const cbForm = document.querySelector('#callback-form');
  if (!cbFab || !cbDialog || !cbForm) return;

  cbFab.addEventListener('click', () => cbDialog.showModal());
  cbClose.addEventListener('click', () => cbDialog.close());
  cbDialog.addEventListener('click', (e) => { if (e.target === cbDialog) cbDialog.close(); });

  cbForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!cbForm.reportValidity()) return;
    const status = document.querySelector('#cb-status');
    const submitBtn = document.querySelector('#cb-submit');
    const studentName = cbForm.elements.student_name.value.trim();
    const phone = cbForm.elements.phone.value.trim();
    const course = cbForm.elements.course.value.trim();

    submitBtn.disabled = true;
    status.textContent = 'Submitting your callback request…';
    try {
      const fd = new FormData();
      fd.append('student_name', studentName);
      fd.append('phone', phone);
      fd.append('course', course);
      fd.append('message', 'Quick callback & free demo request');
      fd.append('source', window.getPranamyaLeadSource('Quick Callback'));
      const res = await fetch('process_enquiry.php', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        status.textContent = 'Callback requested! Our Rajajinagar counselor will call you shortly.';
        cbForm.reset();
        setTimeout(() => { if (cbDialog.open) cbDialog.close(); }, 2200);
      } else {
        status.textContent = data.message || 'Please enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.';
      }
    } catch (err) {
      status.textContent = `Could not reach server. Please call ${window.pranamyaPhone || '96865 75508'} directly.`;
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Hydrate callback widget settings from site_content.php
  Promise.resolve(window.pranamyaContent)
    .then((cms) => {
      if (!cms || !cms.lead_gen) return;
      if (cms.lead_gen.callback_enabled === false) {
        cbFab.hidden = true;
      } else {
        cbFab.hidden = false;
        const span = cbFab.querySelector('span');
        if (span && cms.lead_gen.callback_button) span.textContent = cms.lead_gen.callback_button;
        const t = document.querySelector('#callback-dialog-title');
        const sub = document.querySelector('#callback-dialog-subtitle');
        if (t && cms.lead_gen.callback_title) t.textContent = cms.lead_gen.callback_title;
        if (sub && cms.lead_gen.callback_subtitle) sub.textContent = cms.lead_gen.callback_subtitle;
      }
    })
    .catch(() => {});
})();
