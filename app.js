// Rebellion Academy — Main Application Logic
// Single-Page App using vanilla JS + localStorage for progress

// ── State ──────────────────────────────────────────────────────────────────
let state = {
  completedLessons: new Set(),
  currentModule: null,
  currentLesson: null,
  currentLab: null,
  currentLabStep: 0,
  labHistory: [],
  termHistory: [],
  termHistoryIndex: -1,
};

// ── Persistence ────────────────────────────────────────────────────────────
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('rebellion-academy') || '{}');
    state.completedLessons = new Set(saved.completedLessons || []);
  } catch(e) {}
}
function saveState() {
  localStorage.setItem('rebellion-academy', JSON.stringify({
    completedLessons: [...state.completedLessons]
  }));
}

// ── XP & Level ─────────────────────────────────────────────────────────────
function calcLevel(xp) {
  return Math.floor(xp / 100) + 1;
}
function calcXP() {
  return state.completedLessons.size * 50;
}
function updateXPDisplay() {
  const xp = calcXP();
  const level = calcLevel(xp);
  const xpInLevel = xp % 100;
  document.getElementById('nav-level').textContent = `Lv.${level}`;
  document.getElementById('nav-xp').textContent = `${xp} XP`;
  document.getElementById('xp-fill').style.width = `${xpInLevel}%`;
  if(document.getElementById('stat-xp')) {
    document.getElementById('stat-xp').textContent = xp;
    document.getElementById('stat-level').textContent = level;
    document.getElementById('stat-lessons').textContent = state.completedLessons.size;
    const started = MODULES.filter(m => getLessonsForModule(m.id).some(l => state.completedLessons.has(l.id))).length;
    document.getElementById('stat-modules').textContent = started;
  }
}

// ── View Router ─────────────────────────────────────────────────────────────
function showView(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  const el = document.getElementById(`view-${view}`);
  if(el) el.classList.remove('hidden');
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.view === view);
  });
  if(view === 'dashboard') renderDashboard();
  if(view === 'modules') renderModules();
  if(view === 'labs') renderLabs();
}

// ── Dashboard ───────────────────────────────────────────────────────────────
function renderDashboard() {
  updateXPDisplay();
  const grid = document.getElementById('dash-modules');
  const recent = MODULES.slice(0, 6);
  grid.innerHTML = recent.map(m => moduleCardHTML(m)).join('');
}

// ── Modules ─────────────────────────────────────────────────────────────────
let currentFilter = 'all';
function filterModules(diff, btn) {
  currentFilter = diff;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderModules();
}
function renderModules() {
  const grid = document.getElementById('modules-list');
  const filtered = currentFilter === 'all' ? MODULES : MODULES.filter(m => m.difficulty === currentFilter);
  grid.innerHTML = filtered.map(m => moduleCardHTML(m)).join('');
}

function moduleCardHTML(m) {
  const lessons = getLessonsForModule(m.id);
  const done = lessons.filter(l => state.completedLessons.has(l.id)).length;
  const pct = lessons.length > 0 ? Math.round(done/lessons.length*100) : 0;
  return `<div class="module-card" onclick="openModule(${m.id})">
    <div class="mod-header">
      <span class="mod-num">MODULE ${String(m.order).padStart(2,'0')}</span>
      <span class="diff-badge diff-${m.difficulty}">${m.difficulty.toUpperCase()}</span>
    </div>
    <div class="mod-title">${m.title}</div>
    <div class="mod-desc">${m.description}</div>
    <div class="mod-meta">
      <span class="mod-category">${m.category}</span>
      <span class="mod-progress">${done}/${lessons.length} lessons</span>
    </div>
    <div class="mod-progress-bar"><div class="mod-progress-fill" style="width:${pct}%"></div></div>
  </div>`;
}

function openModule(id) {
  state.currentModule = MODULES.find(m => m.id === id);
  const lessons = getLessonsForModule(id);
  const m = state.currentModule;
  const el = document.getElementById('module-detail-content');
  el.innerHTML = `
    <div class="mod-detail-header">
      <div class="mod-detail-title">⬡ ${m.title}</div>
      <div class="mod-detail-desc">${m.description}</div>
      <div class="mod-detail-badges">
        <span class="diff-badge diff-${m.difficulty}">${m.difficulty.toUpperCase()}</span>
        <span class="diff-badge" style="background:rgba(0,212,255,0.1);color:#00d4ff">${m.category}</span>
        <span class="diff-badge" style="background:rgba(100,116,139,0.1);color:#64748b">${lessons.length} lessons</span>
      </div>
    </div>
    <div class="lesson-list">
      ${lessons.map((l,i) => {
        const done = state.completedLessons.has(l.id);
        return `<div class="lesson-card" onclick="openLesson(${l.id})">
          <div class="lesson-num ${done?'done':''}">${done?'✓':i+1}</div>
          <div class="lesson-info">
            <div class="lesson-title">${l.title}</div>
            <div class="lesson-meta">⏱ ${l.duration} min${done?' · ✓ Completed':''}</div>
          </div>
          <div class="lesson-arrow">›</div>
        </div>`;
      }).join('')}
    </div>`;
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById('view-module-detail').classList.remove('hidden');
}

// ── Lesson ──────────────────────────────────────────────────────────────────
function openLesson(id) {
  const lesson = LESSONS.find(l => l.id === id);
  state.currentLesson = lesson;
  const module = MODULES.find(m => m.id === lesson.moduleId);
  const moduleLessons = getLessonsForModule(lesson.moduleId).sort((a,b)=>a.order-b.order);
  const idx = moduleLessons.findIndex(l => l.id === id);
  const prev = idx > 0 ? moduleLessons[idx-1] : null;
  const next = idx < moduleLessons.length-1 ? moduleLessons[idx+1] : null;
  const done = state.completedLessons.has(id);

  document.getElementById('lesson-back-btn').onclick = () => openModule(lesson.moduleId);
  document.getElementById('lesson-content').innerHTML = `
    <div class="lesson-header">
      <div class="lesson-header-title">${lesson.title}</div>
      <div class="lesson-meta" style="color:#64748b;margin-top:6px">Module: ${module.title} · ⏱ ${lesson.duration} min · ${done?'<span style="color:#00ff88">✓ Completed</span>':'In Progress'}</div>
    </div>
    <div class="lesson-content-body">${renderMarkdown(lesson.content)}</div>
    ${lesson.commands && lesson.commands.length > 0 ? `
    <div class="commands-section">
      <div class="commands-title">▶ Practice Commands</div>
      ${lesson.commands.map(cmd => `
        <div class="cmd-card ${cmd.dangerous?'dangerous':''}">
          <div class="cmd-header">
            <span class="cmd-line">$ ${escHtml(cmd.command)}</span>
            ${cmd.dangerous?'<span class="cmd-dangerous-badge">⚠ DANGEROUS</span>':''}
            <button class="btn-copy" onclick="copyCmd('${escAttr(cmd.command)}', this)">COPY</button>
          </div>
          <div class="cmd-desc">${escHtml(cmd.description)}</div>
          <div class="cmd-output">${escHtml(cmd.output)}</div>
        </div>`).join('')}
    </div>` : ''}
    <div class="lesson-nav">
      <button class="lesson-nav-btn" ${!prev?'disabled':''} onclick="${prev?'openLesson('+prev.id+')':''}">← Previous</button>
      <button class="mark-done-btn ${done?'done':''}" onclick="markLessonDone(${id})">
        ${done?'✓ Completed':'Mark as Complete'}
      </button>
      <button class="lesson-nav-btn" ${!next?'disabled':''} onclick="${next?'openLesson('+next.id+')':''}">Next →</button>
    </div>`;
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById('view-lesson').classList.remove('hidden');
}

function markLessonDone(id) {
  if(state.completedLessons.has(id)) return;
  state.completedLessons.add(id);
  saveState();
  updateXPDisplay();
  openLesson(id);
}

function copyCmd(cmd, btn) {
  navigator.clipboard.writeText(cmd).then(() => {
    btn.textContent = 'COPIED!';
    btn.style.color = '#00ff88';
    setTimeout(() => { btn.textContent = 'COPY'; btn.style.color = ''; }, 2000);
  }).catch(() => {
    btn.textContent = 'COPY';
  });
}

// ── Markdown Renderer ────────────────────────────────────────────────────────
function renderMarkdown(md) {
  let html = escHtml(md);
  // Code blocks
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
    `<pre><code>${code.trim()}</code></pre>`);
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Tables
  html = html.replace(/^\|(.+)\|$/gm, row => {
    const cells = row.split('|').filter((c,i,a) => i>0 && i<a.length-1);
    const isHeader = /^[\s\-|:]+$/.test(row) ? false : null;
    return `<tr>${cells.map(c => `<td>${c.trim()}</td>`).join('')}</tr>`;
  });
  html = html.replace(/(<tr>.*?<\/tr>\n?)+/gs, match => {
    const rows = match.trim().split('\n');
    const header = rows[0].replace(/td>/g, 'th>');
    const rest = rows.slice(1).filter(r => !/<th>[\s\-|:]+<\/th>/.test(r));
    return `<table>${header}${rest.join('')}</table>`;
  });
  // Blockquotes
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');
  // Lists
  html = html.replace(/^- \*\*(.+?)\*\* — (.+)$/gm, '<li><strong>$1</strong> — $2</li>');
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]+?<\/li>)/g, match => `<ul>${match}</ul>`);
  // Paragraphs (non-html lines)
  html = html.replace(/^([^<\s].+)$/gm, line => {
    if(/<\/?[a-z]/i.test(line)) return line;
    return `<p>${line}</p>`;
  });
  return html;
}

// ── Labs ─────────────────────────────────────────────────────────────────────
function renderLabs() {
  const grid = document.getElementById('labs-list');
  grid.innerHTML = LAB_SCENARIOS.map(lab => `
    <div class="lab-card" onclick="openLab(${lab.id})">
      <div class="lab-card-title">⬢ ${lab.title}</div>
      <div class="lab-card-brief">${lab.briefing}</div>
      <div class="lab-card-footer">
        <span class="lab-steps-count">${lab.steps.length} missions</span>
        <span class="lab-start-btn">START LAB →</span>
      </div>
    </div>`).join('');
}

function openLab(id) {
  const lab = LAB_SCENARIOS.find(l => l.id === id);
  state.currentLab = lab;
  state.currentLabStep = 0;
  state.labHistory = [];
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById('view-lab-terminal').classList.remove('hidden');
  document.getElementById('lab-title').textContent = lab.title;
  document.getElementById('lab-briefing').innerHTML = `<strong>BRIEFING:</strong> ${lab.briefing}`;
  document.getElementById('lab-objective').innerHTML = `<strong>OBJECTIVE:</strong> ${lab.objective}`;
  document.getElementById('lab-term-title').textContent = `root@rebellion:${lab.env.currentDir}`;
  document.getElementById('lab-prompt').textContent = `root@rebellion:${lab.env.currentDir}#`;
  renderMissionSteps();
  const out = document.getElementById('lab-output');
  out.innerHTML = '';
  appendLabLine({ text: lab.env.os, type: 'system' });
  appendLabLine({ text: `Target: ${lab.env.targetIp} | Domain: ${lab.env.targetDomain}`, type: 'info' });
  appendLabLine({ text: '', type: 'blank' });
  appendLabLine({ text: `Mission active: ${lab.steps[0].instruction}`, type: 'warn' });
  appendLabLine({ text: '', type: 'blank' });
  document.getElementById('lab-input').focus();
}

function renderMissionSteps() {
  const lab = state.currentLab;
  const steps = document.getElementById('mission-steps');
  steps.innerHTML = lab.steps.map((step, i) => {
    const done = i < state.currentLabStep;
    const active = i === state.currentLabStep;
    const locked = i > state.currentLabStep;
    return `<div class="step-item ${done?'completed':active?'active':'locked'}">
      <div class="step-num">STEP ${i+1}/${lab.steps.length}</div>
      <div class="step-title">${step.instruction}</div>
      <div class="step-detail">${step.detail}</div>
      <div class="step-hint">${step.hint.replace(/\n/g,'<br>')}</div>
      <div class="step-status ${done?'done':active?'active':''}">
        ${done?'✓ Completed':active?'▶ Current':'◈ Locked'}
      </div>
    </div>`;
  }).join('');
}

function appendLabLine(line) {
  const out = document.getElementById('lab-output');
  const div = document.createElement('div');
  div.className = `out-${line.type}`;
  div.textContent = line.text;
  out.appendChild(div);
  out.scrollTop = out.scrollHeight;
}

// ── Lab Input Handler ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  renderDashboard();
  updateXPDisplay();

  // Lab input
  const labInput = document.getElementById('lab-input');
  labInput.addEventListener('keydown', e => {
    if(e.key === 'Enter') handleLabCommand(labInput.value);
  });

  // Terminal input
  const termInput = document.getElementById('term-input');
  termInput.addEventListener('keydown', e => {
    if(e.key === 'Enter') {
      handleTerminalCommand(termInput.value);
      termInput.value = '';
    } else if(e.key === 'ArrowUp') {
      e.preventDefault();
      if(state.termHistoryIndex < state.termHistory.length - 1) {
        state.termHistoryIndex++;
        termInput.value = state.termHistory[state.termHistory.length - 1 - state.termHistoryIndex];
      }
    } else if(e.key === 'ArrowDown') {
      e.preventDefault();
      if(state.termHistoryIndex > 0) {
        state.termHistoryIndex--;
        termInput.value = state.termHistory[state.termHistory.length - 1 - state.termHistoryIndex];
      } else {
        state.termHistoryIndex = -1;
        termInput.value = '';
      }
    }
  });

  showView('dashboard');
});

function handleLabCommand(input) {
  const labInput = document.getElementById('lab-input');
  labInput.value = '';
  if(!input.trim()) return;
  const lab = state.currentLab;
  if(!lab || state.currentLabStep >= lab.steps.length) return;

  // Echo the command
  appendLabLine({ text: input, type: 'cmd' });

  const step = lab.steps[state.currentLabStep];
  if(step.validate(input)) {
    // Execute step
    const lines = step.execute(input);
    lines.forEach(l => appendLabLine(l));
    appendLabLine({ text: '', type: 'blank' });
    state.currentLabStep++;
    if(state.currentLabStep < lab.steps.length) {
      const nextStep = lab.steps[state.currentLabStep];
      appendLabLine({ text: `[MISSION] Step ${state.currentLabStep+1}: ${nextStep.instruction}`, type: 'warn' });
    } else {
      appendLabLine({ text: '╔══════════════════════════════════════════╗', type: 'success' });
      appendLabLine({ text: '║      MISSION COMPLETE! ALL STEPS DONE.   ║', type: 'success' });
      appendLabLine({ text: '╚══════════════════════════════════════════╝', type: 'success' });
    }
    renderMissionSteps();
  } else {
    // Wrong command — give a nudge
    appendLabLine({ text: `Command not recognized for this step. Hint: ${step.hint.split('\n')[0]}`, type: 'err' });
  }
}

// ── Terminal Playground ────────────────────────────────────────────────────
const TERMINAL_COMMANDS = {
  'help': () => `Available commands (simulated Kali Linux environment):

RECON:       nmap, whois, dig, shodan, subfinder, theHarvester, gobuster
WEB:         curl, wget, sqlmap, nikto, burpsuite, xsstrike
EXPLOITATION: msfconsole, msfvenom, exploitdb, searchsploit
POST-EX:     linpeas, winpeas, hashcat, john, hydra
NETWORKING:  netcat, nc, ss, ip, route, arp
SCRIPTING:   python3, bash, perl, ruby
WIRELESS:    airmon-ng, airodump-ng, aireplay-ng, hashcat
AD:          crackmapexec, bloodhound, impacket-*, evil-winrm
OPSEC:       proxychains, tor, macchanger, exiftool, mat2
C2:          sliver-server, empire, msfconsole
SYSTEM:      ls, cd, pwd, cat, find, grep, ps, id, whoami, uname, clear

Type any command to see simulated output.`,

  'whoami': () => 'root',
  'id': () => 'uid=0(root) gid=0(root) groups=0(root)',
  'uname -a': () => 'Linux kali 6.6.0-kali3-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.6.15-2kali1 (2024-05-17) x86_64 GNU/Linux',
  'pwd': () => '/root',
  'hostname': () => 'kali',
  'ip addr': () => `1: lo: <LOOPBACK,UP,LOWER_UP>\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP>\n    inet 10.10.14.5/23 brd 10.10.15.255 scope global eth0\n3: tun0: <POINTOPOINT,UP,LOWER_UP>\n    inet 10.14.0.5/24 scope global tun0`,
  'ls': () => 'Desktop  Documents  Downloads  Music  Pictures  Public  Templates  Videos\nrecon  exploits  wordlists  tools',
  'ls -la': () => `total 68\ndrwx------ 1 root root 4096 Jun 15 09:00 .\ndrwxr-xr-x 1 root root 4096 Jun 15 09:00 ..\n-rw------- 1 root root  892 Jun 10 12:00 .bash_history\ndrwxr-xr-x 2 root root 4096 Jun 15 09:00 Desktop\ndrwxr-xr-x 2 root root 4096 Jun 15 09:00 recon\ndrwxr-xr-x 2 root root 4096 Jun 15 09:00 exploits\ndrwxr-xr-x 2 root root 4096 Jun 15 09:00 wordlists`,
  'clear': () => null,
  'history': () => `1  nmap -sn 192.168.1.0/24\n2  nmap -sV -sC 192.168.1.5\n3  gobuster dir -u http://192.168.1.5 -w /usr/share/wordlists/dirb/common.txt\n4  sqlmap -u "http://192.168.1.5/item?id=1" --dbs\n5  hashcat -m 0 hashes.txt rockyou.txt`,
  'cat /etc/passwd': () => `root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nbin:x:2:2:bin:/bin:/usr/sbin/nologin\nkali:x:1000:1000:Kali,,,:/home/kali:/bin/bash`,
};

const TERMINAL_PATTERNS = [
  { re: /^nmap\s/, out: () => `Starting Nmap 7.94 ( https://nmap.org )\nSYN Stealth Scan\n\nPORT      STATE SERVICE    VERSION\n22/tcp    open  ssh        OpenSSH 8.4p1\n80/tcp    open  http       nginx 1.18.0\n443/tcp   open  https      nginx 1.18.0\n3306/tcp  open  mysql      MySQL 5.7.34\n6379/tcp  open  redis      (no auth!)\n\nNmap done: 1 IP address (1 host up) scanned in 12.34 seconds` },
  { re: /^whois\s/, out: (i) => `Domain Name: ${i.split(' ')[1].toUpperCase()}\nRegistrar: GoDaddy.com, LLC\nCreation Date: 2015-06-22T12:00:00Z\nExpiry Date: 2026-06-22T12:00:00Z\nName Server: NS1.EXAMPLE.COM\nRegistrant Email: admin@${i.split(' ')[1]}` },
  { re: /^dig\s/, out: (i) => `;; ANSWER SECTION:\n${i.split(' ')[1]}.  300  IN  A     203.0.113.5\n${i.split(' ')[1]}.  300  IN  MX    10 mail.${i.split(' ')[1]}.\n${i.split(' ')[1]}.  300  IN  NS    ns1.${i.split(' ')[1]}.` },
  { re: /^gobuster\s/, out: () => `/index.html            (Status: 200) [Size: 4523]\n/admin                 (Status: 301)\n/login                 (Status: 200) [Size: 1842]\n/config.php.bak        (Status: 200) [Size: 312]  ← INTERESTING!\n/backup                (Status: 403)\n/.git                  (Status: 301)  ← EXPOSED GIT REPO!\n\nFinished: 4614 requests in 32.11 seconds` },
  { re: /^sqlmap\s/, out: () => `[*] sqlmap v1.7.8 starting...\n[INFO] Testing connection to target\n[INFO] GET parameter 'id' is injectable\n\n[+] Injection type: UNION query\n[+] Backend DBMS: MySQL >= 5.0.12\n\navailable databases:\n[*] information_schema\n[*] megacorp_db\n[*] employee_records` },
  { re: /^hashcat\s/, out: () => `hashcat v6.2.6\n\nDictionary cache hit:\n* Filename..: rockyou.txt\n* Passwords.: 14344385\n\n5f4dcc3b5aa765d61d8327deb882cf99:password\n482c811da5d5b4bc6d497ffa98491e38:batman\ne10adc3949ba59abbe56e057f20f883e:123456\n\nRecovered: 3/3 (100.00%)\nTime.Elapsed: 3 secs\nSpeed: 2.8 GH/s (GPU)` },
  { re: /^hydra\s/, out: () => `Hydra v9.5\n[DATA] attacking target...\n[STATUS] 128 tries in 4s\n\n[22][ssh] host: 10.10.10.50   login: admin   password: admin123\n\n[STATUS] attack finished (valid pair found)` },
  { re: /^john\s/, out: () => `Using default input encoding: UTF-8\nLoaded 3 password hashes with salts\n\nroot:toor:0:0:root:/root:/bin/bash\nwww-data:password:33:33::/var/www:/usr/sbin/nologin\n\n2 password hashes cracked, 1 left` },
  { re: /^msfvenom\s/, out: () => `Payload size: 510 bytes\nFinal size of exe file: 7168 bytes\nSaved as: payload.exe` },
  { re: /^msfconsole/, out: () => `       =[ metasploit v6.3.44 ]=\n+ -- --=[ 2363 exploits - 1228 auxiliary ]\n+ -- --=[ 1389 payloads - 46 encoders ]\n\nmsf6 >` },
  { re: /^nikto\s/, out: () => `- Nikto v2.1.6\n+ Server: nginx/1.18.0\n+ /admin/: Directory indexing found\n+ /config.php.bak: Backup file found\n+ OSVDB-3233: /phpinfo.php\n+ 6544 requests: 0 error(s) and 8 item(s) reported` },
  { re: /^nc\s/, out: () => `Connection to 10.10.10.50 22 port [tcp/ssh] succeeded!\nConnection to 10.10.10.50 80 port [tcp/http] succeeded!\nConnection to 10.10.10.50 443 port [tcp/https] succeeded!` },
  { re: /^curl\s/, out: (i) => i.includes('passwd') ? `root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin` : `HTTP/1.1 200 OK\nServer: nginx/1.18.0\nContent-Type: text/html\n\n<!DOCTYPE html><html><head><title>Target Page</title></head><body>...</body></html>` },
  { re: /^python3\s/, out: (i) => i.includes('id') || i.includes('whoami') ? 'uid=0(root) gid=0(root) groups=0(root)' : 'Script executed. Check output above.' },
  { re: /^ssh\s/, out: (i) => `The authenticity of host '${i.split(' ').pop()}' can't be established.\nRSA key fingerprint is SHA256:...\nAre you sure you want to continue connecting? (yes/no) yes\n\nWelcome to Ubuntu 20.04.6 LTS\nLast login: Mon Jun 10 09:00:00 2024\n\nroot@target:~#` },
  { re: /^redis-cli\s/, out: () => `10.10.10.50:6379> PING\n+PONG\n10.10.10.50:6379> KEYS *\n1) "admin_password"\n2) "session:abc123"\n3) "api_token"\n10.10.10.50:6379> GET admin_password\n"Sup3rAdmin!#2023"` },
  { re: /^(ls|dir)\s/, out: () => `config.php  index.html  uploads/  admin/  backup/  .git/\nsecret.txt  database.sql` },
  { re: /^cat\s/, out: (i) => {
    if(i.includes('shadow')) return 'root:$6$salt$hash:18628:0:99999:7:::\nwww-data:$6$salt$hash2:18628:0:99999:7:::';
    if(i.includes('secret') || i.includes('flag')) return 'FLAG{y0u_f0und_th3_s3cr3t_f1l3}\nCongratulations! This was hidden but you found it.';
    return '[File contents would appear here]';
  }},
  { re: /^find\s/, out: () => `/var/www/html/.env\n/opt/app/config.php\n/home/admin/.bash_history\n/tmp/backup.zip\n/etc/cron.d/backup` },
  { re: /^(airmon-ng|airodump-ng|aireplay-ng)/, out: () => `PHY     Interface   Driver      Chipset\nphy0    wlan0       rt2800usb   Ralink Technology\n[+] Monitor mode enabled on wlan0mon\n\nBSSID              PWR  Beacons  CH  ENC ESSID\nAA:BB:CC:DD:EE:FF  -52  120       6  WPA2 TargetNetwork\n[+] WPA handshake: AA:BB:CC:DD:EE:FF captured!` },
  { re: /^bloodhound/, out: () => `[+] Neo4j started at http://localhost:7474\n[+] Connected to graph database\n\nImporting data...\n[+] Users: 387 nodes\n[+] Computers: 43 nodes\n[+] ACLs: 2847 edges\n\nQuery: Shortest path to Domain Admins\n→ j.crawford → WS01 → j.smith → Domain Admins (3 hops)` },
  { re: /^proxychains\s/, out: (i) => `[proxychains] config file found: /etc/proxychains4.conf\n[proxychains] Dynamic chain ...127.0.0.1:9050... OK\n\n${i.replace('proxychains ','').split(' ')[0]} output via Tor exit node 185.220.101.5:\n\n[Simulated output through Tor proxy]` },
  { re: /^(sliver|empire|c2)/, out: () => `[*] Starting C2 server...\n[*] Listener started on 0.0.0.0:443\n[+] Agent connected from 10.10.10.80\n\nC2 > sessions\n  ID   Remote Addr     OS\n  1    10.10.10.80:49215  Windows 10 x64 (MEGACORP-WS01\\j.smith)` },
  { re: /^searchsploit\s/, out: (i) => `----------------------------------------------------------------------\nExploit Title                           | Path\n----------------------------------------------------------------------\n${i.replace('searchsploit ','')} RCE                   | linux/remote/49757.py\n${i.replace('searchsploit ','')} Privilege Escalation  | linux/local/50135.sh\nMS17-010 EternalBlue                     | windows/remote/42315.py\n----------------------------------------------------------------------` },
];

function handleTerminalCommand(input) {
  if(!input.trim()) return;
  const out = document.getElementById('term-output');
  state.termHistory.push(input);
  state.termHistoryIndex = -1;

  // Echo
  const cmdDiv = document.createElement('div');
  cmdDiv.className = 'out-cmd';
  cmdDiv.textContent = input;
  out.appendChild(cmdDiv);

  // Handle clear
  if(input.trim() === 'clear') {
    out.innerHTML = '';
    out.scrollTop = out.scrollHeight;
    return;
  }

  let result = null;
  const trimmed = input.trim();

  // Exact match
  if(TERMINAL_COMMANDS[trimmed]) {
    result = TERMINAL_COMMANDS[trimmed]();
  } else {
    // Pattern match
    for(const p of TERMINAL_PATTERNS) {
      if(p.re.test(trimmed)) {
        result = p.out(trimmed);
        break;
      }
    }
  }

  if(result === null) return; // clear command

  if(result === undefined) {
    result = `bash: ${trimmed.split(' ')[0]}: command not found\n(Tip: type 'help' to see available commands)`;
  }

  result.split('\n').forEach(line => {
    const d = document.createElement('div');
    if(line.startsWith('[+]') || line.includes('CRACKED') || line.includes('success') || line.includes('OPEN') || line.includes('captured')) {
      d.className = 'out-success';
    } else if(line.startsWith('[!]') || line.startsWith('[WARNING]') || line.includes('VULNERABLE') || line.includes('EXPLOIT')) {
      d.className = 'out-warn';
    } else if(line.startsWith('[*]') || line.startsWith('[INFO]')) {
      d.className = 'out-info';
    } else if(line.startsWith('[ERROR]') || line.startsWith('bash:') || line.includes('error')) {
      d.className = 'out-err';
    } else {
      d.className = 'out-out';
    }
    d.textContent = line;
    out.appendChild(d);
  });

  const blank = document.createElement('div');
  blank.className = 'out-blank';
  out.appendChild(blank);
  out.scrollTop = out.scrollHeight;
}

// ── Utilities ──────────────────────────────────────────────────────────────
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escAttr(s) {
  return String(s).replace(/'/g,"\\'").replace(/"/g,'&quot;');
}
