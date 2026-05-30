const express = require('express');
const os = require('os');
const { createClient } = require('webdav');

const app = express();
const PORT = process.env.PORT || 3000;

// Nextcloud WebDAV client
const nextcloud = createClient(
  process.env.NEXTCLOUD_URL || 'https://nextcloud.example.com/remote.php/dav/files/user/',
  {
    username: process.env.NEXTCLOUD_USER || '',
    password: process.env.NEXTCLOUD_PASS || '',
  }
);

// Log deploy event to Nextcloud
async function logDeploy() {
  try {
    const entry = `[${new Date().toISOString()}] Deploy OK — v${process.env.APP_VERSION || '1.0.0'} — ${os.hostname()}\n`;
    const path = '/devops-v2/deploys.log';
    let existing = '';
    try { existing = await nextcloud.getFileContents(path, { format: 'text' }); } catch (_) {}
    await nextcloud.putFileContents(path, existing + entry, { overwrite: true });
  } catch (_) {
    // Nextcloud optional — never crash the app
  }
}

app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────

app.get('/', (req, res) => {
  const uptime = process.uptime();
  const h = Math.floor(uptime / 3600);
  const m = Math.floor((uptime % 3600) / 60);
  const s = Math.floor(uptime % 60);
  const uptimeStr = `${h}h ${m}m ${s}s`;

  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevOps v2 - SO2</title>
  <link href="https://fonts.googleapis.com/css2?family=VT323&family=Share+Tech+Mono&display=swap" rel="stylesheet">
  <style>
    :root {
      --neon-green: #39ff14;
      --neon-pink:  #ff2d78;
      --neon-blue:  #00eaff;
      --neon-yellow:#fff01f;
      --bg:         #0d0d0d;
      --card-bg:    #111111;
      --border:     #222222;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Share Tech Mono', monospace;
      background: var(--bg);
      color: #cccccc;
      min-height: 100vh;
    }

    /* Scanline overlay */
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      background: repeating-linear-gradient(
        0deg,
        transparent,
        transparent 2px,
        rgba(0,0,0,0.08) 2px,
        rgba(0,0,0,0.08) 4px
      );
      pointer-events: none;
      z-index: 999;
    }

    header {
      border-bottom: 1px solid var(--neon-pink);
      padding: 2.5rem 2rem 2rem;
      text-align: center;
      position: relative;
    }

    .logo {
      font-family: 'VT323', monospace;
      font-size: 3.5rem;
      color: var(--neon-green);
      text-shadow: 0 0 10px var(--neon-green), 0 0 30px var(--neon-green);
      letter-spacing: 0.1em;
    }

    .subtitle {
      font-size: 0.75rem;
      color: var(--neon-pink);
      margin-top: 0.4rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
    }

    .status-pill {
      display: inline-block;
      margin-top: 1rem;
      padding: 0.2rem 1rem;
      border: 1px solid var(--neon-green);
      color: var(--neon-green);
      font-size: 0.7rem;
      letter-spacing: 0.15em;
      box-shadow: 0 0 8px var(--neon-green);
    }

    .container {
      max-width: 900px;
      margin: 2.5rem auto;
      padding: 0 1.5rem;
      display: grid;
      gap: 1.5rem;
    }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-left: 3px solid var(--neon-blue);
      padding: 1.5rem;
    }

    .card-title {
      font-size: 0.65rem;
      color: var(--neon-blue);
      letter-spacing: 0.2em;
      text-transform: uppercase;
      margin-bottom: 1.2rem;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid var(--border);
    }

    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.8rem; }

    .stat {
      background: #0a0a0a;
      border: 1px solid var(--border);
      padding: 0.9rem 1rem;
    }

    .stat-label {
      font-size: 0.6rem;
      color: #555;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 0.3rem;
    }

    .stat-value {
      font-size: 0.85rem;
      color: var(--neon-yellow);
      word-break: break-all;
    }

    .tag-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }

    .tag {
      font-size: 0.65rem;
      padding: 0.25rem 0.7rem;
      border: 1px solid var(--neon-pink);
      color: var(--neon-pink);
      letter-spacing: 0.05em;
    }

    .tag.blue  { border-color: var(--neon-blue);  color: var(--neon-blue); }
    .tag.green { border-color: var(--neon-green); color: var(--neon-green); }

    .endpoint-row {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.6rem 0;
      border-bottom: 1px solid #1a1a1a;
      font-size: 0.75rem;
    }
    .endpoint-row:last-child { border-bottom: none; }

    .method {
      font-size: 0.6rem;
      padding: 0.15rem 0.5rem;
      background: #1a1a1a;
      color: var(--neon-green);
      border: 1px solid var(--neon-green);
      min-width: 3.5rem;
      text-align: center;
    }

    .ep-path { color: var(--neon-blue); }
    .ep-desc { color: #666; margin-left: auto; font-size: 0.65rem; }

    footer {
      text-align: center;
      padding: 2rem;
      font-size: 0.6rem;
      color: #333;
      border-top: 1px solid #1a1a1a;
      letter-spacing: 0.1em;
    }

    @media (max-width: 600px) {
      .grid-2, .grid-4 { grid-template-columns: 1fr; }
      .logo { font-size: 2.2rem; }
    }
  </style>
</head>
<body>
  <header>
    <div class="logo">DEVOPS//v2</div>
    <div class="subtitle">Sistemas Operativos II &mdash; Infraestructura Cloud</div>
    <div class="status-pill">ONLINE</div>
  </header>

  <div class="container">

    <div class="card">
      <div class="card-title">Sistema</div>
      <div class="grid-2">
        <div class="stat">
          <div class="stat-label">Timestamp</div>
          <div class="stat-value">${new Date().toISOString()}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Uptime</div>
          <div class="stat-value">${uptimeStr}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Entorno</div>
          <div class="stat-value">${process.env.NODE_ENV || 'production'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Hostname</div>
          <div class="stat-value">${os.hostname()}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Version</div>
          <div class="stat-value">${process.env.APP_VERSION || '1.0.0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Node.js</div>
          <div class="stat-value">${process.version}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Stack</div>
      <div class="tag-list">
        <span class="tag">Node.js</span>
        <span class="tag">Express</span>
        <span class="tag blue">Docker</span>
        <span class="tag blue">Docker Swarm</span>
        <span class="tag blue">Nginx</span>
        <span class="tag green">GitHub Actions</span>
        <span class="tag green">Docker Hub</span>
        <span class="tag green">Render.com</span>
        <span class="tag">Nextcloud</span>
        <span class="tag">PostgreSQL</span>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Endpoints</div>
      <div class="endpoint-row">
        <span class="method">GET</span>
        <span class="ep-path">/</span>
        <span class="ep-desc">Dashboard</span>
      </div>
      <div class="endpoint-row">
        <span class="method">GET</span>
        <span class="ep-path">/health</span>
        <span class="ep-desc">Health check</span>
      </div>
      <div class="endpoint-row">
        <span class="method">GET</span>
        <span class="ep-path">/api/info</span>
        <span class="ep-desc">System info (JSON)</span>
      </div>
      <div class="endpoint-row">
        <span class="method">GET</span>
        <span class="ep-path">/api/metrics</span>
        <span class="ep-desc">Runtime metrics</span>
      </div>
    </div>

  </div>

  <footer>Universidad Mariano Galvez &bull; Sistemas Operativos II &bull; 2025</footer>
</body>
</html>`);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/info', (req, res) => {
  res.json({
    app: 'devops-v2',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'production',
    hostname: os.hostname(),
    node: process.version,
    platform: os.platform(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/metrics', (req, res) => {
  const mem = process.memoryUsage();
  res.json({
    uptime_seconds: Math.floor(process.uptime()),
    memory: {
      rss_mb:       +(mem.rss / 1024 / 1024).toFixed(2),
      heap_used_mb: +(mem.heapUsed / 1024 / 1024).toFixed(2),
      heap_total_mb:+(mem.heapTotal / 1024 / 1024).toFixed(2),
    },
    cpu: os.loadavg(),
    timestamp: new Date().toISOString(),
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  logDeploy();
});
