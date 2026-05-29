// js/log.js  (place this file at ./js/log.js or update <script src="..."> accordingly)

// Simple CSV parser
function parseCSV(text){
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if(lines.length === 0) return [];
  const first = lines[0].split(',').map(s => s.trim().toLowerCase());
  const hasHeader = first.includes('email') && first.includes('password');
  const start = hasHeader ? 1 : 0;
  const users = [];
  for(let i = start; i < lines.length; i++){
    const cells = lines[i].split(',').map(s => s.trim());
    if(cells.length >= 2){
      users.push({ email: cells[0].toLowerCase(), password: cells[1], role: (cells[2] || '').replace(/\.$/,'') });
    }
  }
  return users;
}

// fallback embedded CSV (keeps your demo working if fetch fails)
const embeddedCSV = `
email,password,role
admin@example.com,admin123,admin
user@example.com,user123,user
`;

// Retrieve users: try users.csv then fallback
async function loadUsers(){
  try {
    const res = await fetch('./users.csv', {cache: "no-store"});
    if(!res.ok) throw new Error('no users.csv');
    const text = await res.text();
    const u = parseCSV(text);
    if(u.length) return u;
    // if 0 rows fall through to embedded
  } catch(e){
    // ignore and use embedded
  }
  return parseCSV(embeddedCSV);
}

let users = [];
loadUsers().then(u => {
  users = u;
  console.log('Loaded users:', users);
}).catch(e => {
  users = parseCSV(embeddedCSV);
  console.log('Loaded embedded users fallback:', users);
});

// UI helper
const msg = id => {
  const el = document.getElementById('msg');
  if(el) el.textContent = id || '';
};

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btn');
  if(!btn) return console.warn('Login button #btn not found');
  btn.addEventListener('click', () => {
    msg('');
    const email = (document.getElementById('email').value || '').trim().toLowerCase();
    const password = (document.getElementById('password').value || '');
    if(!email || !password){ msg('Enter email and password'); return; }

    const u = users.find(x => x.email === email && x.password === password);
    if(!u){ msg('Invalid credentials'); return; }

    localStorage.setItem('sjce_users', JSON.stringify({email: u.email, role: u.role, ts: Date.now()}));
    msg('Login success — redirecting...');

    const token = 'jkdvklsjdvlsvdbksjcbdlkjbdckjsvgbhvsdsbvxcbjkxcvjzhc';
    // immediate redirect (no setTimeout necessary)
    location.href = `index.html?token=${token}`;
  });
});
