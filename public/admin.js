// Admin Telemetry & Real-Time Metrics Manager (Secured for Owner Only)

let adminAuthToken = sessionStorage.getItem('studymate_admin_token') || null;

window.openAdminAuthModal = function() {
  if (adminAuthToken) {
    revealAdminPanel();
    refreshAdminData();
    return;
  }
  const modal = document.getElementById('adminAuthModal');
  const errorElem = document.getElementById('adminAuthError');
  const input = document.getElementById('adminSecretInput');
  if (errorElem) errorElem.style.display = 'none';
  if (input) {
    input.value = '';
    input.focus();
  }
  modal?.classList.add('open');
};

window.closeAdminAuthModal = function() {
  document.getElementById('adminAuthModal')?.classList.remove('open');
};

window.submitAdminAuth = async function() {
  const input = document.getElementById('adminSecretInput');
  const errorElem = document.getElementById('adminAuthError');
  const btn = document.getElementById('adminLoginSubmitBtn');
  const password = (input?.value || '').trim();

  if (!password) {
    if (errorElem) {
      errorElem.textContent = 'Please enter your admin secret key.';
      errorElem.style.display = 'block';
    }
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Verifying key...';

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Authentication failed');
    }

    // Save token for current session
    adminAuthToken = data.token;
    sessionStorage.setItem('studymate_admin_token', adminAuthToken);

    closeAdminAuthModal();
    revealAdminPanel();
    refreshAdminData();
  } catch (err) {
    if (errorElem) {
      errorElem.textContent = err.message || 'Invalid key. Access denied.';
      errorElem.style.display = 'block';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Verify & Open Admin Panel';
  }
};

function revealAdminPanel() {
  const adminSection = document.getElementById('adminSection');
  if (adminSection) {
    adminSection.style.display = 'block';
    adminSection.scrollIntoView({ behavior: 'smooth' });
  }
}

window.adminLogout = function() {
  adminAuthToken = null;
  sessionStorage.removeItem('studymate_admin_token');
  const adminSection = document.getElementById('adminSection');
  if (adminSection) {
    adminSection.style.display = 'none';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  alert('Admin portal locked. Secret key is required to reopen.');
};

async function refreshAdminData() {
  if (!adminAuthToken) return;

  try {
    const res = await fetch('/api/admin/data', {
      headers: {
        'Authorization': `Bearer ${adminAuthToken}`
      }
    });

    if (res.status === 401 || res.status === 403) {
      adminAuthToken = null;
      sessionStorage.removeItem('studymate_admin_token');
      document.getElementById('adminSection').style.display = 'none';
      return;
    }

    if (!res.ok) throw new Error('Failed to load admin telemetry');
    const data = await res.json();
    renderAdminKPIs(data.summary);
    renderActiveUsersTable(data.activeSessions);
    renderSubscriptionsTable(data.subscriptions);
  } catch (err) {
    console.error('Admin telemetry fetch failed:', err);
  }
}

function renderAdminKPIs(summary) {
  if (!summary) return;

  const totalVisitorsElem = document.getElementById('kpiTotalVisitors');
  const totalPageviewsElem = document.getElementById('kpiTotalPageviews');
  const activeUsersElem = document.getElementById('kpiActiveUsers');
  const paidSubsElem = document.getElementById('kpiPaidSubs');
  const conversionRateElem = document.getElementById('kpiConversionRate');
  const totalRevenueElem = document.getElementById('kpiTotalRevenue');
  const gatewayBreakdownElem = document.getElementById('kpiGatewayBreakdown');

  if (totalVisitorsElem) totalVisitorsElem.textContent = Number(summary.totalVisitors || 0).toLocaleString();
  if (totalPageviewsElem) totalPageviewsElem.textContent = `${Number(summary.totalPageviews || 0).toLocaleString()} total page interactions`;
  if (activeUsersElem) activeUsersElem.textContent = Number(summary.activeUsersNow || 0).toLocaleString();
  if (paidSubsElem) paidSubsElem.textContent = Number(summary.totalSubscriptionsSold || 0).toLocaleString();
  if (conversionRateElem) conversionRateElem.textContent = `${summary.conversionRate || '0%'} conversion rate`;
  if (totalRevenueElem) totalRevenueElem.textContent = `${Number(summary.totalRevenueUZS || 0).toLocaleString()} UZS`;

  if (gatewayBreakdownElem && summary.revenueByGateway) {
    const clickRev = Number(summary.revenueByGateway.click?.revenueUZS || 0).toLocaleString();
    const paymeRev = Number(summary.revenueByGateway.payme?.revenueUZS || 0).toLocaleString();
    gatewayBreakdownElem.textContent = `Click: ${clickRev} UZS | Payme: ${paymeRev} UZS`;
  }
}

function renderActiveUsersTable(sessions) {
  const tbody = document.getElementById('activeUsersTableBody');
  if (!tbody) return;

  if (!sessions || sessions.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No active learners in the past 45 seconds</td></tr>`;
    return;
  }

  tbody.innerHTML = sessions.map(s => {
    const isPaidBadge = s.isPaid 
      ? `<span class="tag-badge" style="background: rgba(16, 185, 129, 0.2); color: #34d399;">Pro Active</span>`
      : `<span class="tag-badge" style="background: rgba(156, 163, 175, 0.2); color: #9ca3af;">Free Tier</span>`;

    const secondsAgo = Math.max(1, Math.round((Date.now() - s.lastSeen) / 1000));

    return `
      <tr>
        <td><code>${escapeHtml(s.sessionId.substring(0, 12))}</code></td>
        <td><strong style="text-transform: capitalize;">${escapeHtml(s.mode || 'Overview')}</strong></td>
        <td>${isPaidBadge}</td>
        <td>${secondsAgo}s ago</td>
      </tr>
    `;
  }).join('');
}

function renderSubscriptionsTable(subscriptions) {
  const tbody = document.getElementById('subscriptionsTableBody');
  if (!tbody) return;

  if (!subscriptions || subscriptions.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No subscriptions recorded yet</td></tr>`;
    return;
  }

  tbody.innerHTML = subscriptions.map(sub => {
    const isClick = sub.provider === 'Click';
    const gatewayTag = isClick
      ? `<span class="tag-badge click">CLICK</span>`
      : `<span class="tag-badge payme">PAYME</span>`;

    return `
      <tr>
        <td>
          <div style="font-weight: 600; color: var(--text-primary);">${escapeHtml(sub.userName || 'Student')}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(sub.userEmail || '')}</div>
        </td>
        <td>${escapeHtml(sub.planName || sub.plan)}</td>
        <td>${gatewayTag}</td>
        <td><strong style="color: var(--text-primary);">${Number(sub.amountUZS || 0).toLocaleString()} UZS</strong></td>
      </tr>
    `;
  }).join('');
}

// Make available globally and auto-refresh only when authorized
window.refreshAdminData = refreshAdminData;

document.addEventListener('DOMContentLoaded', () => {
  if (adminAuthToken) {
    revealAdminPanel();
    refreshAdminData();
  }
  setInterval(() => {
    if (adminAuthToken) refreshAdminData();
  }, 8000);
});
