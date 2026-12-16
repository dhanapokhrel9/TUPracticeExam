// State
let conceptsData = [];
let allExercisesData = [];
let filteredExercises = [];
let matchingSetsData = [];

let currentCategory = 'articles'; // 'articles' | 'matching' | 'other'
let currentExIndex = 0;
let currentMatchIndex = 0;

// DOM Elements - Primary Tabs
const conceptsContainer = document.getElementById('concepts-container');
const tabConceptsBtn = document.getElementById('tab-concepts-btn');
const tabExercisesBtn = document.getElementById('tab-exercises-btn');
const conceptsTab = document.getElementById('concepts-tab');
const exercisesTab = document.getElementById('exercises-tab');

// DOM Elements - Sub Tabs & Views
const subTabBtns = document.querySelectorAll('.sub-tab-btn');
const standardExView = document.getElementById('standard-ex-view');
const matchingExView = document.getElementById('matching-ex-view');

// DOM Elements - Standard Exercises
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

// Initialize App
async function initApp() {
  try {
    const [conceptsRes, exercisesRes, matchingRes] = await Promise.all([
      fetch('./Data/concepts.json'),
      fetch('./Data/exercises.json'),
      fetch('./Data/matching.json')
    ]);

    conceptsData = await conceptsRes.json();
    allExercisesData = await exercisesRes.json();
    matchingSetsData = await matchingRes.json();

    renderConcepts();
    switchExerciseCategory(currentCategory);
  } catch (error) {
    console.error("Error loading JSON data:", error);
    conceptsContainer.innerHTML = `<div class="loading-state">Failed to load data. Ensure you run via Live Server and have Data/matching.json created.</div>`;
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

  if (category === 'matching') {
    standardExView.classList.add('hidden');
    matchingExView.classList.remove('hidden');
    currentMatchIndex = 0;
    loadMatchingSet(currentMatchIndex);
  } else {
    matchingExView.classList.add('hidden');
    standardExView.classList.remove('hidden');

    if (category === 'articles') {
      filteredExercises = allExercisesData.filter(ex =>
        (ex.type || '').toLowerCase().includes('article')
      );
    } else {
      filteredExercises = allExercisesData.filter(ex => {
        const t = (ex.type || '').toLowerCase();
        return !t.includes('article') && !t.includes('matching');
      });
    }

    currentExIndex = 0;
    loadExercise(currentExIndex);
  }
}

// Render Standard Exercise Item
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

// Render Interactive Matching Set (Question 2)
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
