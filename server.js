import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { analyzeCodeWithAI, analyzeLanguageWithAI } from './tutor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Persistent / In-memory data store for analytics, visitors, subscriptions, active sessions
const DB_FILE = path.join(__dirname, 'data_store.json');

let database = {
  stats: {
    totalPageviews: 0,
    totalVisitors: 0,
    activeSessions: 0,
    revenueUZS: 0
  },
  visitors: [], // { ip, userAgent, country, visitedAt, id }
  activeSessions: {}, // { sessionId: { lastSeen, ip, currentMode, isPaid } }
  subscriptions: [
    {
      id: 'sub_demo_101',
      userEmail: 'dilshod.dev@example.uz',
      userName: 'Dilshod T.',
      plan: 'pro_monthly',
      planName: 'Pro Monthly (Frontend + Languages)',
      provider: 'Click',
      amountUZS: 120000,
      purchasedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      status: 'active'
    },
    {
      id: 'sub_demo_102',
      userEmail: 'malika.study@example.uz',
      userName: 'Malika K.',
      plan: 'pro_yearly',
      planName: 'Pro Yearly Master',
      provider: 'Payme',
      amountUZS: 990000,
      purchasedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      status: 'active'
    }
  ],
  plans: [
    {
      id: 'free',
      name: 'Free Starter',
      priceUZS: 0,
      billing: 'Forever free',
      features: [
        'Access to basic Frontend syntax exercises',
        'Daily 5 AI error diagnosis checks',
        'Korean, Russian, English beginner vocabulary',
        'Standard community support'
      ]
    },
    {
      id: 'pro_monthly',
      name: 'Pro Monthly',
      priceUZS: 120000,
      billing: 'per month',
      badge: 'Popular',
      features: [
        'Unlimited AI Error Detection & live fix sandbox',
        'Full Frontend Mastery: HTML5, CSS3, JS ES6+, React',
        'Full Language Tracks: Korean, Russian & English drills',
        'Priority Click & Payme instant checkout',
        'Real-time AI voice & conversation simulator'
      ]
    },
    {
      id: 'pro_yearly',
      name: 'Pro Annual VIP',
      priceUZS: 990000,
      billing: 'per year (Save 30%)',
      badge: 'Best Value',
      features: [
        'Everything in Pro Monthly',
        'Official Course Completion Certificates',
        '1-on-1 AI Mentorship prompt customization',
        'Full offline downloadable study guides',
        'VIP Telegram assistance & community access'
      ]
    }
  ]
};

// Load existing database if available
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    database = { ...database, ...parsed };
    if (!database.subscriptions) database.subscriptions = [];
  } catch (err) {
    console.error('Error loading data_store.json:', err.message);
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2));
  } catch (err) {
    console.error('Error saving data_store.json:', err.message);
  }
}

// Clean stale active sessions every 30 seconds
setInterval(() => {
  const now = Date.now();
  let changed = false;
  for (const [sessionId, data] of Object.entries(database.activeSessions)) {
    if (now - data.lastSeen > 45000) { // stale after 45 seconds
      delete database.activeSessions[sessionId];
      changed = true;
    }
  }
  if (changed) {
    saveDatabase();
  }
}, 15000);

// ==========================================
// 1. ANALYTICS & VISITOR TELEMETRY ROUTES
// ==========================================

// Track visitor / Heartbeat
app.post('/api/analytics/track', (req, res) => {
  const { sessionId, mode, isPaid } = req.body;
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const now = Date.now();

  database.stats.totalPageviews++;

  // Register session
  const sId = sessionId || `sess_${Math.random().toString(36).substring(2, 9)}`;
  const isNew = !database.activeSessions[sId];

  if (isNew) {
    database.stats.totalVisitors++;
    database.visitors.unshift({
      id: `vis_${now}_${Math.random().toString(36).substring(2, 6)}`,
      sessionId: sId,
      ip,
      userAgent: userAgent.substring(0, 120),
      visitedAt: new Date().toISOString()
    });
    // Keep max 200 visitor logs
    if (database.visitors.length > 200) {
      database.visitors = database.visitors.slice(0, 200);
    }
  }

  database.activeSessions[sId] = {
    sessionId: sId,
    lastSeen: now,
    ip,
    mode: mode || 'overview',
    isPaid: !!isPaid
  };

  saveDatabase();

  res.json({
    success: true,
    sessionId: sId,
    activeCount: Object.keys(database.activeSessions).length
  });
});

// Heartbeat ping
app.post('/api/analytics/heartbeat', (req, res) => {
  const { sessionId, mode, isPaid } = req.body;
  if (sessionId && database.activeSessions[sessionId]) {
    database.activeSessions[sessionId].lastSeen = Date.now();
    if (mode) database.activeSessions[sessionId].mode = mode;
    if (isPaid !== undefined) database.activeSessions[sessionId].isPaid = !!isPaid;
  }
  res.json({ success: true, activeCount: Object.keys(database.activeSessions).length });
});

// ==========================================
// 2. AI CODE & LANGUAGE TUTOR ROUTES
// ==========================================

app.post('/api/ai/analyze-code', async (req, res) => {
  try {
    const { code, language, explanationLang } = req.body;
    if (!code || typeof code !== 'string') {
      return res.status(400).json({ error: 'Code content is required.' });
    }

    const result = await analyzeCodeWithAI({
      code,
      language: language || 'javascript',
      explanationLang: explanationLang || 'en'
    });

    res.json(result);
  } catch (error) {
    console.error('Code analysis route error:', error);
    res.status(500).json({ error: 'AI Code Analysis failed: ' + error.message });
  }
});

app.post('/api/ai/language-tutor', async (req, res) => {
  try {
    const { text, targetLang, userLanguage } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Sentence or question text is required.' });
    }

    const result = await analyzeLanguageWithAI({
      text,
      targetLang: targetLang || 'en',
      userLanguage: userLanguage || 'en'
    });

    res.json(result);
  } catch (error) {
    console.error('Language tutor route error:', error);
    res.status(500).json({ error: 'AI Language Tutor failed: ' + error.message });
  }
});

// ==========================================
// 3. SUBSCRIPTIONS & CHECKOUT (CLICK / PAYME)
// ==========================================

// Get available subscription plans
app.get('/api/subscriptions/plans', (req, res) => {
  res.json({
    plans: database.plans,
    supportedGateways: [
      { id: 'click', name: 'Click', logo: 'Click', color: '#0073ff' },
      { id: 'payme', name: 'Payme', logo: 'Payme', color: '#00cccc' }
    ]
  });
});

// Initiate and process Click or Payme checkout
app.post('/api/subscriptions/checkout', (req, res) => {
  const { planId, provider, userEmail, userName, cardNumber } = req.body;

  if (!planId || !provider || !userEmail) {
    return res.status(400).json({ error: 'Missing required checkout information.' });
  }

  const selectedPlan = database.plans.find(p => p.id === planId);
  if (!selectedPlan) {
    return res.status(404).json({ error: 'Subscription plan not found.' });
  }

  // Prevent double conflict: check if user already has an active paid subscription
  const existingActive = database.subscriptions.find(
    s => s.userEmail.toLowerCase() === userEmail.toLowerCase() && s.status === 'active'
  );

  if (existingActive) {
    return res.status(409).json({
      error: 'Conflict: An active subscription already exists for this account.',
      existingSubscription: existingActive
    });
  }

  const providerFormatted = provider.toLowerCase() === 'payme' ? 'Payme' : 'Click';
  const newSub = {
    id: `sub_${provider.toLowerCase()}_${Date.now()}`,
    userEmail: userEmail.trim(),
    userName: (userName || 'Student').trim(),
    plan: selectedPlan.id,
    planName: selectedPlan.name,
    provider: providerFormatted,
    amountUZS: selectedPlan.priceUZS,
    cardMasked: cardNumber ? `**** **** **** ${cardNumber.slice(-4)}` : 'App In-App Checkout',
    purchasedAt: new Date().toISOString(),
    status: 'active'
  };

  database.subscriptions.unshift(newSub);
  database.stats.revenueUZS += selectedPlan.priceUZS;
  saveDatabase();

  res.json({
    success: true,
    message: `Payment successfully processed via ${providerFormatted}! Welcome to ${selectedPlan.name}.`,
    subscription: newSub
  });
});

// Cancel or upgrade subscription
app.post('/api/subscriptions/cancel', (req, res) => {
  const { subId, userEmail } = req.body;
  const sub = database.subscriptions.find(s => s.id === subId || s.userEmail === userEmail);
  if (!sub) {
    return res.status(404).json({ error: 'Subscription not found.' });
  }
  sub.status = 'cancelled';
  sub.cancelledAt = new Date().toISOString();
  saveDatabase();
  res.json({ success: true, message: 'Subscription cancelled successfully.' });
});

// Check user status
app.get('/api/subscriptions/status/:email', (req, res) => {
  const email = req.params.email;
  const sub = database.subscriptions.find(
    s => s.userEmail.toLowerCase() === email.toLowerCase() && s.status === 'active'
  );
  res.json({
    isPaid: !!sub,
    subscription: sub || null
  });
});

// ==========================================
// 4. ADMIN TELEMETRY DASHBOARD (SECURED)
// ==========================================

const ADMIN_SECRET_KEY = process.env.ADMIN_KEY || 'admin2026';

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_SECRET_KEY) {
    return res.json({ success: true, token: 'adm_auth_' + Buffer.from(ADMIN_SECRET_KEY).toString('base64') });
  }
  return res.status(401).json({ error: 'Invalid admin key. Access denied.' });
});

app.get('/api/admin/data', (req, res) => {
  const authHeader = req.headers['authorization'];
  const expectedToken = 'adm_auth_' + Buffer.from(ADMIN_SECRET_KEY).toString('base64');
  
  if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(403).json({ error: 'Unauthorized: Admin privileges required.' });
  }

  const now = Date.now();
  // Filter active sessions within last 45s
  const activeSessionsList = Object.values(database.activeSessions).filter(
    s => now - s.lastSeen < 45000
  );

  // Calculate revenue by gateway
  const clickSales = database.subscriptions.filter(s => s.provider === 'Click' && s.status === 'active');
  const paymeSales = database.subscriptions.filter(s => s.provider === 'Payme' && s.status === 'active');

  const clickRevenue = clickSales.reduce((sum, s) => sum + (s.amountUZS || 0), 0);
  const paymeRevenue = paymeSales.reduce((sum, s) => sum + (s.amountUZS || 0), 0);
  const totalRevenue = clickRevenue + paymeRevenue;

  // Conversion rate
  const totalVisitors = database.stats.totalVisitors || 1;
  const paidCount = database.subscriptions.filter(s => s.status === 'active').length;
  const conversionRate = ((paidCount / totalVisitors) * 100).toFixed(1);

  // Group visitors by hour/day for trend chart
  const recentVisitors = database.visitors.slice(0, 50);

  res.json({
    summary: {
      totalVisitors: database.stats.totalVisitors,
      totalPageviews: database.stats.totalPageviews,
      activeUsersNow: activeSessionsList.length,
      totalSubscriptionsSold: database.subscriptions.length,
      activePaidUsers: paidCount,
      conversionRate: `${conversionRate}%`,
      totalRevenueUZS: totalRevenue,
      revenueByGateway: {
        click: { count: clickSales.length, revenueUZS: clickRevenue },
        payme: { count: paymeSales.length, revenueUZS: paymeRevenue }
      }
    },
    activeSessions: activeSessionsList,
    subscriptions: database.subscriptions,
    recentVisitors
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 AI StudyMate Educational Platform running on http://localhost:${PORT}`);
});
