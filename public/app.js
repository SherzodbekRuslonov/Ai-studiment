// Global Application State
const state = {
  sessionId: localStorage.getItem('studymate_session') || `sess_${Math.random().toString(36).substring(2, 9)}`,
  theme: localStorage.getItem('studymate_theme') || 'dark',
  uiLang: localStorage.getItem('studymate_uilang') || 'en',
  activeMode: 'frontend', // 'frontend' or 'languages'
  targetLang: 'ko', // 'ko', 'ru', 'en'
  isPaid: false,
  userEmail: localStorage.getItem('studymate_email') || 'guest@example.uz',
  currentPlanId: 'free',
  checkoutSelectedPlan: 'pro_monthly',
  checkoutSelectedProvider: 'Click',
  checkoutAmount: 120000,
  lastCorrectedCode: '',
  lastExampleCode: ''
};

// Save session id
localStorage.setItem('studymate_session', state.sessionId);

// Sample Buggy & Clean Codes for Demonstration
const SAMPLE_CODES = {
  buggy: `<!-- Buggy Frontend Code Demo -->
<div class="user-profile">
  <h2>Welcome to Frontend Mastery
  <p>Learn responsive layout and error handling
  <button onclick=triggerAlert() class="btn">Click Me</button>
</div>

<style>
  .user-profile {
    background: #1e293b;
    padding: 20px;
    border-radius: 8px;
    color: white;
  
  .btn {
    background: #6366f1;
    color: white;
    padding: 8px 16px;
    border: none;
</style>

<script>
  function triggerAlert() {
    const message = "Hello from buggy code!"
    console.log(message)
    alert(message)
  }
</script>`,

  clean: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .card {
      background: #1e293b;
      border: 1px solid rgba(255,255,255,0.1);
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.3);
      max-width: 440px;
      width: 100%;
      text-align: center;
    }
    .btn {
      background: #6366f1;
      color: #ffffff;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 14px;
      transition: background 0.2s;
    }
    .btn:hover { background: #4f46e5; }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      background: rgba(16,185,129,0.2);
      color: #34d399;
      border-radius: 99px;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 12px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Valid HTML5 + Modern CSS</div>
    <h2>Modern Frontend Card</h2>
    <p>Semantic structure with responsive styles and isolated JS.</p>
    <button class="btn" id="demoBtn">Interactive Counter: 0</button>
  </div>
  <script>
    let count = 0;
    const btn = document.getElementById('demoBtn');
    btn.addEventListener('click', () => {
      count++;
      btn.textContent = 'Interactive Counter: ' + count;
    });
  </script>
</body>
</html>`
};

// Quick Language Practice Prompts
const LANGUAGE_PROMPTS = {
  ko: [
    { text: '저는 사과를 먹어요.', label: '저는 사과를 먹어요. (Correct)' },
    { text: '나 학교 가요 어제.', label: '나 학교 가요 어제 (Word order error)' },
    { text: '이 책이 얼마예요?', label: '이 책이 얼마예요? (Asking price)' },
    { text: '한국어를 잘 하고 싶어요.', label: '한국어를 잘 하고 싶어요 (Want to speak well)' }
  ],
  ru: [
    { text: 'Я изучаю фронтенд разработку.', label: 'Я изучаю фронтенд... (Correct)' },
    { text: 'Мы вчера идет в кино.', label: 'Мы вчера идет... (Tense mismatch error)' },
    { text: 'Сколько стоит эта подписка?', label: 'Сколько стоит эта... (Question)' },
    { text: 'Мне нравится изучать языки с AI.', label: 'Мне нравится изучать... (Natural)' }
  ],
  en: [
    { text: 'She do not understand the error.', label: 'She do not understand (Subject-verb error)' },
    { text: 'I have been learning frontend since 2 years.', label: 'Since 2 years (Preposition error)' },
    { text: 'Could you please explain this concept in detail?', label: 'Polite inquiry (Natural)' },
    { text: 'Consistent daily practice creates remarkable results.', label: 'Advanced vocabulary (Clean)' }
  ]
};

// ============================================================
// INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // 1. Setup Entrance Greeting Animation
  initEntranceGreeting();

  // 2. Setup Theme
  applyTheme(state.theme);

  // 3. Setup UI Language
  const uiLangSelect = document.getElementById('appUiLang');
  if (uiLangSelect) {
    uiLangSelect.value = state.uiLang;
    uiLangSelect.addEventListener('change', (e) => {
      state.uiLang = e.target.value;
      localStorage.setItem('studymate_uilang', state.uiLang);
      updateLanguageChips();
    });
  }

  // 4. Load initial sample code in Editor
  const codeEditor = document.getElementById('codeEditor');
  if (codeEditor) {
    codeEditor.value = SAMPLE_CODES.buggy;
    runLivePreview();
  }

  // 5. Setup Language Prompts
  updateLanguageChips();

  // 6. Check existing subscription status
  checkUserSubscriptionStatus();

  // 7. Track session & Heartbeat
  trackSession();
  setInterval(sendHeartbeat, 20000);

  // 8. Setup navigation tabs
  setupNavLinks();
});

// ============================================================
// 1. ENTRANCE GREETING ANIMATION
// ============================================================
function initEntranceGreeting() {
  const overlay = document.getElementById('welcomeOverlay');
  const enterBtn = document.getElementById('enterPlatformBtn');

  if (!overlay || !enterBtn) return;

  enterBtn.addEventListener('click', () => {
    overlay.classList.add('fade-out');
    // Sound / Haptic subtle feeling
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 800);
  });
}

// ============================================================
// 2. THEME CONTROLLER
// ============================================================
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('studymate_theme', theme);

  const sun = document.getElementById('themeIconSun');
  const moon = document.getElementById('themeIconMoon');
  if (theme === 'light') {
    if (sun) sun.style.display = 'block';
    if (moon) moon.style.display = 'none';
  } else {
    if (sun) sun.style.display = 'none';
    if (moon) moon.style.display = 'block';
  }
}

document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
});

// ============================================================
// 3. MODE SWITCHER (Frontend vs Languages)
// ============================================================
window.switchMode = function(mode) {
  state.activeMode = mode;
  const tabFrontend = document.getElementById('tabFrontend');
  const tabLanguages = document.getElementById('tabLanguages');
  const frontendStudio = document.getElementById('frontendStudio');
  const languagesStudio = document.getElementById('languagesStudio');

  if (mode === 'frontend') {
    tabFrontend?.classList.add('active');
    tabLanguages?.classList.remove('active');
    if (frontendStudio) frontendStudio.style.display = 'block';
    if (languagesStudio) languagesStudio.style.display = 'none';
  } else {
    tabLanguages?.classList.add('active');
    tabFrontend?.classList.remove('active');
    if (frontendStudio) frontendStudio.style.display = 'none';
    if (languagesStudio) languagesStudio.style.display = 'block';
  }

  // Update session tracking mode
  sendHeartbeat();
};

function setupNavLinks() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      const target = link.getAttribute('data-target');
      if (target === 'learn-section') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (target === 'lessons-section') {
        document.getElementById('lessonsSection')?.scrollIntoView({ behavior: 'smooth' });
      } else if (target === 'pricing-section') {
        document.getElementById('pricingSection')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ============================================================
// INTERACTIVE LESSONS & ANIMATED QUIZZES
// ============================================================
window.checkLessonQuiz = function(btnElement, lang, isCorrect) {
  const container = btnElement.closest('.quiz-interactive');
  if (!container) return;

  const allBtns = container.querySelectorAll('.quiz-btn');
  allBtns.forEach(b => {
    b.classList.remove('correct', 'wrong');
  });

  const feedbackId = lang === 'en' ? 'quizFeedbackEn' : 'quizFeedbackKo';
  const feedbackElem = document.getElementById(feedbackId);

  if (isCorrect) {
    btnElement.classList.add('correct');
    if (feedbackElem) {
      feedbackElem.style.color = 'var(--success)';
      feedbackElem.textContent = lang === 'en' 
        ? '🎉 Correct! "My brother" is 3rd person singular, so we use "lives". Great job!' 
        : '🎉 정답입니다! "저"는 모음으로 끝나므로 주제격 조사 "는"이 결합하여 "저는"이 됩니다!';
    }
  } else {
    btnElement.classList.add('wrong');
    if (feedbackElem) {
      feedbackElem.style.color = 'var(--danger)';
      feedbackElem.textContent = lang === 'en'
        ? '❌ Try again! Notice the subject: singular nouns take verbs with -s (lives).'
        : '❌ 다시 시도해보세요! 받침 유무(자음/모음)를 확인하세요. 저(모음) + 는.';
    }
  }
};

// ============================================================
// 4. FRONTEND EDITOR & AI DIAGNOSTICS
// ============================================================
window.loadSampleCode = function(type) {
  const codeEditor = document.getElementById('codeEditor');
  if (codeEditor) {
    codeEditor.value = SAMPLE_CODES[type] || '';
    runLivePreview();
  }
};

window.clearEditor = function() {
  const codeEditor = document.getElementById('codeEditor');
  if (codeEditor) {
    codeEditor.value = '';
    runLivePreview();
  }
};

window.runLivePreview = function() {
  const codeEditor = document.getElementById('codeEditor');
  const frame = document.getElementById('livePreviewFrame');
  if (!codeEditor || !frame) return;

  const content = codeEditor.value;
  const doc = frame.contentDocument || frame.contentWindow.document;
  doc.open();
  doc.write(content);
  doc.close();
};

window.diagnoseCode = async function() {
  const codeEditor = document.getElementById('codeEditor');
  const analyzeBtn = document.getElementById('analyzeCodeBtn');
  const panel = document.getElementById('aiDiagnosisPanel');

  if (!codeEditor) return;
  const code = codeEditor.value.trim();

  if (!code) {
    alert('Please enter some code to analyze.');
    return;
  }

  analyzeBtn.disabled = true;
  analyzeBtn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
    <span>Analyzing with AI...</span>
  `;

  try {
    const res = await fetch('/api/ai/analyze-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        language: 'html',
        explanationLang: state.uiLang
      })
    });

    const data = await res.json();
    renderDiagnosisResult(data);
  } catch (err) {
    console.error('Diagnosis error:', err);
    alert('Failed to connect to AI Tutor. Please try again.');
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
      <span>AI Detect & Teach Errors</span>
    `;
  }
};

function renderDiagnosisResult(data) {
  const panel = document.getElementById('aiDiagnosisPanel');
  const title = document.getElementById('diagnosisTitle');
  const statusBadge = document.getElementById('statusBadge');
  const explanation = document.getElementById('diagnosisExplanation');
  const issuesList = document.getElementById('issuesList');
  const correctedCodeBlock = document.getElementById('correctedCodeBlock');
  const exampleCodeBlock = document.getElementById('exampleCodeBlock');
  const modelBadge = document.getElementById('aiModelBadge');

  if (!panel) return;

  state.lastCorrectedCode = data.correctedCode || '';
  state.lastExampleCode = data.exampleCode || '';

  if (modelBadge) {
    modelBadge.textContent = data.modelUsed ? `Engine: ${data.modelUsed}` : 'AI Education Engine';
  }

  if (data.hasErrors) {
    statusBadge.className = 'badge-status error';
    statusBadge.textContent = `${data.issues ? data.issues.length : 1} Error(s) Found`;
  } else {
    statusBadge.className = 'badge-status success';
    statusBadge.textContent = 'Syntax Valid & Clean';
  }

  explanation.textContent = data.explanation || 'Review the insights below:';

  // Issues list
  issuesList.innerHTML = '';
  if (data.issues && data.issues.length > 0) {
    data.issues.forEach(issue => {
      const item = document.createElement('div');
      item.className = 'issue-item';
      item.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--danger); flex-shrink: 0; margin-top: 2px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <div>
          <strong style="color: var(--text-primary);">${escapeHtml(issue.title)}</strong>
          <p style="margin-top: 4px; color: var(--text-secondary);">${escapeHtml(issue.desc)}</p>
        </div>
      `;
      issuesList.appendChild(item);
    });
  }

  if (correctedCodeBlock) correctedCodeBlock.textContent = data.correctedCode || '';
  if (exampleCodeBlock) exampleCodeBlock.textContent = data.exampleCode || '';

  panel.style.display = 'block';
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

window.applyCorrectedCode = function() {
  if (!state.lastCorrectedCode) return;
  const editor = document.getElementById('codeEditor');
  if (editor) {
    editor.value = state.lastCorrectedCode;
    runLivePreview();
  }
};

window.applyExampleCode = function() {
  if (!state.lastExampleCode) return;
  const editor = document.getElementById('codeEditor');
  if (editor) {
    editor.value = state.lastExampleCode;
    runLivePreview();
  }
};

// ============================================================
// 5. LANGUAGE ACADEMY & AI TUTOR
// ============================================================
window.setTargetLanguage = function(lang) {
  state.targetLang = lang;
  document.querySelectorAll('.lang-pill').forEach(pill => pill.classList.remove('active'));

  const labels = {
    ko: { title: '한국어 (Korean) Practice Arena', label: 'Enter a sentence in Korean to practice:' },
    ru: { title: 'Русский язык (Russian) Practice Arena', label: 'Введите предложение на русском для анализа:' },
    en: { title: 'English Grammar & Fluency Arena', label: 'Enter a sentence in English to practice:' }
  };

  const titleElem = document.getElementById('langStudioTitle');
  const labelElem = document.getElementById('langInputLabel');

  if (titleElem) titleElem.textContent = labels[lang].title;
  if (labelElem) labelElem.textContent = labels[lang].label;

  // Highlight pill
  event?.currentTarget?.classList.add('active');

  updateLanguageChips();
};

function updateLanguageChips() {
  const container = document.getElementById('quickPromptChips');
  if (!container) return;

  const prompts = LANGUAGE_PROMPTS[state.targetLang] || LANGUAGE_PROMPTS.en;
  container.innerHTML = '';

  prompts.forEach(p => {
    const chip = document.createElement('button');
    chip.className = 'prompt-chip';
    chip.textContent = p.label;
    chip.onclick = () => {
      const input = document.getElementById('langTextInput');
      if (input) {
        input.value = p.text;
        submitLanguagePractice();
      }
    };
    container.appendChild(chip);
  });
}

window.submitLanguagePractice = async function() {
  const input = document.getElementById('langTextInput');
  const btn = document.getElementById('analyzeLangBtn');
  const resultContainer = document.getElementById('langResultContainer');

  if (!input) return;
  const text = input.value.trim();
  if (!text) {
    alert('Please enter a sentence to practice.');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = `<span>AI Tutor Analyzing...</span>`;

  try {
    const res = await fetch('/api/ai/language-tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        targetLang: state.targetLang,
        userLanguage: state.uiLang
      })
    });

    const data = await res.json();
    renderLanguageFeedback(data);
  } catch (err) {
    console.error('Language tutor error:', err);
    alert('Failed to connect to AI Language Tutor.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
      <span>Analyze Grammar & Learn</span>
    `;
  }
};

function renderLanguageFeedback(data) {
  const container = document.getElementById('langResultContainer');
  if (!container) return;

  const hasErr = data.hasErrors !== undefined ? data.hasErrors : false;

  let examplesHtml = '';
  if (data.examples && data.examples.length > 0) {
    examplesHtml = data.examples.map(ex => `
      <div class="example-card">
        <div style="font-weight: 700; color: var(--text-primary); font-size: 0.95rem;">${escapeHtml(ex.original || '')}</div>
        <div style="color: var(--accent-primary); font-size: 0.85rem; margin: 2px 0;">${escapeHtml(ex.translation || '')}</div>
        <div style="color: var(--text-muted); font-size: 0.78rem;">${escapeHtml(ex.grammar || '')}</div>
      </div>
    `).join('');
  }

  container.innerHTML = `
    <div style="margin-bottom: 1rem;">
      <span class="badge-status ${hasErr ? 'error' : 'success'}" style="margin-bottom: 8px;">
        ${hasErr ? 'Correction Needed' : 'Natural & Accurate'}
      </span>
      <p style="font-size: 0.95rem; color: var(--text-primary); margin: 8px 0;"><strong>Feedback:</strong> ${escapeHtml(data.feedback || '')}</p>
      
      ${data.correctedSentence ? `
        <div style="background: rgba(16, 185, 129, 0.1); border-left: 3px solid var(--success); padding: 10px 14px; border-radius: 4px; margin: 12px 0;">
          <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--success); font-weight: 700;">Native Recommended Formulation</div>
          <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-top: 2px;">${escapeHtml(data.correctedSentence)}</div>
        </div>
      ` : ''}

      ${data.grammarNotes ? `
        <div style="margin: 12px 0; font-size: 0.88rem; color: var(--text-secondary);">
          <strong>Grammar Breakdown:</strong> ${escapeHtml(data.grammarNotes)}
        </div>
      ` : ''}
    </div>

    <h5 style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); margin-bottom: 8px;">Practical Context Examples:</h5>
    <div>${examplesHtml}</div>
  `;
}

// ============================================================
// 6. SUBSCRIPTIONS & CHECKOUT (CLICK & PAYME)
// ============================================================
window.openSubscribeModal = function() {
  startCheckout('pro_monthly', 'Pro Monthly', 120000);
};

window.startCheckout = function(planId, planName, amountUZS) {
  state.checkoutSelectedPlan = planId;
  state.checkoutAmount = amountUZS;

  const modal = document.getElementById('checkoutModal');
  const subTitle = document.getElementById('checkoutPlanSubtitle');
  const amountDisplay = document.getElementById('checkoutAmountDisplay');
  const processBtn = document.getElementById('processPaymentBtn');

  if (subTitle) subTitle.textContent = `Upgrading to ${planName}. Pay securely with Uzbekistan payment services.`;
  if (amountDisplay) amountDisplay.textContent = `${Number(amountUZS).toLocaleString()} UZS`;
  if (processBtn) processBtn.textContent = `Confirm Payment via ${state.checkoutSelectedProvider}`;

  modal.classList.add('open');
};

window.closeCheckoutModal = function() {
  document.getElementById('checkoutModal')?.classList.remove('open');
};

window.setPaymentProvider = function(provider) {
  state.checkoutSelectedProvider = provider;
  const clickBtn = document.getElementById('selectClickBtn');
  const paymeBtn = document.getElementById('selectPaymeBtn');
  const processBtn = document.getElementById('processPaymentBtn');

  if (provider === 'Click') {
    clickBtn?.classList.add('active');
    paymeBtn?.classList.remove('active');
  } else {
    paymeBtn?.classList.add('active');
    clickBtn?.classList.remove('active');
  }

  if (processBtn) {
    processBtn.textContent = `Confirm Payment via ${provider}`;
  }
};

window.executeCheckout = async function() {
  const name = document.getElementById('checkoutName')?.value || 'Student';
  const email = document.getElementById('checkoutEmail')?.value || state.userEmail;
  const card = document.getElementById('checkoutCard')?.value || '8600 4912 3456 7890';
  const processBtn = document.getElementById('processPaymentBtn');

  processBtn.disabled = true;
  processBtn.innerHTML = `Processing with ${state.checkoutSelectedProvider}...`;

  try {
    const res = await fetch('/api/subscriptions/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: state.checkoutSelectedPlan,
        provider: state.checkoutSelectedProvider,
        userEmail: email,
        userName: name,
        cardNumber: card
      })
    });

    const data = await res.json();

    if (!res.ok) {
      if (res.status === 409) {
        alert(data.error || 'You already have an active subscription!');
        closeCheckoutModal();
        return;
      }
      throw new Error(data.error || 'Payment failed');
    }

    // Success! Update local state
    state.isPaid = true;
    state.userEmail = email;
    state.currentPlanId = state.checkoutSelectedPlan;
    localStorage.setItem('studymate_email', email);

    updateUserPlanUI(data.subscription.planName);
    closeCheckoutModal();

    alert(`🎉 Success! ${data.message}\nProvider: ${state.checkoutSelectedProvider}`);

    // Refresh telemetry
    sendHeartbeat();
    if (typeof window.refreshAdminData === 'function') {
      window.refreshAdminData();
    }
  } catch (err) {
    alert('Checkout Notice: ' + err.message);
  } finally {
    processBtn.disabled = false;
    processBtn.textContent = `Confirm Payment via ${state.checkoutSelectedProvider}`;
  }
};

function updateUserPlanUI(planName) {
  const badge = document.getElementById('userPlanBadge');
  if (badge) {
    badge.textContent = planName || 'Pro VIP';
    badge.parentElement.style.background = 'linear-gradient(135deg, #10b981, #059669)';
  }
}

async function checkUserSubscriptionStatus() {
  if (!state.userEmail) return;
  try {
    const res = await fetch(`/api/subscriptions/status/${encodeURIComponent(state.userEmail)}`);
    const data = await res.json();
    if (data.isPaid && data.subscription) {
      state.isPaid = true;
      updateUserPlanUI(data.subscription.planName);
    }
  } catch (e) {
    // Ignore network error on initial check
  }
}

// ============================================================
// 7. SESSION TRACKING & HEARTBEAT
// ============================================================
async function trackSession() {
  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        mode: state.activeMode,
        isPaid: state.isPaid
      })
    });
  } catch (err) {
    console.warn('Analytics tracking:', err.message);
  }
}

async function sendHeartbeat() {
  try {
    await fetch('/api/analytics/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        mode: state.activeMode,
        isPaid: state.isPaid
      })
    });
  } catch (err) {
    // Silent
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
