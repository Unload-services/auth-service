"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>unload.services — Auth Service Browser Console</title>
  <link rel="stylesheet" href="/docs/styles.css" />
</head>
<body>
  <header class="topbar">
    <div>
      <h1>unload.services Auth Console</h1>
      <p class="subtitle">Test Customer, Driver, and Admin auth flows directly in your browser</p>
    </div>
    <div class="health-box">
      <button id="btn-health" class="btn btn-secondary" type="button">Check /health</button>
      <span id="health-pill" class="pill pill-muted">Not checked</span>
    </div>
  </header>

  <main class="layout">
    <section class="panel">
      <div class="section-header">
        <h2>1. Active Session</h2>
        <button id="btn-clear-tokens" class="btn btn-ghost" type="button">Clear Tokens</button>
      </div>
      <div class="token-grid">
        <div class="field">
          <label for="active-role">Active Role</label>
          <input id="active-role" type="text" readonly placeholder="None" />
        </div>
        <div class="field">
          <label for="last-driver-id">Last Driver User ID (for Admin approval)</label>
          <input id="last-driver-id" type="text" placeholder="Auto-filled on driver register/login" />
        </div>
      </div>
      <div class="field">
        <label for="access-token">Access Token (Bearer)</label>
        <textarea id="access-token" rows="2" placeholder="Auto-filled after register/login/refresh"></textarea>
      </div>
      <div class="field">
        <label for="refresh-token">Refresh Token</label>
        <textarea id="refresh-token" rows="2" placeholder="Auto-filled after register/login/refresh"></textarea>
      </div>

      <h2 class="mt">2. Quick Endpoint Presets</h2>
      <div class="tabs" role="tablist">
        <button class="tab active" data-group="customer" type="button">Customer</button>
        <button class="tab" data-group="driver" type="button">Driver</button>
        <button class="tab" data-group="admin" type="button">Admin</button>
        <button class="tab" data-group="session" type="button">Session &amp; Password</button>
      </div>
      <div id="preset-list" class="preset-list"></div>
    </section>

    <section class="panel">
      <div class="section-header">
        <h2>3. Request Builder</h2>
        <button id="btn-send" class="btn btn-primary" type="button">Send Request</button>
      </div>
      <div class="request-bar">
        <select id="req-method" aria-label="HTTP Method">
          <option value="GET">GET</option>
          <option value="POST" selected>POST</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
        <input id="req-path" type="text" value="/api/v1/auth/customer/register" />
      </div>
      <label class="checkbox-row">
        <input id="req-use-auth" type="checkbox" />
        <span>Include Authorization: Bearer &lt;Access Token&gt;</span>
      </label>
      <div class="field">
        <label for="req-body">JSON Body (for POST / PATCH)</label>
        <textarea id="req-body" rows="12"></textarea>
      </div>

      <div class="section-header mt">
        <h2>4. Response</h2>
        <span id="res-meta" class="pill pill-muted">Waiting</span>
      </div>
      <pre id="res-output" class="output">Click a preset on the left and press "Send Request".</pre>
    </section>
  </main>

  <script src="/docs/app.js" defer></script>
</body>
</html>
`;
const css = `
:root {
  color-scheme: dark;
  --bg: #0b1020;
  --panel: #131a2e;
  --border: #253052;
  --text: #e6ebf5;
  --muted: #93a1c0;
  --accent: #4f7cff;
  --accent-hover: #3b68eb;
  --ok: #1f9d68;
  --warn: #d97706;
  --err: #dc2626;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.45;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 24px;
  border-bottom: 1px solid var(--border);
  background: #0e1528;
  flex-wrap: wrap;
}
h1 { margin: 0; font-size: 1.25rem; }
h2 { margin: 0 0 10px; font-size: 1rem; color: #cbd5f0; }
.subtitle { margin: 2px 0 0; color: var(--muted); font-size: 0.875rem; }
.health-box { display: flex; align-items: center; gap: 10px; }
.layout {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 18px;
  padding: 20px 24px;
  max-width: 1400px;
  margin: 0 auto;
}
@media (max-width: 960px) {
  .layout { grid-template-columns: 1fr; }
}
.panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.mt { margin-top: 18px; }
.token-grid {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 10px;
}
.field { margin-bottom: 10px; }
.field label {
  display: block;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 4px;
}
input, textarea, select {
  width: 100%;
  background: #0b1020;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.82rem;
}
.request-bar {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 8px;
  margin-bottom: 10px;
}
.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--muted);
  margin-bottom: 10px;
  cursor: pointer;
}
.checkbox-row input { width: auto; }
.tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.tab {
  background: #0b1020;
  color: var(--muted);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 0.82rem;
  cursor: pointer;
}
.tab.active {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
}
.preset-list {
  display: grid;
  gap: 8px;
}
.preset-btn {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: left;
  background: #0b1020;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 9px 12px;
  cursor: pointer;
}
.preset-btn:hover { border-color: var(--accent); }
.preset-btn small { color: var(--muted); font-family: ui-monospace, monospace; }
.btn {
  border: none;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary { background: var(--accent); color: #fff; }
.btn-primary:hover { background: var(--accent-hover); }
.btn-secondary { background: #1e2948; color: var(--text); border: 1px solid var(--border); }
.btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
.pill {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
}
.pill-muted { background: #1e2948; color: var(--muted); }
.pill-ok { background: rgba(31, 157, 104, 0.2); color: #5eead4; }
.pill-err { background: rgba(220, 38, 38, 0.2); color: #fca5a5; }
.output {
  margin: 0;
  background: #070b16;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px;
  min-height: 240px;
  max-height: 440px;
  overflow: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
  white-space: pre-wrap;
  word-break: break-word;
}
`;
const appJs = `
(function () {
  const presets = {
    customer: [
      {
        label: 'Register Customer',
        method: 'POST',
        path: '/api/v1/auth/customer/register',
        auth: false,
        body: {
          email: 'customer1@unload.services',
          phone: '+919876543210',
          password: 'Customer@123',
          fullName: 'Aarav Sharma',
          accountType: 'BUSINESS',
          companyName: 'Sharma Freight Movers',
          defaultPickupAddress: 'Plot 42, Okhla Industrial Area Phase II',
          city: 'New Delhi',
          state: 'Delhi',
          postalCode: '110020',
          country: 'India',
          taxId: '07AABCU9603R1ZM'
        }
      },
      {
        label: 'Customer Login',
        method: 'POST',
        path: '/api/v1/auth/customer/login',
        auth: false,
        body: {
          email: 'customer1@unload.services',
          password: 'Customer@123',
          deviceId: 'browser-console'
        }
      },
      {
        label: 'Get Customer Profile',
        method: 'GET',
        path: '/api/v1/customers/profile',
        auth: true
      },
      {
        label: 'Update Customer Profile',
        method: 'PATCH',
        path: '/api/v1/customers/profile',
        auth: true,
        body: {
          defaultPickupAddress: 'Warehouse 9, Gurgaon Logistics Hub',
          city: 'Gurugram',
          state: 'Haryana'
        }
      }
    ],
    driver: [
      {
        label: 'Register Driver',
        method: 'POST',
        path: '/api/v1/auth/driver/register',
        auth: false,
        body: {
          email: 'driver1@unload.services',
          phone: '+919811223344',
          password: 'Driver@123',
          fullName: 'Vikram Singh',
          licenseNumber: 'DL-0420220098765',
          licenseState: 'Delhi',
          licenseExpiry: '2030-12-31T00:00:00.000Z',
          vehicleType: 'BOX_TRUCK',
          vehiclePlateNumber: 'DL01AB4567',
          vehicleCapacityKg: 3500
        }
      },
      {
        label: 'Driver Login',
        method: 'POST',
        path: '/api/v1/auth/driver/login',
        auth: false,
        body: {
          email: 'driver1@unload.services',
          password: 'Driver@123'
        }
      },
      {
        label: 'Get Driver Profile',
        method: 'GET',
        path: '/api/v1/drivers/profile',
        auth: true
      },
      {
        label: 'Go Online (Requires Admin Approval)',
        method: 'PATCH',
        path: '/api/v1/drivers/availability',
        auth: true,
        body: {
          isAvailable: true
        }
      }
    ],
    admin: [
      {
        label: 'Admin Login',
        method: 'POST',
        path: '/api/v1/auth/admin/login',
        auth: false,
        body: {
          email: '',
          password: ''
        }
      },
      {
        label: 'List Pending Drivers',
        method: 'GET',
        path: '/api/v1/admin/drivers/pending',
        auth: true
      },
      {
        label: 'Approve Last Registered Driver',
        method: 'PATCH',
        path: '/api/v1/admin/drivers/{{driverId}}/verification',
        auth: true,
        body: {
          verificationStatus: 'APPROVED'
        }
      },
      {
        label: 'List All Users',
        method: 'GET',
        path: '/api/v1/admin/users?page=1&limit=20',
        auth: true
      },
      {
        label: 'Create Operations Admin (SUPER_ADMIN)',
        method: 'POST',
        path: '/api/v1/admin/admins',
        auth: true,
        body: {
          email: 'ops.admin@unload.services',
          phone: '+919900112233',
          password: 'OpsAdmin@123',
          fullName: 'Neha Verma',
          department: 'Fleet Operations',
          adminLevel: 'OPERATIONS_ADMIN',
          permissions: ['drivers:verify', 'users:read']
        }
      },
      {
        label: 'View Auth Audit Logs',
        method: 'GET',
        path: '/api/v1/admin/audit-logs?page=1&limit=20',
        auth: true
      }
    ],
    session: [
      {
        label: 'Unified Login',
        method: 'POST',
        path: '/api/v1/auth/login',
        auth: false,
        body: {
          role: 'CUSTOMER',
          identifier: 'customer1@unload.services',
          password: 'Customer@123'
        }
      },
      {
        label: 'Get Current User (/me)',
        method: 'GET',
        path: '/api/v1/auth/me',
        auth: true
      },
      {
        label: 'Refresh Session Tokens',
        method: 'POST',
        path: '/api/v1/auth/refresh',
        auth: false,
        body: {
          refreshToken: '{{refreshToken}}'
        }
      },
      {
        label: 'Forgot Password',
        method: 'POST',
        path: '/api/v1/auth/forgot-password',
        auth: false,
        body: {
          email: 'customer1@unload.services',
          role: 'CUSTOMER'
        }
      },
      {
        label: 'Logout Current Session',
        method: 'POST',
        path: '/api/v1/auth/logout',
        auth: true,
        body: {
          refreshToken: '{{refreshToken}}'
        }
      }
    ]
  };

  const els = {
    activeRole: document.getElementById('active-role'),
    lastDriverId: document.getElementById('last-driver-id'),
    accessToken: document.getElementById('access-token'),
    refreshToken: document.getElementById('refresh-token'),
    presetList: document.getElementById('preset-list'),
    method: document.getElementById('req-method'),
    path: document.getElementById('req-path'),
    useAuth: document.getElementById('req-use-auth'),
    body: document.getElementById('req-body'),
    resMeta: document.getElementById('res-meta'),
    resOutput: document.getElementById('res-output'),
    healthPill: document.getElementById('health-pill'),
    btnHealth: document.getElementById('btn-health'),
    btnSend: document.getElementById('btn-send'),
    btnClear: document.getElementById('btn-clear-tokens')
  };

  function resolvePlaceholders(text) {
    const driverId = els.lastDriverId.value.trim() || '<driverUserId>';
    const refresh = els.refreshToken.value.trim() || '<refreshToken>';
    return text
      .replaceAll('{{driverId}}', driverId)
      .replaceAll('{{refreshToken}}', refresh);
  }

  function renderPresets(group) {
    els.presetList.innerHTML = '';
    (presets[group] || []).forEach(function (preset) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = preset.label;
      const pathSmall = document.createElement('small');
      pathSmall.textContent = preset.method + ' ' + preset.path;
      btn.appendChild(titleSpan);
      btn.appendChild(pathSmall);
      btn.addEventListener('click', function () {
        els.method.value = preset.method;
        els.path.value = resolvePlaceholders(preset.path);
        els.useAuth.checked = Boolean(preset.auth);
        els.body.value = preset.body ? resolvePlaceholders(JSON.stringify(preset.body, null, 2)) : '';
      });
      els.presetList.appendChild(btn);
    });
  }

  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      renderPresets(tab.getAttribute('data-group'));
    });
  });

  els.btnClear.addEventListener('click', function () {
    els.activeRole.value = '';
    els.accessToken.value = '';
    els.refreshToken.value = '';
  });

  els.btnHealth.addEventListener('click', async function () {
    els.healthPill.textContent = 'Checking...';
    els.healthPill.className = 'pill pill-muted';
    try {
      const res = await fetch('/api/v1/health');
      const data = await res.json();
      els.healthPill.textContent = res.ok ? 'Healthy (DB connected)' : 'Unhealthy';
      els.healthPill.className = res.ok ? 'pill pill-ok' : 'pill pill-err';
      els.resMeta.textContent = 'GET /api/v1/health — ' + res.status;
      els.resMeta.className = res.ok ? 'pill pill-ok' : 'pill pill-err';
      els.resOutput.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      els.healthPill.textContent = 'Error';
      els.healthPill.className = 'pill pill-err';
      els.resOutput.textContent = String(err);
    }
  });

  els.btnSend.addEventListener('click', async function () {
    const method = els.method.value;
    const path = resolvePlaceholders(els.path.value.trim());
    const headers = {};
    if (els.useAuth.checked && els.accessToken.value.trim()) {
      headers['Authorization'] = 'Bearer ' + els.accessToken.value.trim();
    }

    const fetchOpts = { method: method, headers: headers };
    if (method !== 'GET' && method !== 'DELETE' && els.body.value.trim()) {
      headers['Content-Type'] = 'application/json';
      fetchOpts.body = resolvePlaceholders(els.body.value);
    }

    const started = performance.now();
    try {
      const res = await fetch(path, fetchOpts);
      const elapsed = Math.round(performance.now() - started);
      const text = await res.text();
      let parsed = text;
      try {
        parsed = JSON.parse(text);
        if (parsed && parsed.data) {
          if (parsed.data.tokens) {
            if (parsed.data.tokens.accessToken) els.accessToken.value = parsed.data.tokens.accessToken;
            if (parsed.data.tokens.refreshToken) els.refreshToken.value = parsed.data.tokens.refreshToken;
          }
          if (parsed.data.user) {
            els.activeRole.value = parsed.data.user.role || '';
            if (parsed.data.user.role === 'DRIVER' && parsed.data.user.id) {
              els.lastDriverId.value = parsed.data.user.id;
            }
          }
        }
        els.resOutput.textContent = JSON.stringify(parsed, null, 2);
      } catch (_e) {
        els.resOutput.textContent = text;
      }

      els.resMeta.textContent = res.status + ' (' + elapsed + ' ms)';
      els.resMeta.className = res.ok ? 'pill pill-ok' : 'pill pill-err';
    } catch (err) {
      els.resMeta.textContent = 'Network Error';
      els.resMeta.className = 'pill pill-err';
      els.resOutput.textContent = String(err);
    }
  });

  renderPresets('customer');
  els.body.value = JSON.stringify(presets.customer[0].body, null, 2);
})();
`;
router.get('/', (_req, res) => {
    res.type('html').send(html);
});
router.get('/styles.css', (_req, res) => {
    res.type('text/css').send(css);
});
router.get('/app.js', (_req, res) => {
    res.type('application/javascript').send(appJs);
});
exports.default = router;
//# sourceMappingURL=docs.routes.js.map