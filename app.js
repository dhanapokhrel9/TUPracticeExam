// State
let conceptsData = [];
let allExercisesData = [];
let filteredExercises = [];
let wordChoiceData = [];
let matchingSetsData = [];
let translationsData = [];

let currentCategory = 'articles'; // 'articles' | 'wordchoice' | 'matching' | 'other' | 'translations'
let currentExIndex = 0;
let currentWcIndex = 0;
let currentMatchIndex = 0;
let currentGrIndex = 0;
let currentTrIndex = 0;

// DOM Elements - Primary Tabs
const conceptsContainer = document.getElementById('concepts-container');
const tabConceptsBtn = document.getElementById('tab-concepts-btn');
const tabExercisesBtn = document.getElementById('tab-exercises-btn');
const conceptsTab = document.getElementById('concepts-tab');
const exercisesTab = document.getElementById('exercises-tab');

// DOM Elements - Sub Tabs & Views
const subTabBtns = document.querySelectorAll('.sub-tab-btn');
const standardExView = document.getElementById('standard-ex-view');
const wordchoiceExView = document.getElementById('wordchoice-ex-view');
const matchingExView = document.getElementById('matching-ex-view');
const grExView = document.getElementById('gr-ex-view');
const translationExView = document.getElementById('translation-ex-view');

// DOM Elements - Standard Exercises (Articles)
const exCounter = document.getElementById('ex-counter');
const exType = document.getElementById('ex-type');
const exPrompt = document.getElementById('ex-prompt');
const exHint = document.getElementById('ex-hint');
const userInput = document.getElementById('ex-user-input');
const checkBtn = document.getElementById('check-btn');
const feedbackBox = document.getElementById('feedback-box');
const feedbackStatus = document.getElementById('feedback-status');
const feedbackCorrect = document.getElementById('feedback-correct');
const feedbackExplain = document.getElementById('feedback-explain');
const prevExBtn = document.getElementById('prev-ex-btn');
const nextExBtn = document.getElementById('next-ex-btn');

// DOM Elements - Word Choice Exercises
const wcCounter = document.getElementById('wc-counter');
const wcType = document.getElementById('wc-type');
const wcPrompt = document.getElementById('wc-prompt');
const wcHint = document.getElementById('wc-hint');
const wcOptionsContainer = document.getElementById('wc-options-container');
const wcFeedbackBox = document.getElementById('wc-feedback-box');
const wcFeedbackStatus = document.getElementById('wc-feedback-status');
const wcFeedbackCorrect = document.getElementById('wc-feedback-correct');
const wcFeedbackExplain = document.getElementById('wc-feedback-explain');
const prevWcBtn = document.getElementById('prev-wc-btn');
const nextWcBtn = document.getElementById('next-wc-btn');

// DOM Elements - Matching Exercises
const matchCounter = document.getElementById('match-counter');
const matchTitle = document.getElementById('match-title');
const columnBList = document.getElementById('column-b-list');
const matchingRowsContainer = document.getElementById('matching-rows-container');
const checkMatchBtn = document.getElementById('check-match-btn');
const matchFeedbackBox = document.getElementById('match-feedback-box');
const matchStatus = document.getElementById('match-status');
const matchExplanationsList = document.getElementById('match-explanations-list');
const prevMatchBtn = document.getElementById('prev-match-btn');
const nextMatchBtn = document.getElementById('next-match-btn');

// DOM Elements - Grammar & Rearrange Multiple Choice
const grCounter = document.getElementById('gr-counter');
const grType = document.getElementById('gr-type');
const grPrompt = document.getElementById('gr-prompt');
const grHint = document.getElementById('gr-hint');
const grOptionsContainer = document.getElementById('gr-options-container');
const grFeedbackBox = document.getElementById('gr-feedback-box');
const grFeedbackStatus = document.getElementById('gr-feedback-status');
const grFeedbackCorrect = document.getElementById('gr-feedback-correct');
const grFeedbackExplain = document.getElementById('gr-feedback-explain');
const prevGrBtn = document.getElementById('prev-gr-btn');
const nextGrBtn = document.getElementById('next-gr-btn');

// DOM Elements - Daily Sentences (Recommended Answer Only)
const trCounter = document.getElementById('tr-counter');
const trType = document.getElementById('tr-type');
const trPrompt = document.getElementById('tr-prompt');
const trHint = document.getElementById('tr-hint');
const trUserInput = document.getElementById('tr-user-input');
const trShowBtn = document.getElementById('tr-show-btn');
const trFeedbackBox = document.getElementById('tr-feedback-box');
const trFeedbackStatus = document.getElementById('tr-feedback-status');
const trFeedbackRecommended = document.getElementById('tr-feedback-recommended');
const trFeedbackExplain = document.getElementById('tr-feedback-explain');
const prevTrBtn = document.getElementById('prev-tr-btn');
const nextTrBtn = document.getElementById('next-tr-btn');

// Initialize App
async function initApp() {
  try {
    const [conceptsRes, exercisesRes, wordChoiceRes, matchingRes, translationsRes] = await Promise.all([
      fetch('./Data/concepts.json'),
      fetch('./Data/exercises.json'),
      fetch('./Data/wordchoice.json'),
      fetch('./Data/matching.json'),
      fetch('./Data/translations.json')
    ]);

    conceptsData = await conceptsRes.json();
    allExercisesData = await exercisesRes.json();
    wordChoiceData = await wordChoiceRes.json();
    matchingSetsData = await matchingRes.json();
    translationsData = translationsRes.ok ? await translationsRes.json() : [];

    renderConcepts();
    switchExerciseCategory(currentCategory);
  } catch (error) {
    console.error("Error loading JSON data:", error);
    conceptsContainer.innerHTML = `<div class="loading-state">Failed to load data. Ensure all JSON files in ./Data/ exist and are valid JSON.</div>`;
  }
}

// Render Concepts
function renderConcepts() {
  conceptsContainer.innerHTML = '';

  conceptsData.forEach(item => {
    const card = document.createElement('article');
    card.className = 'concept-card';

    const rulesList = (item.rulesEn || []).map(rule => `<li>${rule}</li>`).join('');
    const examplesList = item.examples ? item.examples.map(ex => `<li>${ex}</li>`).join('') : '';

    card.innerHTML = `
      <div class="card-tag">${item.tag || ''}</div>
      <h2>${item.title || ''}</h2>
      <div class="lang-block en">
        <p><strong>English Rules:</strong></p>
        <ul>${rulesList}</ul>
      </div>
      <div class="lang-block np">
        <p><strong>नेपाली व्याख्या:</strong></p>
        <p>${item.explanationNp || ''}</p>
      </div>
      ${item.examples ? `
        <div class="lang-block examples">
          <p><strong>Examples:</strong></p>
          <ul>${examplesList}</ul>
        </div>
      ` : ''}
    `;

    conceptsContainer.appendChild(card);
  });
}

// Switch Exercise Sub-Category
function switchExerciseCategory(category) {
  currentCategory = category;

  subTabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });

  standardExView.classList.add('hidden');
  wordchoiceExView.classList.add('hidden');
  matchingExView.classList.add('hidden');
  grExView.classList.add('hidden');
  translationExView.classList.add('hidden');

  if (category === 'wordchoice') {
    wordchoiceExView.classList.remove('hidden');
    loadWordChoice(currentWcIndex);
  } else if (category === 'matching') {
    matchingExView.classList.remove('hidden');
    loadMatchingSet(currentMatchIndex);
  } else if (category === 'translations') {
    translationExView.classList.remove('hidden');
    loadTranslation(currentTrIndex);
  } else if (category === 'other') {
    filteredExercises = allExercisesData.filter(ex => {
      const t = (ex.type || '').toLowerCase();
      return !t.includes('article') && !t.includes('matching');
    });
    currentGrIndex = 0;
    grExView.classList.remove('hidden');
    loadGrammarRearrange(currentGrIndex);
  } else {
    filteredExercises = allExercisesData.filter(ex =>
      (ex.type || '').toLowerCase().includes('article')
    );
    currentExIndex = 0;
    standardExView.classList.remove('hidden');
    loadExercise(currentExIndex);
  }
}

// Render Standard Exercise Item (Articles)
function loadExercise(index) {
  if (!Array.isArray(filteredExercises) || filteredExercises.length === 0) {
    exCounter.innerText = 'Problem 0 of 0';
    exType.innerText = 'No Exercises';
    exPrompt.innerText = 'No items found for this category yet.';
    exHint.innerText = '';
    userInput.value = '';
    feedbackBox.classList.add('hidden');
    return;
  }

  const safeIndex = Math.max(0, Math.min(index, filteredExercises.length - 1));
  currentExIndex = safeIndex;
  const ex = filteredExercises[safeIndex];

  exCounter.innerText = `Problem ${safeIndex + 1} of ${filteredExercises.length}`;
  exType.innerText = ex.type || 'Exercise';
  exPrompt.innerText = ex.prompt || '';
  exHint.innerText = ex.hint ? `Hint: ${ex.hint}` : '';
  userInput.value = '';
  feedbackBox.classList.add('hidden');
}

// Check Standard Exercise Answer
checkBtn.addEventListener('click', () => {
  if (!Array.isArray(filteredExercises) || filteredExercises.length === 0) return;

  const ex = filteredExercises[currentExIndex];
  const userText = userInput.value.trim().toLowerCase().replace(/\.$/, '');
  const correctText = (ex.answer || '').toLowerCase().replace(/\.$/, '');

  feedbackBox.classList.remove('hidden');
  feedbackCorrect.innerText = `Correct Answer: ${ex.answer || ''}`;
  feedbackExplain.innerText = `English: ${ex.explanationEn || ''}\nनेपाली: ${ex.explanationNp || ''}`;

  if (userText && userText === correctText) {
    feedbackStatus.innerText = "✓ Correct!";
    feedbackStatus.className = "status correct";
  } else {
    feedbackStatus.innerText = "✗ Review Answer Below";
    feedbackStatus.className = "status incorrect";
  }
});

// Render Daily Sentence Translation Item (No Right/Wrong Grading)
function loadTranslation(index) {
  if (!Array.isArray(translationsData) || translationsData.length === 0) {
    trCounter.innerText = 'Problem 0 of 0';
    trType.innerText = 'No Daily Sentences';
    trPrompt.innerText = 'Add items to Data/translations.json to practice.';
    trHint.innerText = '';
    trUserInput.value = '';
    trFeedbackBox.classList.add('hidden');
    return;
  }

  const safeIndex = Math.max(0, Math.min(index, translationsData.length - 1));
  currentTrIndex = safeIndex;
  const item = translationsData[safeIndex];

  trCounter.innerText = `Problem ${safeIndex + 1} of ${translationsData.length}`;
  trType.innerText = item.type || 'Daily Use English Sentences';
  trPrompt.innerText = item.prompt || '';
  trHint.innerText = item.hint ? `Hint: ${item.hint}` : '';
  trUserInput.value = '';
  trFeedbackBox.classList.add('hidden');
}

trShowBtn.addEventListener('click', () => {
  if (!Array.isArray(translationsData) || translationsData.length === 0) return;

  const item = translationsData[currentTrIndex];
  const answers = Array.isArray(item.recommendedAnswers)
    ? item.recommendedAnswers
    : item.answer
      ? [item.answer]
      : [];

  trFeedbackBox.classList.remove('hidden');
  trFeedbackStatus.innerText = 'Recommended Answer';
  trFeedbackStatus.className = 'status neutral';
  trFeedbackRecommended.innerText = answers.length > 1
    ? `Recommended options:\n• ${answers.join('\n• ')}`
    : `Recommended: ${answers[0] || ''}`;
  trFeedbackExplain.innerText = `English: ${item.explanationEn || ''}\nनेपाली: ${item.explanationNp || ''}`;
});

// Build Multiple-Choice Options Fallback if Missing in JSON
function getMcOptions(item) {
  if (Array.isArray(item.options) && item.options.length > 0) {
    return item.options;
  }
  const ans = item.answer || '';
  const rawPrompt = (item.prompt || '').replace(/^Rearrange:\s*/i, '');
  const parts = rawPrompt.split('/').map(s => s.trim()).filter(Boolean);
  const pool = [ans];
  if (parts.length >= 3) {
    pool.push(parts.slice().reverse().join(' '));
    pool.push(parts.slice(1).concat(parts[0]).join(' '));
  }
  return [...new Set(pool)].filter(Boolean);
}

// Render Multiple-Choice Grammar & Rearrange
function loadGrammarRearrange(index) {
  if (!Array.isArray(filteredExercises) || filteredExercises.length === 0) {
    grCounter.innerText = 'Problem 0 of 0';
    grType.innerText = 'No Grammar & Rearrange Questions';
    grPrompt.innerText = 'No items found for this category yet.';
    grHint.innerText = '';
    grOptionsContainer.innerHTML = '';
    grFeedbackBox.classList.add('hidden');
    return;
  }

  const safeIndex = Math.max(0, Math.min(index, filteredExercises.length - 1));
  currentGrIndex = safeIndex;
  const item = filteredExercises[safeIndex];
  const options = getMcOptions(item);

  grCounter.innerText = `Problem ${safeIndex + 1} of ${filteredExercises.length}`;
  grType.innerText = item.type || 'Grammar & Rearrange';
  grPrompt.innerText = item.prompt || '';
  grHint.innerText = item.hint ? `Hint: ${item.hint}` : '';
  grFeedbackBox.classList.add('hidden');

  grOptionsContainer.innerHTML = options.map(opt => `
    <button type="button" class="wc-option-btn" data-option="${opt}">${opt}</button>
  `).join('');

  grOptionsContainer.querySelectorAll('.wc-option-btn').forEach(btn => {
    btn.addEventListener('click', () => handleGrSelect(btn.dataset.option));
  });
}

// Handle Grammar & Rearrange Multiple-Choice Selection
function handleGrSelect(selectedOption) {
  const item = filteredExercises[currentGrIndex];
  const buttons = grOptionsContainer.querySelectorAll('.wc-option-btn');
  const norm = str => (str || '').trim().toLowerCase().replace(/\.$/, '');
  const correctNorm = norm(item.answer);

  buttons.forEach(btn => {
    btn.classList.remove('opt-correct', 'opt-incorrect');
    const btnNorm = norm(btn.dataset.option);
    if (btnNorm === correctNorm) {
      btn.classList.add('opt-correct');
    } else if (btn.dataset.option === selectedOption) {
      btn.classList.add('opt-incorrect');
    }
  });

  grFeedbackBox.classList.remove('hidden');
  grFeedbackCorrect.innerText = `Correct Answer: ${item.answer}`;
  grFeedbackExplain.innerText = `English: ${item.explanationEn || ''}\nनेपाली: ${item.explanationNp || ''}`;

  if (norm(selectedOption) === correctNorm) {
    grFeedbackStatus.innerText = "✓ Correct!";
    grFeedbackStatus.className = "status correct";
  } else {
    grFeedbackStatus.innerText = "✗ Not quite — see explanation below";
    grFeedbackStatus.className = "status incorrect";
  }
}

// Render Word Choice Exercise
function loadWordChoice(index) {
  if (!Array.isArray(wordChoiceData) || wordChoiceData.length === 0) {
    wcCounter.innerText = 'Problem 0 of 0';
    wcType.innerText = 'No Word Choice Questions';
    wcPrompt.innerText = 'No items found in Data/wordchoice.json.';
    wcHint.innerText = '';
    wcOptionsContainer.innerHTML = '';
    wcFeedbackBox.classList.add('hidden');
    return;
  }

  const safeIndex = Math.max(0, Math.min(index, wordChoiceData.length - 1));
  currentWcIndex = safeIndex;
  const item = wordChoiceData[safeIndex];

  wcCounter.innerText = `Problem ${safeIndex + 1} of ${wordChoiceData.length}`;
  wcType.innerText = item.type || 'Word & Phrase Choice';
  wcPrompt.innerText = item.prompt || '';
  wcHint.innerText = item.hint ? `Hint: ${item.hint}` : '';
  wcFeedbackBox.classList.add('hidden');

  wcOptionsContainer.innerHTML = (item.options || []).map(opt => `
    <button type="button" class="wc-option-btn" data-option="${opt}">${opt}</button>
  `).join('');

  wcOptionsContainer.querySelectorAll('.wc-option-btn').forEach(btn => {
    btn.addEventListener('click', () => handleWordChoiceSelect(btn.dataset.option));
  });
}

// Handle Word Choice Tap
function handleWordChoiceSelect(selectedOption) {
  const item = wordChoiceData[currentWcIndex];
  const buttons = wcOptionsContainer.querySelectorAll('.wc-option-btn');

  buttons.forEach(btn => {
    btn.classList.remove('opt-correct', 'opt-incorrect');
    if (btn.dataset.option === item.answer) {
      btn.classList.add('opt-correct');
    } else if (btn.dataset.option === selectedOption) {
      btn.classList.add('opt-incorrect');
    }
  });

  wcFeedbackBox.classList.remove('hidden');
  wcFeedbackCorrect.innerText = `Correct Answer: ${item.answer}`;
  wcFeedbackExplain.innerText = `English: ${item.explanationEn || ''}\nनेपाली: ${item.explanationNp || ''}`;

  if (selectedOption === item.answer) {
    wcFeedbackStatus.innerText = "✓ Correct!";
    wcFeedbackStatus.className = "status correct";
  } else {
    wcFeedbackStatus.innerText = "✗ Not quite — see explanation below";
    wcFeedbackStatus.className = "status incorrect";
  }
}

// Render Interactive Matching Set
function loadMatchingSet(index) {
  if (!Array.isArray(matchingSetsData) || matchingSetsData.length === 0) {
    matchCounter.innerText = 'Set 0 of 0';
    matchTitle.innerText = 'No Matching Sets';
    columnBList.innerHTML = '';
    matchingRowsContainer.innerHTML = '';
    matchFeedbackBox.classList.add('hidden');
    return;
  }

  const safeIndex = Math.max(0, Math.min(index, matchingSetsData.length - 1));
  currentMatchIndex = safeIndex;
  const set = matchingSetsData[safeIndex];

  matchCounter.innerText = `Set ${safeIndex + 1} of ${matchingSetsData.length}`;
  matchTitle.innerText = set.title || 'Question 2: Sentence Matching';
  matchFeedbackBox.classList.add('hidden');

  const colBHtml = (set.columnB || []).map(opt => `
    <div class="col-b-item"><strong>${opt.key}.</strong> ${opt.text}</div>
  `).join('');
  columnBList.innerHTML = `<div class="column-b-title">Column B (Endings)</div>${colBHtml}`;

  const dropdownOptions = `
    <option value="">-- Select ending from Column B --</option>
    ${(set.columnB || []).map(opt => `<option value="${opt.key}">${opt.key}. ${opt.text}</option>`).join('')}
  `;

  matchingRowsContainer.innerHTML = (set.items || []).map((item, idx) => `
    <div class="match-row" id="match-row-${idx}">
      <div class="match-stem"><strong>${idx + 1}.</strong> ${item.stem}</div>
      <select class="match-select" data-row-index="${idx}">
        ${dropdownOptions}
      </select>
    </div>
  `).join('');
}

// Check Matching Set Answers
checkMatchBtn.addEventListener('click', () => {
  if (!Array.isArray(matchingSetsData) || matchingSetsData.length === 0) return;

  const set = matchingSetsData[currentMatchIndex];
  const items = set.items || [];
  const selects = matchingRowsContainer.querySelectorAll('.match-select');
  let score = 0;

  selects.forEach((select, idx) => {
    const rowEl = document.getElementById(`match-row-${idx}`);
    const correctKey = items[idx]?.answerKey;
    rowEl.classList.remove('row-correct', 'row-incorrect');

    if (select.value === correctKey) {
      score++;
      rowEl.classList.add('row-correct');
    } else {
      rowEl.classList.add('row-incorrect');
    }
  });

  matchFeedbackBox.classList.remove('hidden');
  matchStatus.innerText = `Score: ${score} / ${items.length} Correct`;
  matchStatus.className = score === items.length ? 'status correct' : 'status incorrect';

  matchExplanationsList.innerHTML = items.map((item, idx) => {
    const matchedOpt = (set.columnB || []).find(opt => opt.key === item.answerKey);
    return `
      <div class="match-explain-item">
        <div><span class="pair-badge">${idx + 1} → ${item.answerKey}:</span> ${item.stem} <strong>${matchedOpt ? matchedOpt.text : ''}</strong></div>
        <div style="margin-top: 3px; color: #94a3b8;"><strong>EN:</strong> ${item.explanationEn || ''}</div>
        <div class="np-text"><strong>नेपाली:</strong> ${item.explanationNp || ''}</div>
      </div>
    `;
  }).join('');
});

// Primary Tab Controls
tabConceptsBtn.addEventListener('click', () => {
  tabConceptsBtn.classList.add('active');
  tabExercisesBtn.classList.remove('active');
  conceptsTab.classList.add('active');
  exercisesTab.classList.remove('active');
});

tabExercisesBtn.addEventListener('click', () => {
  tabExercisesBtn.classList.add('active');
  tabConceptsBtn.classList.remove('active');
  exercisesTab.classList.add('active');
  conceptsTab.classList.remove('active');
});

// Exercise Sub-Tab Controls
subTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    switchExerciseCategory(btn.dataset.category);
  });
});

// Standard Exercise Navigation
prevExBtn.addEventListener('click', () => {
  if (filteredExercises.length === 0) return;
  currentExIndex = (currentExIndex - 1 + filteredExercises.length) % filteredExercises.length;
  loadExercise(currentExIndex);
});

nextExBtn.addEventListener('click', () => {
  if (filteredExercises.length === 0) return;
  currentExIndex = (currentExIndex + 1) % filteredExercises.length;
  loadExercise(currentExIndex);
});

// Grammar & Rearrange Multiple Choice Navigation
prevGrBtn.addEventListener('click', () => {
  if (filteredExercises.length === 0) return;
  currentGrIndex = (currentGrIndex - 1 + filteredExercises.length) % filteredExercises.length;
  loadGrammarRearrange(currentGrIndex);
});

nextGrBtn.addEventListener('click', () => {
  if (filteredExercises.length === 0) return;
  currentGrIndex = (currentGrIndex + 1) % filteredExercises.length;
  loadGrammarRearrange(currentGrIndex);
});

// Daily Sentences Navigation
prevTrBtn.addEventListener('click', () => {
  if (translationsData.length === 0) return;
  currentTrIndex = (currentTrIndex - 1 + translationsData.length) % translationsData.length;
  loadTranslation(currentTrIndex);
});

nextTrBtn.addEventListener('click', () => {
  if (translationsData.length === 0) return;
  currentTrIndex = (currentTrIndex + 1) % translationsData.length;
  loadTranslation(currentTrIndex);
});

// Word Choice Navigation
prevWcBtn.addEventListener('click', () => {
  if (wordChoiceData.length === 0) return;
  currentWcIndex = (currentWcIndex - 1 + wordChoiceData.length) % wordChoiceData.length;
  loadWordChoice(currentWcIndex);
});

nextWcBtn.addEventListener('click', () => {
  if (wordChoiceData.length === 0) return;
  currentWcIndex = (currentWcIndex + 1) % wordChoiceData.length;
  loadWordChoice(currentWcIndex);
});

// Matching Set Navigation
prevMatchBtn.addEventListener('click', () => {
  if (matchingSetsData.length === 0) return;
  currentMatchIndex = (currentMatchIndex - 1 + matchingSetsData.length) % matchingSetsData.length;
  loadMatchingSet(currentMatchIndex);
});

nextMatchBtn.addEventListener('click', () => {
  if (matchingSetsData.length === 0) return;
  currentMatchIndex = (currentMatchIndex + 1) % matchingSetsData.length;
  loadMatchingSet(currentMatchIndex);
});

// Start App
initApp();
