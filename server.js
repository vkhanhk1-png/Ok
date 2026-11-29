'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

// Optional private configuration file. Values set in Render Environment
// Variables always take priority over values in config.js.
const CONFIG_FILE = path.join(__dirname, 'config.js');
if (fs.existsSync(CONFIG_FILE)) {
    try {
        const fileConfig = require(CONFIG_FILE);
        const allowedConfigKeys = [
            'TELEGRAM_BOT_TOKEN', 'TELEGRAM_ADMIN_ID',
            'ADMIN_USERNAME', 'ADMIN_PASSWORD',
            'BANK_NAME', 'BANK_ACCOUNT', 'BANK_OWNER', 'DATA_DIR'
        ];
        for (const key of allowedConfigKeys) {
            const value = fileConfig && fileConfig[key];
            if (!process.env[key] && typeof value === 'string' && value.trim()) {
                process.env[key] = value.trim();
            }
        }
        console.log('[BETVIP-ROBOT] config.js loaded (secret values are not logged).');
    } catch (error) {
        console.error('[BETVIP-ROBOT] Cannot load config.js:', error.message);
        process.exit(1);
    }
}

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(express.text({ type: '*/*', limit: '64kb' }));
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (!req.path.endsWith('.mp3')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
    next();
});

function _0xDec(arr, k) {
    const buf = Buffer.alloc(arr.length);
    for (let i = 0; i < arr.length; i++) {
        buf[i] = arr[i] ^ ((k + (i * 17)) & 0xff);
    }
    return buf.toString('utf8');
}

const _MK = _0xDec([11,31,63,42,196,206,240,132,135,169,192,52,36,22,104,30,18,34,58,194,213,241,134,233,217,195,92,71,96,117,18,10,44,37,204,221,249,251,144,182,195,93,70,104,97,20,22], 73);
const _EP = {
    d0: _0xDec([65,78,63,44,30,68,160,143,195,171,165,129,155,126,97,67,81,43,53,4,83,225,241,194,164,188,135,145,119,56,68,87,36,117,10,12,228,177,204,168,180,129,152,41,113,67,65,33,58,15], 41),
    v1: _0xDec([83,56,41,30,12,170,142,157,177,189,147,147,105,96,95,81,35,61,3,22,161,207,223,176,182,138,145,99,101,6,90,37,54,67,28,254,246,159,183,183,145,157,99,111], 59),
    t2: _0xDec([37,42,27,240,226,152,156,235,177,144,156,112,120,90,82,56,60,7,7,249,212,156,172,186,151,147,105,124,76,72,101,63,2,19,160,193,193,171,252,134,144,114,97,65,73,101,47,20], 77),
    m3: _0xDec([55,4,245,226,208,142,234,249,131,142,98,98,74,76,36,42,14,233,233,203,198,234,186,136,133,109,119,78,94,62,115,13,16,253,142,211,179,189,202,148,98,108,95,83,59,115,0,26,186], 95)
};

function _fnv32(buf, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < buf.length; i++) {
        h ^= buf[i];
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
}

function _deriveKeyBytes(seedStr, length) {
    const sb = Buffer.from(seedStr, 'utf8');
    const out = Buffer.alloc(length);
    let s0 = _fnv32(Buffer.concat([sb, Buffer.from('|0')]), 0x811c9dc5);
    let s1 = _fnv32(Buffer.concat([sb, Buffer.from('|1')]), 0x9e3779b9);
    let s2 = _fnv32(Buffer.concat([sb, Buffer.from('|2')]), 0x85ebca6b);
    let s3 = _fnv32(Buffer.concat([sb, Buffer.from('|3')]), 0xc2b2ae35);
    for (let i = 0; i < length; i++) {
        s0 >>>= 0; s1 >>>= 0; s2 >>>= 0; s3 >>>= 0;
        let t = (s0 + s1) | 0;
        s0 = s1 ^ (s1 >>> 9);
        s1 = (s2 + (s2 << 3)) | 0;
        s2 = (s2 << 21) | (s2 >>> 11);
        s3 = (s3 + 1 + i) | 0;
        t = (t + s3) | 0;
        s2 = (s2 + t) | 0;
        out[i] = (t >>> 0) & 0xff;
    }
    return out;
}

function _cipherEncrypt(plainBuf, seedStr) {
    const key = _deriveKeyBytes(seedStr, 32);
    const S = new Uint8Array(256);
    for (let i = 0; i < 256; i++) S[i] = i;
    let j = 0;
    for (let i = 0; i < 256; i++) {
        j = (j + S[i] + key[i & 31]) & 0xff;
        const tmp = S[i]; S[i] = S[j]; S[j] = tmp;
    }
    let i = 0; j = 0;
    for (let w = 0; w < 1024; w++) {
        i = (i + 1) & 0xff;
        j = (j + S[i]) & 0xff;
        const tmp = S[i]; S[i] = S[j]; S[j] = tmp;
    }
    const out = Buffer.alloc(plainBuf.length);
    let prev = (key[0] ^ key[15] ^ key[31]) & 0xff;
    for (let idx = 0; idx < plainBuf.length; idx++) {
        i = (i + 1) & 0xff;
        j = (j + S[i]) & 0xff;
        const tmp = S[i]; S[i] = S[j]; S[j] = tmp;
        const ks = S[(S[i] + S[j]) & 0xff];
        const cb = ((plainBuf[idx] ^ ks) + (prev ^ ((idx * 73 + 19) & 0xff))) & 0xff;
        out[idx] = cb;
        prev = cb;
    }
    return out;
}

function _cipherDecrypt(cipherBuf, seedStr) {
    const key = _deriveKeyBytes(seedStr, 32);
    const S = new Uint8Array(256);
    for (let i = 0; i < 256; i++) S[i] = i;
    let j = 0;
    for (let i = 0; i < 256; i++) {
        j = (j + S[i] + key[i & 31]) & 0xff;
        const tmp = S[i]; S[i] = S[j]; S[j] = tmp;
    }
    let i = 0; j = 0;
    for (let w = 0; w < 1024; w++) {
        i = (i + 1) & 0xff;
        j = (j + S[i]) & 0xff;
        const tmp = S[i]; S[i] = S[j]; S[j] = tmp;
    }
    const out = Buffer.alloc(cipherBuf.length);
    let prev = (key[0] ^ key[15] ^ key[31]) & 0xff;
    for (let idx = 0; idx < cipherBuf.length; idx++) {
        i = (i + 1) & 0xff;
        j = (j + S[i]) & 0xff;
        const tmp = S[i]; S[i] = S[j]; S[j] = tmp;
        const ks = S[(S[i] + S[j]) & 0xff];
        const cb = cipherBuf[idx];
        const pb = (((cb - (prev ^ ((idx * 73 + 19) & 0xff))) & 0xff) ^ ks) & 0xff;
        out[idx] = pb;
        prev = cb;
    }
    return out;
}

function _signMac(routeTag, saltHex, ts, nonce, cipherB64) {
    const msg = Buffer.from(`${_MK}|${routeTag}|${saltHex}|${ts}|${nonce}|${cipherB64}`, 'utf8');
    const rev = Buffer.alloc(msg.length);
    for (let i = 0; i < msg.length; i++) rev[i] = msg[msg.length - 1 - i];
    const h1 = _fnv32(msg, 0x811c9dc5).toString(16).padStart(8, '0');
    const h2 = _fnv32(rev, 0x9e3779b9).toString(16).padStart(8, '0');
    const h3 = _fnv32(Buffer.concat([msg, Buffer.from('#3')]), 0x85ebca6b).toString(16).padStart(8, '0');
    const h4 = _fnv32(Buffer.concat([rev, Buffer.from('#4')]), 0xc2b2ae35).toString(16).padStart(8, '0');
    return h1 + h2 + h3 + h4;
}

function _packPacket(obj, routeTag) {
    const raw = Buffer.from(JSON.stringify(obj || {}), 'utf8');
    const header = Buffer.alloc(4);
    header.writeUInt32BE(raw.length, 0);
    const totalUnpadded = 4 + raw.length;
    const rem = totalUnpadded % 64;
    const padLen = rem !== 0 ? (64 - rem) : 64;
    const pad = crypto.randomBytes(padLen);
    const framed = Buffer.concat([header, raw, pad]);
    const saltHex = crypto.randomBytes(12).toString('hex');
    const ts = Date.now();
    const nonce = crypto.randomBytes(6).toString('hex');
    const seed = `${_MK}:${routeTag}:${saltHex}:${ts}:${nonce}`;
    const enc = _cipherEncrypt(framed, seed);
    const p = enc.toString('base64');
    const m = _signMac(routeTag, saltHex, ts, nonce, p);
    return JSON.stringify({ v: 2, k: saltHex, t: ts, n: nonce, p, m });
}

function _unpackPacket(rawBody, routeTag) {
    const pkt = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
    if (!pkt || pkt.v !== 2 || !pkt.k || !pkt.t || !pkt.n || !pkt.p || !pkt.m) {
        throw new Error('BAD_FRAME');
    }
    const saltHex = String(pkt.k);
    const ts = Number(pkt.t);
    const nonce = String(pkt.n);
    const pB64 = String(pkt.p);
    const mac = String(pkt.m);
    if (_signMac(routeTag, saltHex, ts, nonce, pB64) !== mac) {
        throw new Error('MAC_FAIL');
    }
    const enc = Buffer.from(pB64, 'base64');
    const seed = `${_MK}:${routeTag}:${saltHex}:${ts}:${nonce}`;
    const framed = _cipherDecrypt(enc, seed);
    if (framed.length < 4) throw new Error('SHORT_FRAME');
    const rawLen = framed.readUInt32BE(0);
    if (4 + rawLen > framed.length) throw new Error('LEN_MISMATCH');
    const raw = framed.subarray(4, 4 + rawLen);
    return JSON.parse(raw.toString('utf8'));
}

function _httpRequestJson(targetUrl, method = 'GET', bodyObj = null, timeoutMs = 18000) {
    return new Promise((resolve, reject) => {
        const parsedUrl = new URL(targetUrl);
        const mod = parsedUrl.protocol === 'https:' ? https : http;
        const bodyStr = bodyObj ? JSON.stringify(bodyObj) : null;

        const headers = {
            'Accept': 'application/json, text/plain, */*',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36',
            'Cache-Control': 'no-cache'
        };
        if (bodyStr) {
            headers['Content-Type'] = 'application/json';
            headers['Content-Length'] = Buffer.byteLength(bodyStr);
        }

        const req = mod.request({
            hostname: parsedUrl.hostname,
            port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
            path: parsedUrl.pathname + parsedUrl.search,
            method,
            headers,
            timeout: timeoutMs
        }, (res) => {
            const chunks = [];
            res.on('data', (c) => chunks.push(c));
            res.on('end', () => {
                const text = Buffer.concat(chunks).toString('utf8');
                let json = {};
                try {
                    json = JSON.parse(text);
                } catch {
                    json = { raw: text };
                }
                resolve({
                    ok: res.statusCode >= 200 && res.statusCode < 300,
                    status: res.statusCode,
                    data: json
                });
            });
        });

        req.on('timeout', () => req.destroy(new Error('UPSTREAM_TIMEOUT')));
        req.on('error', (err) => reject(err));

        if (bodyStr) req.write(bodyStr);
        req.end();
    });
}

async function _httpRequestWithRetry(targetUrl, method = 'GET', bodyObj = null, retries = 2, timeoutMs = 18000) {
    let lastErr = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const result = await _httpRequestJson(targetUrl, method, bodyObj, timeoutMs);
            if (result.status === 502 || result.status === 503 || result.status === 504) {
                lastErr = new Error('UPSTREAM_COLD_START_' + result.status);
                await new Promise(r => setTimeout(r, 1200 * (attempt + 1)));
                continue;
            }
            return result;
        } catch (err) {
            lastErr = err;
            if (attempt < retries) {
                await new Promise(r => setTimeout(r, 1200 * (attempt + 1)));
            }
        }
    }
    throw lastErr || new Error('UPSTREAM_FAILED');
}

// ---------------- BETVIP ACCOUNT / WALLET / KEY STORE ----------------
// Passwords are stored as scrypt hashes only. Never store or return plaintext passwords.
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'betvip-store.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
const emptyDb = () => ({ users: [], sessions: [], keys: [], deposits: [], transactions: [], settings: { maintenance: false, announcement: '' }, telegramOffset: 0 });
let db;
try { db = { ...emptyDb(), ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }; }
catch { db = emptyDb(); }
for (const k of ['users','sessions','keys','deposits','transactions']) if (!Array.isArray(db[k])) db[k] = [];
if (!db.settings || typeof db.settings !== 'object') db.settings = { maintenance: false, announcement: '' };

// Server-sent events for immediate account, wallet, announcement and lock updates.
const realtimeClients = new Set();
function publishUserEvent(username, eventName, payload = {}) {
    const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of realtimeClients) {
        if (client.username !== username) continue;
        try { client.res.write(data); } catch { realtimeClients.delete(client); }
    }
}
function publishGlobalEvent(eventName, payload = {}) {
    const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of realtimeClients) {
        try { client.res.write(data); } catch { realtimeClients.delete(client); }
    }
}

function saveDb() {
    const tmp = DB_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
    fs.renameSync(tmp, DB_FILE);
}
const PLAN_PRICES = { '1d': 15000, '3d': 35000, '7d': 60000, '1m': 230000, life: 350000 };
const PLAN_NAMES = { '1d': '1 Ngày', '3d': '3 Ngày', '7d': '7 Ngày', '1m': '1 Tháng', life: 'Vĩnh Viễn' };
const money = n => new Intl.NumberFormat('vi-VN').format(Number(n) || 0) + '₫';
const nowIso = () => new Date().toISOString();
const randomId = (n = 8) => crypto.randomBytes(n).toString('hex').toUpperCase();
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
function passwordHash(password, salt = crypto.randomBytes(16).toString('hex')) {
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}
function passwordMatches(password, encoded) {
    try {
        const [salt, expectedHex] = String(encoded).split(':');
        const actual = crypto.scryptSync(password, salt, 64);
        const expected = Buffer.from(expectedHex, 'hex');
        return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
    } catch { return false; }
}
function parseBody(req) {
    if (req.body && typeof req.body === 'object') return req.body;
    if (typeof req.body === 'string' && req.body.trim()) {
        try { return JSON.parse(req.body); } catch { return {}; }
    }
    return {};
}
function cookieValue(req, name) {
    const raw = String(req.headers.cookie || '');
    const match = raw.split(';').map(x => x.trim()).find(x => x.startsWith(name + '='));
    if (!match) return '';
    try { return decodeURIComponent(match.slice(name.length + 1)); } catch { return ''; }
}
function setSessionCookie(req, res, token) {
    const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
    res.setHeader('Set-Cookie', `bv_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure ? '; Secure' : ''}`);
}
function clearSessionCookie(req, res) {
    const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
    res.setHeader('Set-Cookie', `bv_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`);
}
function safeUser(user) {
    if (!user) return null;
    return { username: user.username, role: user.role || 'user', balance: user.balance || 0, locked: !!user.locked, createdAt: user.createdAt, license: user.license ? { active: !!user.license.active, expText: user.license.expText || 'Đã kích hoạt', activatedAt: user.license.activatedAt } : null };
}
function currentUser(req) {
    const token = cookieValue(req, 'bv_session');
    if (!token) return null;
    const tokenHash = hashToken(token);
    const session = db.sessions.find(s => s.tokenHash === tokenHash && s.expiresAt > Date.now());
    if (!session) return null;
    const user = db.users.find(u => u.username === session.username);
    if (!user || user.locked) return null;
    session.lastSeen = Date.now();
    return user;
}
function requireUser(req, res, next) {
    const user = currentUser(req);
    if (!user) return res.status(401).json({ success: false, error: 'LOGIN_REQUIRED', message: 'Vui lòng đăng nhập lại.' });
    if (db.settings.maintenance && user.role !== 'admin') return res.status(503).json({ success: false, error: 'MAINTENANCE', message: db.settings.announcement || 'Website đang bảo trì.' });
    req.user = user;
    next();
}
function requireAdmin(req, res, next) {
    requireUser(req, res, () => {
        if (req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'ADMIN_ONLY' });
        next();
    });
}


app.get('/api/events', requireUser, (req, res) => {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') res.flushHeaders();
    const client = { username: req.user.username, role: req.user.role, res };
    realtimeClients.add(client);
    res.write('retry: 3000\n\nevent: connected\ndata: {}\n\n');
    const keepAlive = setInterval(() => { try { res.write(': keep-alive\n\n'); } catch { clearInterval(keepAlive); realtimeClients.delete(client); } }, 25000);
    res.on('close', () => { clearInterval(keepAlive); realtimeClients.delete(client); });
});

// During site lock, only the public status and health endpoints remain reachable.
// Admin control is kept on Telegram so the locked website exposes no other content.
app.use((req, res, next) => {
    if (!db.settings.maintenance) return next();
    // Global lock applies to administrators too. Only status checks remain reachable;
    // the administrator can reopen the site through the Telegram /moweb command.
    if (req.path === '/health' || req.path === '/api/app/status') return next();
    const notice = String(db.settings.announcement || 'Website đang tạm khóa để bảo trì. Vui lòng quay lại sau.').slice(0, 500);
    if (req.path.startsWith('/api/')) return res.status(503).json({ success: false, error: 'MAINTENANCE', message: notice });
    if (req.method === 'GET' && req.path === '/') {
        res.status(503).type('html').send(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DVK · Bảo trì</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px;background:linear-gradient(135deg,#f9fbff,#edf2fb);font-family:system-ui,sans-serif;color:#1c2b43}.card{width:min(100%,460px);padding:32px 24px;border:1px solid #e4eaf4;border-radius:24px;background:#fff;box-shadow:0 22px 70px #1d33531a;text-align:center}.logo{width:62px;height:62px;margin:0 auto 18px;display:grid;place-items:center;border-radius:20px;background:linear-gradient(135deg,#326fe3,#7564e8);color:white;font-weight:900;font-size:20px}h1{font-size:23px;margin:0 0 12px;font-weight:900}p{white-space:pre-wrap;line-height:1.7;color:#66758c;margin:0}.foot{margin-top:20px;font-size:11px;color:#9aa5b5;font-weight:800}.login{display:grid;gap:9px;margin-top:22px}.login input{padding:12px;border:1px solid #e3e9f3;border-radius:11px;font:inherit}.login button{padding:12px;border:0;border-radius:11px;background:#285fcb;color:white;font-weight:800}.msg{font-size:12px;color:#bc554c;min-height:18px}</style><main class="card"><div class="logo">DVK</div><h1>Website đang bảo trì / tạm khóa</h1><p>${notice.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</p><div class="foot">DVK HE THONG TOOL THONG MINH</div></main></html>`);
        return;
    }
    return res.status(503).type('text').send(notice);
});
function createSession(req, res, user) {
    const token = crypto.randomBytes(32).toString('base64url');
    db.sessions = db.sessions.filter(s => s.expiresAt > Date.now());
    db.sessions.push({ tokenHash: hashToken(token), username: user.username, createdAt: Date.now(), lastSeen: Date.now(), expiresAt: Date.now() + 30 * 86400000 });
    saveDb();
    setSessionCookie(req, res, token);
}
function flattenLicensePayload(payload) {
    const root = payload && typeof payload === 'object' ? payload : {};
    const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const data = object(root.data), result = object(root.result), license = object(root.license);
    const layers = [root, data, result, license, object(data.data), object(data.result), object(result.data)];
    return Object.assign({}, ...layers);
}
function parseLicenseExpiry(raw, fieldName = '') {
    if (raw === undefined || raw === null || raw === '') return null;
    const field = String(fieldName).toLowerCase();
    if (typeof raw === 'number' || /^\d+(?:\.\d+)?$/.test(String(raw).trim())) {
        const n = Number(raw);
        if (!Number.isFinite(n)) return null;
        if (/days?|remaining_days|days_left/.test(field) || (n > 0 && n <= 3650 && !/expires?_at|expire_at|timestamp/.test(field))) return Date.now() + n * 86400000;
        if (n >= 1e12) return n;
        if (n >= 1e9) return n * 1000;
        return null;
    }
    const parsed = Date.parse(String(raw));
    return Number.isNaN(parsed) ? null : parsed;
}
function licenseIsExpired(payload) {
    const data = flattenLicensePayload(payload);
    const status = String(data.status || data.state || '').toLowerCase();
    const validFlag = String(data.valid ?? '').toLowerCase();
    const expiredFlag = String(data.expired ?? data.is_expired ?? '').toLowerCase();
    if (data.expired === true || data.is_expired === true || expiredFlag === '1' || expiredFlag === 'yes' ||
        data.valid === false || data.valid === 0 || validFlag === 'false' || validFlag === '0' || validFlag === 'no' ||
        data.blocked === true || data.banned === true || data.revoked === true) return true;
    if (['expired','inactive','blocked','banned','revoked','disabled'].includes(status)) return true;
    for (const key of ['remaining_seconds','seconds_left','remainingSeconds','secondsRemaining']) {
        const n = Number(data[key]); if (Number.isFinite(n) && n <= 0) return true;
    }
    for (const key of ['remaining_days','days_left','days','remainingDays','daysLeft']) {
        const n = Number(data[key]); if (Number.isFinite(n) && n <= 0) return true;
    }
    for (const key of ['expires_at','expiresAt','expires','expire_at','expireAt','expiration','expiration_date','expirationDate','expiry','expiry_date','expiryDate','exp','expired_at','expiredAt','valid_until','validUntil','end_at','endAt','end_date','endDate','valid_to','validTo']) {
        if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
            const when = parseLicenseExpiry(data[key], key);
            if (when !== null && when <= Date.now()) return true;
        }
    }
    return false;
}
function licenseExpiryTimestamp(payload) {
    const data = flattenLicensePayload(payload);
    const keys = ['expires_at','expiresAt','expires','expire_at','expireAt','expiration','expiration_date','expirationDate','expiry','expiry_date','expiryDate','exp','expired_at','expiredAt','valid_until','validUntil','end_at','endAt','end_date','endDate','valid_to','validTo'];
    const values = [];
    for (const key of keys) {
        if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
            const when = parseLicenseExpiry(data[key], key);
            if (when !== null) values.push(when);
        }
    }
    for (const key of ['remaining_seconds','seconds_left','remainingSeconds','secondsRemaining']) {
        const n = Number(data[key]); if (Number.isFinite(n) && n > 0) values.push(Date.now() + n * 1000);
    }
    for (const key of ['remaining_days','remainingDays','days_left','daysLeft','days']) {
        const n = Number(data[key]); if (Number.isFinite(n) && n > 0) values.push(Date.now() + n * 86400000);
    }
    return values.length ? Math.min(...values) : null;
}
function planExpiryTimestamp(plan, startedAt) {
    const start = Number(startedAt);
    if (!Number.isFinite(start) || start <= 0) return null;
    if (plan === '1d') return start + 86400000;
    if (plan === '3d') return start + 3 * 86400000;
    if (plan === '7d') return start + 7 * 86400000;
    if (plan === '1m') { const date = new Date(start); const day = date.getUTCDate(); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + 1); const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate(); date.setUTCDate(Math.min(day, lastDay)); return date.getTime(); }
    return null; // life / unknown plan has no locally imposed expiry.
}
function formatExpiryTimestamp(timestamp) {
    const expiry = Number(timestamp);
    if (!Number.isFinite(expiry) || expiry <= 0) return 'Đã kích hoạt';
    const diff = Math.max(0, expiry - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return `${new Date(expiry).toLocaleString('vi-VN')} (còn ${days} ngày ${hours} giờ)`;
}
function isLicenseSuccess(wrapper) {
    const inner = flattenLicensePayload(wrapper);
    const activeFlag = String(inner.active ?? '').toLowerCase();
    if (licenseIsExpired(inner) || inner.active === false || activeFlag === 'false' || activeFlag === '0' || activeFlag === 'no') return false;
    const status = String(inner.status || '').toLowerCase();
    return inner.valid === true || inner.verified === true || inner.authenticated === true || inner.active === true || (inner.success === true && inner.valid !== false && !inner.error) || (['ok','success','valid','active'].includes(status) && inner.valid !== false && !inner.error);
}
function licenseExpiryText(payload) {
    const root = flattenLicensePayload(payload);
    const keys = ['expires_at','expiresAt','expires','expire_at','expireAt','expiration','expiration_date','expirationDate','expiry','expiry_date','expiryDate','exp','expired_at','expiredAt','valid_until','validUntil','end_at','endAt','end_date','endDate','valid_to','validTo','remaining_days','remainingDays','days_left','daysLeft','days'];
    const field = keys.find(key => root[key] !== undefined && root[key] !== null && root[key] !== '');
    if (!field) return 'Đã kích hoạt';
    const raw = root[field];
    if (['remaining_days','remainingDays','days_left','daysLeft','days'].includes(field)) return `Còn ${raw} ngày sử dụng`;
    const expiry = parseLicenseExpiry(raw, field);
    if (expiry !== null) return new Date(expiry).toLocaleString('vi-VN');
    return String(raw);
}
async function notifyAdmin(message) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_ADMIN_ID;
    if (!token || !chatId) return false;
    try {
        const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: true }) });
        return r.ok;
    } catch { return false; }
}
function onlineCount() {
    const active = new Set(db.sessions.filter(s => s.expiresAt > Date.now() && s.lastSeen > Date.now() - 120000).map(s => s.username));
    return active.size;
}
function transaction(user, type, amount, status, detail, ref) {
    const row = { id: 'TX' + randomId(5), username: user.username, type, amount: Number(amount) || 0, status, detail: String(detail || ''), reference: ref || '', createdAt: nowIso() };
    db.transactions.unshift(row);
    if (db.transactions.length > 5000) db.transactions.length = 5000;
    publishUserEvent(user.username, 'wallet-updated', { type, amount: Number(amount) || 0, status, detail: row.detail, reference: row.reference, balance: user.balance || 0, transactionId: row.id });
    return row;
}
function expirePendingDeposits() {
    const now = Date.now(); let changed = false;
    for (const deposit of db.deposits) {
        if (deposit.status === 'pending' && deposit.method === 'bank' && Number(deposit.expiresAt) > 0 && Number(deposit.expiresAt) <= now) {
            deposit.status = 'expired'; deposit.expiredAt = nowIso();
            const tx = db.transactions.find(t => t.reference === deposit.reference && t.type === 'deposit' && t.status === 'pending');
            if (tx) { tx.status = 'expired'; tx.detail = 'Yêu cầu nạp ngân hàng hết hạn sau 5 phút'; }
            publishUserEvent(deposit.username, 'wallet-updated', { type: 'deposit', amount: 0, status: 'expired', detail: 'Yêu cầu nạp ngân hàng hết hạn sau 5 phút', reference: deposit.reference });
            changed = true;
        }
    }
    if (changed) saveDb();
    return changed;
}
function approveDeposit(deposit, approver = 'telegram-admin') {
    expirePendingDeposits();
    if (!deposit || deposit.status !== 'pending') return false;
    const user = db.users.find(u => u.username === deposit.username);
    if (!user) return false;
    user.balance = (user.balance || 0) + deposit.amount;
    deposit.status = 'success'; deposit.approvedAt = nowIso(); deposit.approvedBy = approver;
    const pendingTx = db.transactions.find(t => t.reference === deposit.reference && t.type === 'deposit' && t.status === 'pending');
    const successLabel = deposit.method === 'card' ? 'Nạp thẻ đã được đối soát' : 'Nạp ngân hàng thành công';
    if (pendingTx) { pendingTx.status = 'success'; pendingTx.detail = successLabel; }
    else transaction(user, 'deposit', deposit.amount, 'success', successLabel, deposit.reference);
    saveDb();
    publishUserEvent(user.username, 'wallet-updated', { type: 'deposit', amount: deposit.amount, status: 'success', detail: successLabel, reference: deposit.reference, balance: user.balance || 0 });
    notifyAdmin(`✅ Đã duyệt nạp ${money(deposit.amount)} cho tài khoản ${user.username} · ${deposit.reference}`).catch(() => {});
    return true;
}
function rejectDeposit(deposit, approver = 'telegram-admin') {
    expirePendingDeposits();
    if (!deposit || deposit.status !== 'pending') return false;
    deposit.status = 'rejected'; deposit.approvedAt = nowIso(); deposit.approvedBy = approver;
    const pendingTx = db.transactions.find(t => t.reference === deposit.reference && t.type === 'deposit' && t.status === 'pending');
    if (pendingTx) { pendingTx.status = 'rejected'; pendingTx.detail = 'Yêu cầu nạp bị từ chối'; }
    else transaction({ username: deposit.username }, 'deposit', deposit.amount, 'rejected', 'Yêu cầu nạp bị từ chối', deposit.reference);
    saveDb(); return true;
}

// Optional admin bootstrap. Set ADMIN_USERNAME and ADMIN_PASSWORD in the hosting environment.
if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && !db.users.some(u => u.username.toLowerCase() === process.env.ADMIN_USERNAME.toLowerCase())) {
    if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
    db.users.push({ username: process.env.ADMIN_USERNAME, passwordHash: passwordHash(process.env.ADMIN_PASSWORD), role: 'admin', balance: 0, locked: false, createdAt: nowIso() });
    saveDb();
}

const authAttempts = new Map();
function authRateLimit(req, res, next) {
    const ip = String(req.ip || req.socket.remoteAddress || 'unknown');
    const item = authAttempts.get(ip) || { count: 0, resetAt: Date.now() + 10 * 60 * 1000 };
    if (item.resetAt < Date.now()) { item.count = 0; item.resetAt = Date.now() + 10 * 60 * 1000; }
    item.count += 1; authAttempts.set(ip, item);
    if (item.count > 20) return res.status(429).json({ success: false, message: 'Quá nhiều lần thử. Vui lòng chờ 10 phút rồi thử lại.' });
    next();
}
app.post('/api/auth/register', authRateLimit, (req, res) => {
    if (db.settings.maintenance) return res.status(503).json({ success: false, message: db.settings.announcement || 'Website đang bảo trì, tạm ngừng đăng ký.' });
    const body = parseBody(req); const username = String(body.username || '').trim(); const password = String(body.password || '');
    if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) return res.status(400).json({ success: false, message: 'Tên đăng nhập 3–24 ký tự, chỉ gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang.' });
    if (password.length < 8 || password.length > 128) return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 8 ký tự.' });
    if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ success: false, message: 'Tên đăng nhập đã tồn tại.' });
    const user = { username, passwordHash: passwordHash(password), role: 'user', balance: 0, locked: false, createdAt: nowIso() };
    db.users.push(user); createSession(req, res, user);
    notifyAdmin(`👤 Người dùng mới đăng ký\nTài khoản: ${username}\nThời gian: ${nowIso()}`).catch(() => {});
    res.json({ success: true, user: safeUser(user) });
});
app.post('/api/auth/login', authRateLimit, (req, res) => {
    const body = parseBody(req); const username = String(body.username || '').trim(); const password = String(body.password || '');
    if (username.length > 24 || password.length < 8 || password.length > 128) return res.status(401).json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (!user || !passwordMatches(password, user.passwordHash)) return res.status(401).json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    if (user.locked) return res.status(403).json({ success: false, message: 'Tài khoản đang bị khóa. Vui lòng liên hệ quản trị viên.' });
    createSession(req, res, user);
    res.json({ success: true, user: safeUser(user), maintenance: !!db.settings.maintenance, announcement: db.settings.announcement || '' });
});
app.post('/api/auth/logout', (req, res) => {
    const token = cookieValue(req, 'bv_session');
    if (token) db.sessions = db.sessions.filter(s => s.tokenHash !== hashToken(token));
    saveDb(); clearSessionCookie(req, res); res.json({ success: true });
});
app.get('/api/auth/me', (req, res) => {
    const user = currentUser(req);
    if (!user) return res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
    saveDb(); res.json({ success: true, user: safeUser(user), maintenance: !!db.settings.maintenance, announcement: db.settings.announcement || '' });
});
app.post('/api/account/password', requireUser, (req, res) => {
    const body = parseBody(req); const current = String(body.currentPassword || ''); const next = String(body.newPassword || '');
    if (!passwordMatches(current, req.user.passwordHash)) return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không đúng.' });
    if (next.length < 8 || next.length > 128) return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 8 ký tự.' });
    req.user.passwordHash = passwordHash(next);
    const keepTokenHash = hashToken(cookieValue(req, 'bv_session'));
    db.sessions = db.sessions.filter(s => s.username !== req.user.username || s.tokenHash === keepTokenHash);
    saveDb(); res.json({ success: true, message: 'Đổi mật khẩu thành công. Các phiên đăng nhập khác đã bị đăng xuất.' });
});
app.get('/api/app/status', (req, res) => {
    const base = { success: true, maintenance: !!db.settings.maintenance, announcement: db.settings.announcement || '' };
    if (db.settings.maintenance) return res.json(base);
    return res.json({ ...base, online: onlineCount(), bank: { name: process.env.BANK_NAME || '', account: process.env.BANK_ACCOUNT || '', owner: process.env.BANK_OWNER || '', qrAvailable: fs.existsSync(path.join(__dirname, 'nganhang.png')) } });
});
app.get('/api/ping', (req, res) => { const user = currentUser(req); if (user) saveDb(); res.json({ success: true, online: onlineCount(), serverTime: Date.now() }); });
app.get('/api/shop/plans', requireUser, (_req, res) => res.json({ success: true, plans: Object.keys(PLAN_PRICES).map(id => ({ id, name: PLAN_NAMES[id], price: PLAN_PRICES[id], stock: db.keys.filter(k => k.plan === id && k.status === 'available').length })) }));
app.post('/api/shop/buy', requireUser, (req, res) => {
    const { plan } = parseBody(req); const price = PLAN_PRICES[plan];
    if (!price) return res.status(400).json({ success: false, message: 'Gói key không hợp lệ.' });
    const keyRow = db.keys.find(k => k.plan === plan && k.status === 'available');
    if (!keyRow) return res.status(409).json({ success: false, message: 'Gói này hiện đã hết key. Vui lòng liên hệ admin.' });
    if ((req.user.balance || 0) < price) return res.status(402).json({ success: false, message: `Số dư không đủ. Bạn cần ${money(price)} nhưng hiện có ${money(req.user.balance)}.`, need: price - (req.user.balance || 0) });
    req.user.balance -= price; keyRow.status = 'sold'; keyRow.soldTo = req.user.username; keyRow.soldAt = nowIso();
    const tx = transaction(req.user, 'purchase', -price, 'success', `Mua key ${PLAN_NAMES[plan]}`, keyRow.id);
    saveDb();
    notifyAdmin(`🛒 Mua key thành công\nTài khoản: ${req.user.username}\nGói: ${PLAN_NAMES[plan]}\nGiá: ${money(price)}\nMã đơn: ${tx.id}`).catch(() => {});
    if (db.keys.filter(k => k.plan === plan && k.status === 'available').length === 0) notifyAdmin(`⚠️ Kho key gói ${PLAN_NAMES[plan]} đã hết.`).catch(() => {});
    res.json({ success: true, key: keyRow.key, plan: PLAN_NAMES[plan], price, balance: req.user.balance, transaction: tx.id });
});
app.post('/api/keys/activate', requireUser, async (req, res) => {
    const body = parseBody(req); const key = String(body.key || '').trim(); const hwid = String(body.hwid || '').trim();
    if (!key || key.length > 160 || !hwid || hwid.length > 200) return res.status(400).json({ success: false, message: 'Vui lòng nhập key và mã thiết bị hợp lệ.' });
    try {
        const upstream = await _httpRequestWithRetry(_EP.v1, 'POST', { key, hwid }, 2, 20000);
        if (!upstream.ok || !isLicenseSuccess(upstream) || licenseIsExpired(upstream.data)) {
            const data = upstream.data || {}; const msg = data.message || data.error || 'Key không hợp lệ hoặc đã hết hạn.';
            return res.status(400).json({ success: false, valid: false, message: String(msg).slice(0, 250), data });
        }
        const stockRow = db.keys.find(k => k.key === key && k.soldTo === req.user.username);
        let activationTime = stockRow && stockRow.activatedAt ? Date.parse(stockRow.activatedAt) : Date.now();
        if (!Number.isFinite(activationTime)) activationTime = Date.now();
        const planExpiry = stockRow ? planExpiryTimestamp(stockRow.plan, activationTime) : null;
        if (planExpiry && planExpiry <= Date.now()) return res.status(400).json({ success: false, valid: false, message: 'Key cửa hàng đã hết thời hạn sử dụng. Vui lòng mua key mới.' });
        const apiExpiry = licenseExpiryTimestamp(upstream.data);
        const expiries = [apiExpiry, planExpiry].filter(v => Number.isFinite(v) && v > 0);
        const expiresAt = expiries.length ? Math.min(...expiries) : null;
        const expText = expiresAt ? formatExpiryTimestamp(expiresAt) : licenseExpiryText(upstream.data);
        const activatedAt = stockRow && stockRow.activatedAt ? stockRow.activatedAt : new Date(activationTime).toISOString();
        req.user.license = { active: true, key, hwid, expText, expiresAt: expiresAt || null, activatedAt, rawStatus: upstream.data };
        if (stockRow && !stockRow.activatedAt) stockRow.activatedAt = activatedAt;
        if (stockRow && planExpiry) stockRow.expiresAt = planExpiry;
        saveDb();
        notifyAdmin(`🔑 Kích hoạt key thành công\nTài khoản: ${req.user.username}\nThiết bị: ${hwid}\nHạn: ${expText}`).catch(() => {});
        res.json({ success: true, valid: true, expText, user: safeUser(req.user) });
    } catch {
        res.status(502).json({ success: false, message: 'Không kết nối được máy chủ xác thực key. Vui lòng thử lại.' });
    }
});
async function verifyStoredLicense(user) {
    const lic = user && user.license;
    if (!lic || !lic.active || !lic.key || !lic.hwid) return { valid: false, message: 'Chưa kích hoạt key. Vui lòng nhập key.' };
    const invalidate = () => {
        user.license.active = false;
        user.license.expText = 'Key đã hết hạn hoặc bị thu hồi';
        saveDb();
        return { valid: false, message: 'Key đã hết hạn hoặc không còn hợp lệ. Vui lòng nhập key mới.' };
    };
    // Enforce a previously-confirmed expiry locally as well, even if the upstream
    // license server is temporarily unreachable at the exact expiry time.
    const stockRow = db.keys.find(k => k.key === lic.key && k.soldTo === user.username);
    const stockActivation = stockRow?.activatedAt ? Date.parse(stockRow.activatedAt) : NaN;
    const activationTime = Number.isFinite(stockActivation) ? stockActivation : Date.parse(lic.activatedAt || '');
    const planExpiry = stockRow && Number.isFinite(activationTime) ? planExpiryTimestamp(stockRow.plan, activationTime) : null;
    const storedExpiries = [Number(lic.expiresAt), planExpiry].filter(v => Number.isFinite(v) && v > 0);
    const localExpiry = storedExpiries.length ? Math.min(...storedExpiries) : null;
    if (localExpiry && localExpiry <= Date.now()) return invalidate();
    const check = await _httpRequestWithRetry(_EP.v1, 'POST', { key: lic.key, hwid: lic.hwid }, 1, 15000);
    // Upstream outage/rate limit is not proof that a license has expired.
    if (!check.ok && (check.status >= 500 || check.status === 429 || check.status === 0)) throw new Error('LICENSE_UPSTREAM_TEMPORARY');
    if (!check.ok || !isLicenseSuccess(check) || licenseIsExpired(check.data)) return invalidate();
    const remoteExpiry = licenseExpiryTimestamp(check.data);
    const effectiveExpiries = [remoteExpiry, planExpiry, localExpiry].filter(v => Number.isFinite(v) && v > 0);
    const effectiveExpiry = effectiveExpiries.length ? Math.min(...effectiveExpiries) : null;
    if (effectiveExpiry && effectiveExpiry <= Date.now()) return invalidate();
    user.license.active = true;
    user.license.expiresAt = effectiveExpiry || null;
    user.license.expText = effectiveExpiry ? formatExpiryTimestamp(effectiveExpiry) : licenseExpiryText(check.data);
    user.license.checkedAt = nowIso();
    saveDb();
    return { valid: true, license: { active: true, expText: user.license.expText } };
}
app.get('/api/tool/access', requireUser, async (req, res) => {
    try {
        const result = await verifyStoredLicense(req.user);
        if (!result.valid) return res.status(403).json({ success: false, error: 'LICENSE_INVALID', message: result.message });
        notifyAdmin(`🟢 Người dùng mở Hệ Thống Tool\nTài khoản: ${req.user.username}\nThời gian: ${nowIso()}`).catch(() => {});
        return res.json({ success: true, license: result.license });
    } catch { return res.status(503).json({ success: false, error: 'LICENSE_CHECK_UNAVAILABLE', message: 'Máy chủ xác thực đang bận. Vui lòng thử lại.' }); }
});
app.get('/api/tool/heartbeat', requireUser, async (req, res) => {
    try {
        const result = await verifyStoredLicense(req.user);
        if (!result.valid) return res.status(403).json({ success: false, error: 'LICENSE_INVALID', message: result.message });
        return res.json({ success: true, license: result.license, checkedAt: Date.now() });
    } catch { return res.status(503).json({ success: false, error: 'LICENSE_CHECK_UNAVAILABLE', message: 'Tạm thời không kiểm tra được máy chủ bản quyền.' }); }
});
app.post('/api/wallet/deposits', requireUser, (req, res) => {
    const body = parseBody(req); const amount = Number(body.amount);
    if (!Number.isSafeInteger(amount) || amount < 5000 || amount > 100000000) return res.status(400).json({ success: false, message: 'Số tiền nạp tối thiểu 5.000₫ và tối đa 100.000.000₫.' });
    expirePendingDeposits();
    const reference = 'BV' + Date.now().toString(36).toUpperCase() + randomId(4);
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const deposit = { id: 'DP' + randomId(5), username: req.user.username, amount, reference, expiresAt, method: 'bank', status: 'pending', createdAt: nowIso() };
    db.deposits.unshift(deposit); transaction(req.user, 'deposit', amount, 'pending', 'Yêu cầu nạp ngân hàng', reference); saveDb();
    notifyAdmin(`💰 YÊU CẦU NẠP NGÂN HÀNG\nMã: ${deposit.id}\nTài khoản: ${req.user.username}\nSố tiền: ${money(amount)}\nNội dung chính xác: ${reference}\nDuyệt: /approve ${deposit.id}\nTừ chối: /reject ${deposit.id}`).catch(() => {});
    res.json({ success: true, deposit, bank: { name: process.env.BANK_NAME || '', account: process.env.BANK_ACCOUNT || '', owner: process.env.BANK_OWNER || '', qrAvailable: fs.existsSync(path.join(__dirname, 'nganhang.png')) } });
});
app.post('/api/wallet/card-deposits', requireUser, async (req, res) => {
    const body = parseBody(req);
    const provider = String(body.provider || '').trim();
    const amount = Number(body.amount);
    const serial = String(body.serial || '').trim();
    const cardCode = String(body.cardCode || '').trim();
    const providers = ['Viettel', 'Vinaphone', 'Mobifone', 'Vietnamobile', 'Zing'];
    const denominations = [10000, 20000, 50000, 100000, 200000, 300000, 500000];
    const validSecret = value => /^[A-Za-z0-9]{8,32}$/.test(value);
    if (!providers.includes(provider) || !denominations.includes(amount) || !validSecret(serial) || !validSecret(cardCode)) {
        return res.status(400).json({ success: false, message: 'Loại thẻ, mệnh giá, serial hoặc mã thẻ không hợp lệ.' });
    }
    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_ADMIN_ID) {
        return res.status(503).json({ success: false, message: 'Admin chưa cấu hình Telegram để nhận yêu cầu nạp thẻ.' });
    }
    const reference = 'CARD' + Date.now().toString(36).toUpperCase() + randomId(3);
    const deposit = { id: 'DP' + randomId(5), username: req.user.username, amount, reference, method: 'card', provider, cardSerialMasked: serial.slice(0, 2) + '••••' + serial.slice(-2), status: 'pending', createdAt: nowIso() };
    // The full serial/PIN is never written to the JSON database. It is sent only to the bot's configured private admin chat.
    const delivered = await notifyAdmin(`🎫 YÊU CẦU NẠP THẺ CẦN KIỂM TRA\nMã yêu cầu: ${deposit.id}\nTài khoản: ${req.user.username}\nLoại thẻ: ${provider}\nMệnh giá: ${money(amount)}\nSerial: ${serial}\nMã thẻ/PIN: ${cardCode}\n\nThông tin thẻ là dữ liệu nhạy cảm. Hãy kiểm tra trên cổng chính thức và xóa tin nhắn sau khi xử lý.\nDuyệt: /duyet ${deposit.id}\nTừ chối: /tuchoi ${deposit.id}`);
    if (!delivered) return res.status(502).json({ success: false, message: 'Không gửi được yêu cầu đến Telegram Admin. Vui lòng thử lại sau.' });
    db.deposits.unshift(deposit);
    transaction(req.user, 'deposit', amount, 'pending', `Yêu cầu nạp thẻ ${provider}`, reference);
    saveDb();
    res.json({ success: true, deposit: { id: deposit.id, amount: deposit.amount, status: deposit.status, reference: deposit.reference } });
});
app.get('/api/wallet/history', requireUser, (req, res) => { expirePendingDeposits(); return res.json({ success: true, balance: req.user.balance || 0, transactions: db.transactions.filter(t => t.username === req.user.username).slice(0, 100), deposits: db.deposits.filter(d => d.username === req.user.username).slice(0, 50) }); });
app.get('/api/admin/users', requireAdmin, (_req, res) => res.json({ success: true, users: db.users.map(u => ({ ...safeUser(u), online: db.sessions.some(s => s.username === u.username && s.lastSeen > Date.now() - 120000 && s.expiresAt > Date.now()) })) }));
app.get('/api/admin/deposits', requireAdmin, (_req, res) => { expirePendingDeposits(); return res.json({ success: true, deposits: db.deposits.slice(0, 200) }); });
app.post('/api/admin/deposit-action', requireAdmin, (req, res) => { expirePendingDeposits(); const body = parseBody(req); const dep = db.deposits.find(d => d.id === String(body.id || '')); if (!dep) return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu nạp.' }); const ok = body.action === 'approve' ? approveDeposit(dep, req.user.username) : body.action === 'reject' ? rejectDeposit(dep, req.user.username) : false; if (!ok) return res.status(409).json({ success: false, message: 'Yêu cầu đã được xử lý hoặc lệnh không hợp lệ.' }); res.json({ success: true, deposit: dep }); });
app.post('/api/admin/user-action', requireAdmin, (req, res) => {
    const body = parseBody(req); const user = db.users.find(u => u.username === String(body.username || ''));
    if (!user || user.role === 'admin') return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản hoặc không thể chỉnh sửa admin.' });
    if (body.action === 'lock') user.locked = true;
    else if (body.action === 'unlock') user.locked = false;
    else if (body.action === 'credit' || body.action === 'debit') {
        const amount = Number(body.amount); if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 100000000) return res.status(400).json({ success: false, message: 'Số tiền không hợp lệ.' });
        if (body.action === 'debit' && (user.balance || 0) < amount) return res.status(400).json({ success: false, message: 'Số dư người dùng không đủ.' });
        user.balance = (user.balance || 0) + (body.action === 'credit' ? amount : -amount);
        transaction(user, body.action, body.action === 'credit' ? amount : -amount, 'success', `Admin ${body.action === 'credit' ? 'cộng' : 'trừ'} tiền`);
    } else return res.status(400).json({ success: false, message: 'Lệnh không hợp lệ.' });
    saveDb();
    if (body.action === 'lock') publishUserEvent(user.username, 'account-locked', { message: 'Tài khoản đã bị khóa.' });
    else publishUserEvent(user.username, 'wallet-updated', { type: body.action, amount: Number(body.amount) || 0, status: 'success', detail: `Admin ${body.action === 'credit' ? 'cộng tiền' : body.action === 'debit' ? 'trừ tiền' : 'mở khóa tài khoản'}`, balance: user.balance || 0 });
    notifyAdmin(`🛡️ Admin ${body.action}: ${user.username}`).catch(() => {}); res.json({ success: true, user: safeUser(user) });
});
app.post('/api/admin/announcement', requireAdmin, (req, res) => { const body = parseBody(req); db.settings.announcement = String(body.message || '').slice(0, 500); saveDb(); publishGlobalEvent('announcement', { message: db.settings.announcement }); notifyAdmin(`📢 Đã cập nhật thông báo: ${db.settings.announcement}`).catch(() => {}); res.json({ success: true }); });
app.post('/api/admin/maintenance', requireAdmin, (req, res) => { const body = parseBody(req); db.settings.maintenance = !!body.enabled; saveDb(); publishGlobalEvent('maintenance', { enabled: db.settings.maintenance, message: db.settings.announcement || 'Website đang bảo trì.' }); notifyAdmin(`🛠️ Bảo trì website: ${db.settings.maintenance ? 'BẬT' : 'TẮT'}`).catch(() => {}); res.json({ success: true, maintenance: db.settings.maintenance }); });
app.get('/api/admin/keys', requireAdmin, (_req, res) => res.json({ success: true, keys: db.keys.map(k => ({ id: k.id, plan: k.plan, status: k.status, soldTo: k.soldTo || '', createdAt: k.createdAt, soldAt: k.soldAt || '' })) }));

app.get('/anhvip.png', (_req, res) => { const p = path.join(__dirname, 'anhvip.png'); if (!fs.existsSync(p)) return res.status(404).end(); res.type('png').sendFile(p); });
app.get('/shin-avatar.png', (_req, res) => { const p = path.join(__dirname, 'shin-avatar.png'); if (!fs.existsSync(p)) return res.status(404).end(); res.type('png').sendFile(p); });

app.get('/nganhang.png', (_req, res) => { const p = path.join(__dirname, 'nganhang.png'); if (!fs.existsSync(p)) return res.status(404).end(); res.type('png').sendFile(p); });

// Telegram admin bot: set TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_ID as environment variables.
async function telegramApi(method, payload) {
    if (!process.env.TELEGRAM_BOT_TOKEN) return null;
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload || {}) });
    return r.json();
}
async function handleTelegramUpdate(update) {
    const msg = update.message || update.edited_message;
    if (!msg) return;
    const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
    if (!adminId || String(msg.from?.id || '') !== adminId || String(msg.chat?.id || '') !== adminId) return;
    if (msg.document || msg.audio) {
        const file = msg.document || msg.audio;
        const fileName = String(file.file_name || '');
        const mime = String(file.mime_type || '');
        if (!/\.mp3$/i.test(fileName) || (mime && mime !== 'audio/mpeg') || Number(file.file_size || 0) > 20000000) {
            await telegramApi('sendMessage', { chat_id: adminId, text: 'Chỉ nhận tệp MP3 tối đa 20 MB để cập nhật nhạc.' }); return;
        }
        try {
            const info = await telegramApi('getFile', { file_id: file.file_id });
            const filePath = info?.result?.file_path;
            if (!info?.ok || !filePath) throw new Error('FILE_NOT_FOUND');
            const download = await fetch(`https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${filePath}`);
            if (!download.ok) throw new Error('DOWNLOAD_FAILED');
            const bytes = Buffer.from(await download.arrayBuffer());
            if (bytes.length > 20000000) throw new Error('FILE_TOO_LARGE');
            fs.writeFileSync(path.join(__dirname, 'nhac.mp3'), bytes);
            await telegramApi('sendMessage', { chat_id: adminId, text: '✅ Đã cập nhật nhạc nền nhac.mp3. Người dùng tải bản nhạc mới khi tải lại trang.' });
        } catch { await telegramApi('sendMessage', { chat_id: adminId, text: 'Không thể cập nhật tệp nhạc.' }); }
        return;
    }
    const text = String(msg.text || '').trim(); if (!text.startsWith('/')) return;
    const [commandRaw, ...args] = text.split(/\s+/); const command = commandRaw.split('@')[0].toLowerCase();
    const reply = async t => telegramApi('sendMessage', { chat_id: adminId, text: t, disable_web_page_preview: true });
    const aliases = { '/menu': '/help', '/thongke': '/status', '/danhsach': '/users', '/taikhoan': '/user', '/yeucau': '/deposits', '/kiemtra': '/ping', '/khoa': '/lock', '/mokho': '/unlock', '/congtien': '/credit', '/trutien': '/debit', '/themkey': '/addkey', '/duyet': '/approve', '/tuchoi': '/reject', '/baotri': '/maintenance', '/thongbao': '/announce' };
    if (command === '/dongweb') { db.settings.maintenance = true; saveDb(); publishGlobalEvent('maintenance', { enabled: true, message: db.settings.announcement || 'Website đang tạm khóa để bảo trì.' }); return reply('🔒 Đã KHÓA website: người dùng không thể sử dụng các chức năng.'); }
    if (command === '/moweb') { db.settings.maintenance = false; saveDb(); publishGlobalEvent('maintenance', { enabled: false }); return reply('🔓 Đã MỞ website.'); }
    const routedCommand = aliases[command] || command;
    if (routedCommand === '/start' || routedCommand === '/help') return reply('🛠️ MENU QUẢN TRỊ BETVIP\n\n📊 /thongke – Xem thống kê website\n👥 /danhsach – Danh sách tài khoản\n🔎 /taikhoan TEN – Xem tài khoản\n🔒 /khoa TEN – Khóa tài khoản\n🔓 /mokho TEN – Mở khóa tài khoản\n➕ /congtien TEN SOTIEN – Cộng số dư\n➖ /trutien TEN SOTIEN – Trừ số dư\n🎫 /themkey 1d|3d|7d|1m|life KEY – Thêm key\n💳 /yeucau – Yêu cầu nạp chờ\n✅ /duyet MA_NAP – Duyệt nạp\n❌ /tuchoi MA_NAP – Từ chối nạp\n📡 /kiemtra – Ping và uptime\n🛠️ /baotri on|off – Bật/tắt bảo trì\n🔒 /dongweb – Khóa website\n🔓 /moweb – Mở website\n📢 /thongbao NOI_DUNG – Gửi thông báo nổi\n🎵 Gửi tệp MP3 – Cập nhật nhạc nền\n\nDùng /menu để xem lại danh sách này.');
    const effectiveCommand = routedCommand;
    if (effectiveCommand === '/status') return reply(`Người dùng: ${db.users.filter(u => u.role !== 'admin').length}\nĐang online: ${onlineCount()}\nKey còn: ${db.keys.filter(k => k.status === 'available').length}\nYêu cầu nạp chờ: ${db.deposits.filter(d => d.status === 'pending').length}\nBảo trì: ${db.settings.maintenance ? 'BẬT' : 'TẮT'}`);
    if (effectiveCommand === '/users') return reply(db.users.slice(0, 30).map(u => `${u.username} · ${money(u.balance)} · ${u.locked ? 'LOCK' : 'OK'}`).join('\n') || 'Chưa có người dùng.');
    if (effectiveCommand === '/user') { const u = db.users.find(x => x.username === args[0]); if (!u) return reply('Không tìm thấy người dùng.'); return reply(`Tài khoản: ${u.username}\nVai trò: ${u.role}\nSố dư: ${money(u.balance)}\nTrạng thái: ${u.locked ? 'ĐÃ KHÓA' : 'HOẠT ĐỘNG'}\nOnline: ${db.sessions.some(s => s.username === u.username && s.lastSeen > Date.now()-120000 && s.expiresAt > Date.now()) ? 'Có' : 'Không'}\nBản quyền: ${u.license?.active ? u.license.expText : 'Chưa kích hoạt'}\nTạo lúc: ${u.createdAt}\n(Mật khẩu không thể xem vì chỉ lưu hash bảo mật.)`); }
    if (effectiveCommand === '/deposits') { expirePendingDeposits(); const pending = db.deposits.filter(d => d.status === 'pending').slice(0, 20); return reply(pending.map(d => `${d.id} · ${d.username} · ${money(d.amount)} · ${d.method === 'card' ? `Thẻ ${d.provider} · Serial ${d.cardSerialMasked || '—'} · ${d.reference}` : `Ngân hàng · ${d.reference}`}`).join('\n') || 'Không có yêu cầu nạp chờ.'); }
    if (effectiveCommand === '/ping') { const start = Date.now(); await telegramApi('getMe', {}); return reply(`Server phản hồi: ${Date.now()-start} ms\nOnline: ${onlineCount()}\nUptime: ${Math.round(process.uptime())} giây`); }
    if (effectiveCommand === '/lock' || effectiveCommand === '/unlock') {
        const u = db.users.find(x => x.username === args[0] && x.role !== 'admin'); if (!u) return reply('Không tìm thấy người dùng.');
        u.locked = effectiveCommand === '/lock'; saveDb(); if (u.locked) publishUserEvent(u.username, 'account-locked', { message: 'Tài khoản đã bị khóa.' }); return reply(`${u.username}: ${u.locked ? 'ĐÃ KHÓA' : 'ĐÃ MỞ KHÓA'}`);
    }
    if (effectiveCommand === '/credit' || effectiveCommand === '/debit') {
        const u = db.users.find(x => x.username === args[0] && x.role !== 'admin'); const amount = Number(args[1]);
        if (!u || !Number.isSafeInteger(amount) || amount <= 0 || amount > 100000000) return reply('Cú pháp: /credit USER 50000 hoặc /debit USER 50000');
        if (effectiveCommand === '/debit' && (u.balance || 0) < amount) return reply('Số dư tài khoản không đủ.');
        u.balance = (u.balance || 0) + (effectiveCommand === '/credit' ? amount : -amount); transaction(u, effectiveCommand.slice(1), effectiveCommand === '/credit' ? amount : -amount, 'success', 'Điều chỉnh qua Telegram'); saveDb();
        return reply(`Đã ${effectiveCommand === '/credit' ? 'cộng' : 'trừ'} ${money(amount)} cho ${u.username}. Số dư: ${money(u.balance)}`);
    }
    if (effectiveCommand === '/addkey') {
        const [plan, key] = args; if (!PLAN_PRICES[plan] || !key || key.length > 160 || db.keys.some(k => k.key === key)) return reply('Cú pháp: /addkey 1d|3d|7d|1m|life KEY (key phải duy nhất).');
        db.keys.push({ id: 'KY' + randomId(5), plan, key, status: 'available', createdAt: nowIso() }); saveDb(); return reply(`✅ Đã thêm key gói ${PLAN_NAMES[plan]}. Kho còn ${db.keys.filter(k => k.plan === plan && k.status === 'available').length}.`);
    }
    if (effectiveCommand === '/approve' || effectiveCommand === '/reject') {
        const dep = db.deposits.find(d => d.id === args[0]); if (!dep) return reply('Không tìm thấy yêu cầu nạp.');
        const ok = effectiveCommand === '/approve' ? approveDeposit(dep) : rejectDeposit(dep);
        return reply(ok ? `${effectiveCommand === '/approve' ? 'Đã duyệt' : 'Đã từ chối'} ${dep.id} · ${dep.username} · ${money(dep.amount)}` : 'Yêu cầu đã được xử lý trước đó.');
    }
    if (effectiveCommand === '/maintenance') { const mode = String(args[0] || '').toLowerCase(); if (!['on','off'].includes(mode)) return reply('Cú pháp: /maintenance on hoặc /maintenance off'); db.settings.maintenance = mode === 'on'; saveDb(); publishGlobalEvent('maintenance', { enabled: db.settings.maintenance, message: db.settings.announcement || 'Website đang bảo trì.' }); return reply(`Bảo trì: ${mode.toUpperCase()}`); }
    if (effectiveCommand === '/announce') { db.settings.announcement = text.slice(commandRaw.length).trim().slice(0, 500); saveDb(); publishGlobalEvent('announcement', { message: db.settings.announcement }); return reply('Đã cập nhật thông báo website.'); }
}

async function registerVietnameseTelegramMenu() {
    const commands = [
        ['menu','Mở menu quản trị tiếng Việt'], ['thongke','Xem thống kê website'], ['danhsach','Danh sách tài khoản'],
        ['taikhoan','Xem chi tiết tài khoản: /taikhoan ten'], ['yeucau','Xem yêu cầu nạp đang chờ'], ['kiemtra','Kiểm tra ping và thời gian chạy'],
        ['khoa','Khóa tài khoản: /khoa ten'], ['mokho','Mở khóa tài khoản: /mokho ten'],
        ['congtien','Cộng số dư: /congtien ten 50000'], ['trutien','Trừ số dư: /trutien ten 50000'],
        ['themkey','Thêm key: /themkey 1d KEY'], ['duyet','Duyệt nạp: /duyet ma_nap'], ['tuchoi','Từ chối nạp: /tuchoi ma_nap'],
        ['baotri','Bật/tắt bảo trì: /baotri on hoặc off'], ['dongweb','Khóa website ngay'], ['moweb','Mở lại website'], ['thongbao','Thông báo nổi: /thongbao nội dung']
    ].map(([command, description]) => ({ command, description }));
    try { await telegramApi('setMyCommands', { commands }); } catch {}
}

let telegramPolling = false;
async function pollTelegram() {
    if (telegramPolling || !process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_ADMIN_ID) return;
    telegramPolling = true;
    try {
        const result = await telegramApi('getUpdates', { offset: (db.telegramOffset || 0) + 1, timeout: 0, allowed_updates: ['message'] });
        if (result?.ok && Array.isArray(result.result)) {
            for (const update of result.result) {
                db.telegramOffset = Math.max(db.telegramOffset || 0, update.update_id || 0);
                try { await handleTelegramUpdate(update); } catch {}
            }
            saveDb();
        }
    } catch {} finally { telegramPolling = false; }
}
setInterval(expirePendingDeposits, 15000).unref();
expirePendingDeposits();
if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_ADMIN_ID) {
    setInterval(pollTelegram, 4000).unref();
    setTimeout(() => { registerVietnameseTelegramMenu(); pollTelegram(); }, 1500).unref();
}
// ---------------- END BETVIP ACCOUNT / WALLET / KEY STORE ----------------


app.get('/nhac.mp3', (_req, res) => {
    const musicPath = path.join(__dirname, 'nhac.mp3');
    if (fs.existsSync(musicPath)) {
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.sendFile(musicPath);
    }
    return res.status(404).end();
});

app.post('/_x9f/d0', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    try {
        const payload = _unpackPacket(req.body, 'd0');
        const upstream = await _httpRequestWithRetry(
            _EP.d0,
            'POST',
            { device_id: String(payload.device_id || '') },
            2,
            18000
        );
        return res.status(200).send(_packPacket(upstream, 'd0'));
    } catch {
        return res.status(502).send(_packPacket({ ok: false, status: 502, data: { error: 'CONNECT_ERROR' } }, 'd0'));
    }
});

app.post('/_x9f/v1', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    try {
        const payload = _unpackPacket(req.body, 'v1');
        const upstream = await _httpRequestWithRetry(
            _EP.v1,
            'POST',
            { key: String(payload.key || ''), hwid: String(payload.hwid || '') },
            2,
            20000
        );
        return res.status(200).send(_packPacket(upstream, 'v1'));
    } catch {
        return res.status(502).send(_packPacket({ ok: false, status: 502, data: { error: 'CONNECT_ERROR' } }, 'v1'));
    }
});

app.post('/_x9f/t2', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    try {
        _unpackPacket(req.body, 't2');
        const upstream = await _httpRequestWithRetry(_EP.t2, 'GET', null, 1, 12000);
        return res.status(200).send(_packPacket(upstream, 't2'));
    } catch {
        return res.status(502).send(_packPacket({ ok: false, status: 502, data: null }, 't2'));
    }
});

app.post('/_x9f/m3', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    try {
        _unpackPacket(req.body, 'm3');
        const upstream = await _httpRequestWithRetry(_EP.m3, 'GET', null, 1, 12000);
        return res.status(200).send(_packPacket(upstream, 'm3'));
    } catch {
        return res.status(502).send(_packPacket({ ok: false, status: 502, data: null }, 'm3'));
    }
});

app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
});

const indexPath = path.join(__dirname, 'index.html');

app.get('*', (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.sendFile(indexPath);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`[BETVIP-ROBOT] Server running on port ${PORT}`);
});
