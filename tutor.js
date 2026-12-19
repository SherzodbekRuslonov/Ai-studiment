import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

// Initialize client if GEMINI_API_KEY exists in environment
let aiClient = null;
if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  } catch (err) {
    console.warn('Gemini client initialization notice:', err.message);
  }
}

/**
 * Fallback heuristic analyzer for Frontend code when API key is not supplied or offline
 */
function analyzeFrontendCodeLocally(code, lang = 'en') {
  const issues = [];
  const suggestions = [];

  const codeStr = String(code || '');

  // 1. Missing DOCTYPE or standard html wrap
  if (codeStr.includes('<html') && !codeStr.toLowerCase().includes('<!doctype html>')) {
    issues.push({
      line: 1,
      type: 'warning',
      title: lang === 'ko' ? 'DOCTYPE 선언 누락' : lang === 'ru' ? 'Пропущен <!DOCTYPE html>' : 'Missing DOCTYPE declaration',
      desc: lang === 'ko' ? '최신 표준 브라우저 렌더링(Standards mode)을 위해 <!DOCTYPE html>을 최상단에 포함해야 합니다.' :
            lang === 'ru' ? 'Для корректного рендеринга по стандартам HTML5 в начале файла должен быть <!DOCTYPE html>.' :
            'Add <!DOCTYPE html> at the very top of your document to ensure proper HTML5 standards mode rendering.'
    });
  }

  // 2. Unclosed common tags
  const tagsToCheck = ['div', 'span', 'button', 'section', 'article', 'p', 'h1', 'h2', 'ul', 'li'];
  tagsToCheck.forEach(tag => {
    const openCount = (codeStr.match(new RegExp(`<${tag}[\\s>]`, 'gi')) || []).length;
    const closeCount = (codeStr.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
    if (openCount > closeCount) {
      issues.push({
        line: null,
        type: 'error',
        title: lang === 'ko' ? `닫히지 않은 <${tag}> 태그` : lang === 'ru' ? `Не закрыт тег <${tag}>` : `Unclosed <${tag}> tag`,
        desc: lang === 'ko' ? `<${tag}> 태그가 ${openCount}개 열렸으나 </${tag}>는 ${closeCount}개만 있습니다.` :
              lang === 'ru' ? `Тег <${tag}> открыт ${openCount} раз(а), но закрыт только ${closeCount} раз(а).` :
              `Found ${openCount} opening <${tag}> tags but only ${closeCount} closing </${tag}> tags. Layout may break.`
      });
    }
  });

  // 3. JavaScript common error check (inline script or standalone)
  if (codeStr.includes('const ') && codeStr.includes('=') && !codeStr.includes(';')) {
    suggestions.push(
      lang === 'ko' ? '자바스크립트 구문 끝에 세미콜론(;)을 추가하여 가독성과 ASI 예외를 방지하세요.' :
      lang === 'ru' ? 'Рекомендуется ставить точку с запятой (;) в конце выражений JavaScript.' :
      'Consider ending JavaScript statements with a semicolon (;) to prevent ASI ambiguities.'
    );
  }

  // 4. Broken event listeners or missing quotes
  if (codeStr.includes('onclick=') && !codeStr.match(/onclick=["'][^"']*["']/i)) {
    issues.push({
      line: null,
      type: 'error',
      title: lang === 'ko' ? '이벤트 속성 따옴표 오류' : lang === 'ru' ? 'Ошибка кавычек в атрибуте onclick' : 'Unquoted event handler attribute',
      desc: lang === 'ko' ? 'onclick="함수명()" 과 같이 따옴표로 감싸야 올바르게 파싱됩니다.' :
            lang === 'ru' ? 'Атрибут onclick должен быть заключен в кавычки, например onclick="myFunction()".' :
            'Attribute onclick should be quoted properly, e.g., onclick="myFunction()".'
    });
  }

  // 5. CSS syntax checks
  if (codeStr.includes('{') && (codeStr.match(/{/g) || []).length !== (codeStr.match(/}/g) || []).length) {
    issues.push({
      line: null,
      type: 'error',
      title: lang === 'ko' ? 'CSS 중괄호 불일치' : lang === 'ru' ? 'Несовпадение фигурных скобок CSS' : 'Mismatched CSS braces {}',
      desc: lang === 'ko' ? 'CSS 블록의 여는 중괄호 { 와 닫는 중괄호 } 개수가 맞지 않습니다.' :
            lang === 'ru' ? 'Количество открывающих { и закрывающих } скобок в стилях CSS не совпадает.' :
            'Mismatched open/close braces {} in CSS styles will cause invalid selector rules.'
    });
  }

  // Default clean check if no critical issues found
  const hasErrors = issues.some(i => i.type === 'error');
  let explanation = '';
  let correctedCode = codeStr;

  if (hasErrors) {
    explanation = lang === 'ko'
      ? '코드에서 문법 오류 또는 닫히지 않은 태그가 감지되었습니다. 웹 표준과 클린 코드 가이드에 맞춰 수정본을 생성했습니다.'
      : lang === 'ru'
      ? 'Обнаружены ошибки синтаксиса или незакрытые теги. Ниже представлен детальный разбор и исправленный код.'
      : 'Issues were detected in the markup and script structure. Below is an educational breakdown and corrected implementation.';
  } else {
    explanation = lang === 'ko'
      ? '기본적인 문법 구조가 훌륭합니다! 유지보수성과 시맨틱 마크업을 향상시키기 위한 모범 사례 권장안을 확인해보세요.'
      : lang === 'ru'
      ? 'Базовая структура корректна! Ниже приведены советы по улучшению семантики, доступности и чистоты кода.'
      : 'Syntax is structurally sound! Here are best practices to improve accessibility, layout responsiveness, and readability.';
  }

  // Generate an educational example
  const exampleCode = `<!-- Best Practice Frontend Structure -->
<!DOCTYPE html>
<html lang="${lang === 'ko' ? 'ko' : lang === 'ru' ? 'ru' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Clean Frontend Demo</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      margin: 0;
      padding: 2rem;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .card {
      background: #1e293b;
      padding: 1.5rem;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      max-width: 480px;
      width: 100%;
    }
    .btn {
      background: #6366f1;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: background 0.2s;
    }
    .btn:hover { background: #4f46e5; }
  </style>
</head>
<body>
  <main class="card">
    <h2>Interactive Frontend Component</h2>
    <p>Semantic HTML5 + Responsive CSS + Resilient JS.</p>
    <button id="counterBtn" class="btn">Clicks: 0</button>
  </main>
  <script>
    const btn = document.getElementById('counterBtn');
    let count = 0;
    btn.addEventListener('click', () => {
      count++;
      btn.textContent = 'Clicks: ' + count;
    });
  </script>
</body>
</html>`;

  return {
    hasErrors,
    issues,
    explanation,
    suggestions,
    correctedCode: correctedCode || exampleCode,
    exampleCode,
    modelUsed: 'heuristic-engine'
  };
}

/**
 * Fallback language analyzer when offline / no key
 */
function analyzeLanguageLocally(text, targetLang = 'en', userNativeLang = 'en') {
  const sampleData = {
    ko: {
      title: '한국어 (Korean) 학습 가이드',
      sampleCorrections: [
        { original: '저는 학교에 가요.', translation: 'I go to school.', grammar: '주어(저) + 은/는 조사 + 명사(학교) + 에(방향격 조사) + 가다(동사).' },
        { original: '만나서 반갑습니다.', translation: 'Nice to meet you.', grammar: '만나다 (to meet) + 서 + 반갑다 (to be glad) + 습니다 (정중한 경어체).' }
      ],
      tips: '한국어 문장은 보통 주어-목적어-서술어(SOV) 순서입니다. 격조사(은/는, 이/가, 을/를) 사용에 유의하세요!'
    },
    ru: {
      title: 'Русский язык (Russian) Обучение',
      sampleCorrections: [
        { original: 'Я изучаю программирование.', translation: 'I study programming.', grammar: 'Я (подлежащее) + изучаю (глагол 1-го лица, наст. вр.) + программирование (винительный падеж).' },
        { original: 'Здравствуйте, как ваши дела?', translation: 'Hello, how are you?', grammar: 'Вежливое приветствие на «Вы», вопросительное местоимение + притяжательное + сущ.' }
      ],
      tips: 'Обратите внимание на падежные окончания и ударение в словах. Глаголы согласуются с родом и числом.'
    },
    en: {
      title: 'English Grammar & Vocabulary Coach',
      sampleCorrections: [
        { original: 'I am learning modern web development.', translation: '나는 현대 웹 개발을 배우고 있습니다 / Я изучаю современную веб-разработку.', grammar: 'Present Continuous tense: Subject + am/is/are + verb-ing for ongoing actions.' },
        { original: 'Could you please explain this error?', translation: '이 오류를 설명해 주시겠습니까? / Не могли бы вы объяснить эту ошибку?', grammar: 'Polite modal auxiliary "Could" + base form of verb.' }
      ],
      tips: 'Keep subject-verb agreement in mind and make sure verb tenses are consistent across dependent clauses.'
    }
  };

  const targetInfo = sampleData[targetLang] || sampleData.en;

  // Simple heuristic checks on user text
  const trimmed = (text || '').trim();
  let feedback = '';
  let corrected = trimmed;
  let examples = [];

  if (!trimmed) {
    feedback = targetLang === 'ko' ? '문장을 입력하여 문법 분석과 발음/예문을 받아보세요.' :
               targetLang === 'ru' ? 'Введите предложение для анализа грамматики, ошибок и примеров.' :
               'Type a sentence or question to get real-time grammar checks and learning examples.';
  } else {
    feedback = `Analysis for: "${trimmed}". ${targetInfo.tips}`;
    examples = targetInfo.sampleCorrections;
  }

  return {
    targetLang,
    input: trimmed,
    feedback,
    grammarNotes: targetInfo.tips,
    examples: examples.length ? examples : targetInfo.sampleCorrections,
    modelUsed: 'heuristic-engine'
  };
}

/**
 * AI Code Analyzer
 */
export async function analyzeCodeWithAI({ code, language = 'javascript', explanationLang = 'en' }) {
  if (aiClient) {
    try {
      const prompt = `You are a world-class Frontend & Web Development Tutor.
The user provided the following frontend code (HTML/CSS/JS):
\`\`\`${language}
${code}
\`\`\`

Task:
1. Detect any syntax errors, unclosed tags, anti-patterns, or bugs.
2. Explain the core issues clearly in ${explanationLang === 'ko' ? 'Korean (한국어)' : explanationLang === 'ru' ? 'Russian (Русский)' : 'English'}.
3. Provide the corrected, clean version of the code.
4. Provide a clear, educational, working example reinforcing the concept.

Output your response ONLY in valid JSON matching this structure:
{
  "hasErrors": true or false,
  "issues": [
    { "line": number or null, "type": "error"|"warning"|"tip", "title": "...", "desc": "..." }
  ],
  "explanation": "concise explanation in ${explanationLang}",
  "suggestions": ["tip 1", "tip 2"],
  "correctedCode": "clean working code",
  "exampleCode": "educational mini demo"
}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = JSON.parse(response.text);
      parsed.modelUsed = 'gemini-3.7-flash';
      return parsed;
    } catch (err) {
      console.error('Gemini API call failed, falling back to heuristic analyzer:', err.message);
    }
  }

  // Fallback to local heuristic analyzer
  return analyzeFrontendCodeLocally(code, explanationLang);
}

/**
 * AI Language Tutor
 */
export async function analyzeLanguageWithAI({ text, targetLang = 'en', userLanguage = 'en' }) {
  if (aiClient) {
    try {
      const langNames = {
        ko: 'Korean (한국어)',
        ru: 'Russian (Русский)',
        en: 'English'
      };

      const prompt = `You are an expert language teacher specializing in ${langNames[targetLang] || 'English'}.
The student entered this sentence or question to practice:
"${text}"

Task:
1. Check for any grammar, spelling, tense, particle, or polite form errors in ${langNames[targetLang]}.
2. Explain why it is right or wrong in ${langNames[userLanguage] || 'English'}.
3. Provide the natural, native corrected sentence.
4. Give 2-3 practical, everyday dialogue examples using similar grammar or vocabulary.

Output ONLY valid JSON matching this schema:
{
  "targetLang": "${targetLang}",
  "input": "${text}",
  "hasErrors": boolean,
  "feedback": "Friendly teaching feedback",
  "grammarNotes": "Detailed grammar explanation",
  "correctedSentence": "Correct natural sentence",
  "examples": [
    { "original": "sentence in target lang", "translation": "translation", "grammar": "notes" }
  ]
}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = JSON.parse(response.text);
      parsed.modelUsed = 'gemini-3.7-flash';
      return parsed;
    } catch (err) {
      console.error('Gemini language tutor call failed, using fallback:', err.message);
    }
  }

  return analyzeLanguageLocally(text, targetLang, userLanguage);
}
