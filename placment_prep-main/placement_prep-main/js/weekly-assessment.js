// Weekly Assessment logic
(function () {
  const qTimerMap = { easy: 30, medium: 60, hard: 120 };

  const questionBank = [
    // Aptitude
    { id: 1, type: 'aptitude', difficulty: 'easy', question: 'If 3x + 5 = 20, what is x?', options: ['3', '5', '15', '6'], answer: 0 },
    { id: 2, type: 'aptitude', difficulty: 'medium', question: 'A trains starts at 3 pm and reaches at 7 pm at a distance of 240 km. What is its average speed?', options: ['60 km/h','50 km/h','40 km/h','30 km/h'], answer: 0 },
    { id: 3, type: 'aptitude', difficulty: 'hard', question: 'Solve: If x^2 - 5x + 6 = 0, what are values of x?', options: ['2 and 3','1 and 6','-2 and -3','3 and 6'], answer: 0 },
    { id: 4, type: 'aptitude', difficulty: 'easy', question: 'What is 15% of 200?', options: ['30','25','35','20'], answer: 0 },
    { id: 5, type: 'aptitude', difficulty: 'medium', question: 'If ratio of a:b = 2:3 and b:c = 4:5, what is a:c?', options: ['8:15','2:3','8:5','4:15'], answer: 0 },

    // DSA
    { id: 6, type: 'dsa', difficulty: 'easy', question: 'What is the time complexity of accessing an element by index in an array?', options: ['O(1)','O(n)','O(log n)','O(n log n)'], answer: 0 },
    { id: 7, type: 'dsa', difficulty: 'medium', question: 'Which data structure uses FIFO?', options: ['Queue','Stack','Tree','Graph'], answer: 0 },
    { id: 8, type: 'dsa', difficulty: 'hard', question: 'What is the worst-case time complexity of quicksort?', options: ['O(n^2)','O(n log n)','O(n)','O(log n)'], answer: 0 },
    { id: 9, type: 'dsa', difficulty: 'easy', question: 'Which traversal visits left-root-right for binary trees?', options: ['Inorder','Preorder','Postorder','Level order'], answer: 0 },
    { id: 10, type: 'dsa', difficulty: 'medium', question: 'A hash table handles collisions using which common technique?', options: ['Chaining','Binary search','DFS','Greedy'], answer: 0 },

    // Mixed extras
    { id: 11, type: 'aptitude', difficulty: 'hard', question: 'A clock is set right at 6 am. By how many minutes will it lose in 24 hours if it gains 5 seconds every hour?', options: ['-2 minutes','+2 minutes','+1 minute','-1 minute'], answer: 0 },
    { id: 12, type: 'dsa', difficulty: 'hard', question: 'Which algorithm can find the shortest path in a weighted graph with non-negative weights?', options: ['Dijkstra','Kruskal','Prim','Floyd-Warshall'], answer: 0 },
    { id: 13, type: 'aptitude', difficulty: 'medium', question: 'If a boat travels 30 km upstream and 30 km downstream in 5 hours, and speed of stream is 2 km/h, find speed of boat in still water.', options: ['8 km/h','10 km/h','12 km/h','6 km/h'], answer: 1 },
    { id: 14, type: 'dsa', difficulty: 'medium', question: 'What data structure is ideal for implementing recursion explicitly?', options: ['Stack','Queue','Heap','Set'], answer: 0 },
    { id: 15, type: 'aptitude', difficulty: 'easy', question: 'If a bag has 3 red and 2 blue balls, probability of drawing a red ball is?', options: ['3/5','2/5','1/2','1/5'], answer: 0 },
    { id: 16, type: 'dsa', difficulty: 'easy', question: 'Which is a linear data structure?', options: ['Linked List','Graph','Tree','Heap'], answer: 0 }
  ];

  // State
  let state = {
    questions: [],
    current: 0,
    answers: [],
    timer: null,
    secondsLeft: 0
  };

  // Elements
  const startBtn = document.getElementById('start');
  const heroStartBtn = document.getElementById('hero-start');
  const quizArea = document.getElementById('quiz-area');
  const qCountEl = document.getElementById('q-count');
  const qTypeEl = document.getElementById('q-type');
  const questionEl = document.getElementById('question');
  const optionsEl = document.getElementById('options');
  const timerEl = document.getElementById('timer');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const progressBar = document.getElementById('progress-bar');
  const resultCard = document.getElementById('result-card');
  const resultTitle = document.getElementById('result-title');
  const resultSummary = document.getElementById('result-summary');
  const resultDetails = document.getElementById('result-details');
  const saveBtn = document.getElementById('save-btn');
  const retryBtn = document.getElementById('retry-btn');
  const historyList = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history');
  const historyChartCanvas = document.getElementById('historyChart');
  let historyChart = null;

  function q(selector) { return document.querySelector(selector); }

  function formatTime(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  function pickQuestions(types, difficultyPref, count) {
    let pool = questionBank.filter(q => types.includes(q.type));
    if (pool.length === 0) return [];

    // If preference is mixed, just shuffle and slice
    let weighted = [];
    if (difficultyPref === 'mixed') {
      weighted = pool.slice();
    } else {
      // Favor preferred difficulty
      pool.forEach(item => {
        if (item.difficulty === difficultyPref) {
          weighted.push(item, item); // double weight
        } else {
          weighted.push(item);
        }
      });
    }

    // Shuffle
    for (let i = weighted.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [weighted[i], weighted[j]] = [weighted[j], weighted[i]];
    }
    // Remove duplicates but keep order
    const seen = new Set();
    const uniq = [];
    for (const it of weighted) {
      if (!seen.has(it.id)) {
        uniq.push(it);
        seen.add(it.id);
      }
    }

    return uniq.slice(0, Math.min(count, uniq.length));
  }

  function showQuestion(index) {
    const qobj = state.questions[index];
    if (!qobj) return;
    qCountEl.textContent = `Question ${index + 1}/${state.questions.length}`;
    qTypeEl.textContent = `${qobj.type.toUpperCase()} • ${capitalize(qobj.difficulty)}`;
    questionEl.textContent = qobj.question;
    optionsEl.innerHTML = '';

    qobj.options.forEach((opt, i) => {
      const li = document.createElement('button');
      li.className = 'list-group-item list-group-item-action';
      li.textContent = opt;
      if (state.answers[index] === i) li.classList.add('active');
      li.addEventListener('click', () => {
        state.answers[index] = i;
        // highlight selected
        [...optionsEl.children].forEach((n, idx) => n.classList.toggle('active', idx === i));
      });
      optionsEl.appendChild(li);
    });

    // update progress
    const p = Math.round(((index) / state.questions.length) * 100);
    progressBar.style.width = p + '%';

    // start timer for this question
    startTimerFor(qobj.difficulty);

    // show/hide prev/next
    prevBtn.style.display = index === 0 ? 'none' : 'inline-block';
    nextBtn.textContent = index === state.questions.length - 1 ? 'Finish' : 'Next';
  }

  function startTimerFor(difficulty) {
    clearInterval(state.timer);
    state.secondsLeft = qTimerMap[difficulty] || 45;
    timerEl.textContent = formatTime(state.secondsLeft);
    state.timer = setInterval(() => {
      state.secondsLeft -= 1;
      if (state.secondsLeft <= 0) {
        clearInterval(state.timer);
        // auto move to next question
        handleAutoNext();
      }
      timerEl.textContent = formatTime(Math.max(0, state.secondsLeft));
    }, 1000);
  }

  function handleAutoNext() {
    // leave answer as undefined if none
    goNext();
  }

  function goNext() {
    if (state.current < state.questions.length - 1) {
      state.current += 1;
      showQuestion(state.current);
    } else {
      finishAssessment();
    }
  }

  function goPrev() {
    if (state.current > 0) {
      state.current -= 1;
      showQuestion(state.current);
    }
  }

  function finishAssessment() {
    clearInterval(state.timer);
    quizArea.classList.remove('d-none');
    resultCard.classList.remove('d-none');
    // compute score
    let correct = 0;
    const breakdown = { aptitude: 0, dsa: 0 };
    state.questions.forEach((q, i) => {
      if (state.answers[i] === q.answer) {
        correct += 1;
        breakdown[q.type] += 1;
      }
    });

    resultTitle.textContent = `You scored ${correct} / ${state.questions.length}`;
    resultSummary.textContent = `A quick summary of your attempt.`;
    resultDetails.innerHTML = `
      <p><strong>Correct:</strong> ${correct}</p>
      <p><strong>Aptitude correct:</strong> ${breakdown.aptitude}</p>
      <p><strong>DSA correct:</strong> ${breakdown.dsa}</p>
    `;

    // hide quiz controls
    document.querySelector('.quiz-card').classList.add('d-none');
    // show save option
  }

  async function saveResult() {
    const total = state.questions.length;
    let score = 0;
    const correctList = [];
    state.questions.forEach((q, i) => {
      const ok = state.answers[i] === q.answer;
      if (ok) score += 1;
      correctList.push({ id: q.id, ok });
    });
    const record = {
      id: Date.now(),
      date: new Date().toISOString(),
      score,
      total,
      details: correctList
    };

    // Try saving to server first, fall back to localStorage
    try {
      const resp = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      if (resp.ok) {
        // server returns updated array
        await resp.json();
        renderHistory();
        saveBtn.textContent = 'Saved (server)';
        saveBtn.disabled = true;
        return;
      }
    } catch (e) {
      // fall through to localStorage
    }

    // fallback
    try {
      const raw = localStorage.getItem('weeklyAssessmentHistory');
      const hist = raw ? JSON.parse(raw) : [];
      hist.unshift(record);
      localStorage.setItem('weeklyAssessmentHistory', JSON.stringify(hist));
      renderHistory();
      saveBtn.textContent = 'Saved (local)';
      saveBtn.disabled = true;
    } catch (e) {
      alert('Unable to save result');
    }
  }

  // helper: fetch with timeout
  function fetchWithTimeout(url, opts = {}, timeout = 1000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), timeout);
      fetch(url, opts).then(res => {
        clearTimeout(timer);
        resolve(res);
      }).catch(err => {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  function loadHistory() {
    // Try server first (with short timeout), then fall back to localStorage
    return (async function() {
      const sourceEl = document.getElementById('history-source');
      try {
        const resp = await fetchWithTimeout('/api/history', {}, 900);
        if (resp.ok) {
          const data = await resp.json();
          if (sourceEl) sourceEl.textContent = 'server';
          console.debug('Loaded history from server', data);
          return Array.isArray(data) ? data : [];
        }
      } catch (e) {
        if (sourceEl) sourceEl.textContent = 'local (server unavailable)';
        console.debug('Server history not available, falling back to localStorage', e.message || e);
      }
      try {
        const raw = localStorage.getItem('weeklyAssessmentHistory');
        const data = raw ? JSON.parse(raw) : [];
        if (sourceEl) sourceEl.textContent = 'local';
        console.debug('Loaded history from localStorage', data);
        return data;
      } catch (e) {
        return [];
      }
    })();
  }

  async function renderChart() {
    if (!historyChartCanvas) return;
    const hist = await loadHistory();
    if (!hist || hist.length === 0) {
      if (historyChart) { historyChart.destroy(); historyChart = null; }
      // clear canvas
      const ctxClear = historyChartCanvas.getContext('2d');
      ctxClear.clearRect(0, 0, historyChartCanvas.width, historyChartCanvas.height);
      return;
    }

    // show oldest -> newest left-to-right
    const ordered = hist.slice().reverse();
    const labels = ordered.map(h => (new Date(h.date)).toLocaleString());
    const data = ordered.map(h => Math.round((h.score / h.total) * 100));

    // compute average and pass threshold
    const avg = data.length ? Math.round(data.reduce((a,b) => a+b, 0) / data.length) : 0;
    const passThreshold = 60; // percent (can be adjusted)

    // color-code bars: green if >= passThreshold else coral
    const bgColors = data.map(v => v >= passThreshold ? 'rgba(75,192,192,0.9)' : 'rgba(255,99,71,0.9)');
    const borderColors = data.map(v => v >= passThreshold ? 'rgba(20,120,120,1)' : 'rgba(180,50,40,1)');

    const ctx = historyChartCanvas.getContext('2d');
    if (historyChart) historyChart.destroy();
    historyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            type: 'bar',
            label: 'Score (%)',
            data,
            backgroundColor: bgColors,
            borderColor: borderColors,
            borderWidth: 1
          },
          {
            type: 'line',
            label: `Average (${avg}%)`,
            data: new Array(data.length).fill(avg),
            borderColor: 'rgba(54,162,235,0.9)',
            backgroundColor: 'rgba(54,162,235,0.1)',
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
            order: 2
          },
          {
            type: 'line',
            label: `Pass Threshold (${passThreshold}%)`,
            data: new Array(data.length).fill(passThreshold),
            borderColor: 'rgba(200,0,0,0.85)',
            borderWidth: 1,
            borderDash: [6,6],
            pointRadius: 0,
            order: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, max: 100 }
        },
        plugins: {
          legend: { display: true, position: 'top' },
          tooltip: {
            callbacks: {
              label: function(context) {
                const idx = context.dataIndex;
                const datasetLabel = context.dataset.label || '';
                if (context.dataset.type === 'bar') {
                  const h = ordered[idx];
                  return `${datasetLabel}: ${context.parsed.y}% (${h.score}/${h.total})`;
                }
                return `${datasetLabel}: ${context.parsed.y}%`;
              }
            }
          }
        }
      }
    });
  }

  async function renderHistory() {
    const hist = await loadHistory();
    if (!historyList) return;
    historyList.innerHTML = '';
    if (!hist || hist.length === 0) {
      historyList.innerHTML = '<div class="text-muted">No attempts saved yet.</div>';
      renderChart();
      return;
    }
    hist.forEach(h => {
      const div = document.createElement('div');
      div.className = 'history-item';
      const d = new Date(h.date);
      div.innerHTML = `<div class="d-flex justify-content-between align-items-center"><div><strong>${d.toLocaleString()}</strong><div class="text-muted">Score: ${h.score}/${h.total}</div></div><div><button class="btn btn-sm btn-outline-secondary" data-id="${h.id}">Details</button></div></div>`;
      const btn = div.querySelector('button');
      btn.addEventListener('click', () => {
        // show small modal-like details
        const details = h.details.map((it, idx) => `Q${idx + 1}: ${it.ok ? '✔' : '✖'}`).join('\n');
        alert(`Attempt on ${d.toLocaleString()}\nScore: ${h.score}/${h.total}\n\n${details}`);
      });
      historyList.appendChild(div);
    });
    await renderChart();
  }

  function clearHistory() {
    if (!confirm('Clear all saved assessment history?')) return;
    (async () => {
      try {
        const resp = await fetch('/api/history', { method: 'DELETE' });
        if (resp.ok) {
          // server cleared
          renderHistory();
          return;
        }
      } catch (e) {
        // ignore
      }
      // fallback to localStorage
      localStorage.removeItem('weeklyAssessmentHistory');
      renderHistory();
    })();
  }

  // Helpers
  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Event wiring
  if (heroStartBtn) heroStartBtn.addEventListener('click', () => { startBtn.click(); });

  startBtn.addEventListener('click', () => {
    const includeApt = document.getElementById('opt-aptitude').checked;
    const includeDsa = document.getElementById('opt-dsa').checked;
    const types = [];
    if (includeApt) types.push('aptitude');
    if (includeDsa) types.push('dsa');
    if (types.length === 0) { alert('Please select at least one topic.'); return; }

    const difficultyPref = document.getElementById('difficulty-select').value;
    const num = parseInt(document.getElementById('num-questions').value, 10) || 8;

    const picked = pickQuestions(types, difficultyPref, num);
    if (picked.length === 0) { alert('No questions available for the selected options.'); return; }

    state.questions = picked;
    state.current = 0;
    state.answers = new Array(picked.length);
    document.getElementById('quiz-area').classList.remove('d-none');
    document.querySelector('.quiz-card').classList.remove('d-none');
    resultCard.classList.add('d-none');
    showQuestion(0);
  });

  nextBtn.addEventListener('click', () => { goNext(); });
  prevBtn.addEventListener('click', () => { goPrev(); });
  saveBtn.addEventListener('click', () => { saveResult(); });
  retryBtn.addEventListener('click', () => { location.reload(); });
  clearHistoryBtn.addEventListener('click', () => { clearHistory(); });

  // init
  document.addEventListener('DOMContentLoaded', () => {
    renderHistory();
  });

})();
