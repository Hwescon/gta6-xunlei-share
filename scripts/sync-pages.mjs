#!/usr/bin/env node
// GitHub Actions / Pages 云端同步：不依赖浏览器，只用 Node 22 内置 fetch + crypto。
// 匿名读取迅雷公开分享的目录元数据，输出 data/live.json（不下载、不代理任何文件）。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = process.env.SYNC_OUT || path.join(ROOT, 'data', 'live.json');
const SHARE_ID = 'VP9xQsLWrkue2YXwM1yiCyOeA1';
const PASS_CODE = '4ivj';
const ENTRY_FID = 'VP9werfsbwBYGpqdTpRh9JkTA1';
const ENTRY_NAME = 'GTA6';
const SHARE_URL = `https://pan.xunlei.com/s/${SHARE_ID}?pwd=${PASS_CODE}`;
const CLIENT_ID = 'Xqp0kJBXWhwaTpB6';
const CLIENT_VERSION = '1.93.10';
const PACKAGE_NAME = 'pan.xunlei.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CAPTCHA_URL = 'https://xluser-ssl.xunlei.com/v1/shield/captcha/init';
const API_URL = 'https://api-pan.xunlei.com/drive/v1/share';
const SALTS = [
  'DVM8BRQfJWDsIE0JbH5GCUM0z0jU1yGymBTj4Eyloazv1F+w0G7ig',
  'T',
  'a1fUxfjOO1/dW++DpGupRgw9P93L',
  'aktKbp+/lQc3MvlMHIupt65LjAgJOL6ttMFvTKK+7+WKubSf9rT',
  'SB/ne9FQUnQmWz4Wuv9KqKfGOBOCUubpHpECxOHfD4hNoMclYA2Yq',
  'sOZFBQ8IMFy3OFjAIf/eA65iqFvS9TIKzLyrhiT6',
  'ZhJdLgL7MGh2GanboB0yk',
  'Osf',
  'v',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (msg) => console.log(`[sync ${new Date().toISOString()}] ${msg}`);
const md5 = (s) => crypto.createHash('md5').update(s, 'utf8').digest('hex');

let session = null;

function captchaSign(deviceId, ts) {
  let h = CLIENT_ID + CLIENT_VERSION + PACKAGE_NAME + deviceId + ts;
  for (const salt of SALTS) h = md5(h + salt);
  return '1.' + h;
}

async function mintCaptchaToken(deviceId, action) {
  const ts = Date.now();
  const res = await fetch(CAPTCHA_URL, {
    method: 'POST',
    headers: {
      'Accept': '*/*',
      'Content-Type': 'text/plain;charset=UTF-8',
      'Origin': 'https://pan.xunlei.com',
      'Referer': 'https://pan.xunlei.com/',
      'User-Agent': UA,
    },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      action,
      device_id: deviceId,
      meta: {
        username: '', phone_number: '', email: '',
        package_name: PACKAGE_NAME, client_version: CLIENT_VERSION,
        captcha_sign: captchaSign(deviceId, ts), timestamp: String(ts), user_id: '',
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  if (!res.ok || !data || typeof data.captcha_token !== 'string' || !data.captcha_token) {
    throw new Error('迅雷验证服务暂时不可用（HTTP ' + res.status + '）');
  }
  const ttl = Number(data.expires_in) > 0 ? Number(data.expires_in) : 300;
  return { token: data.captcha_token, expiresAt: Date.now() + ttl * 1000 - 30000 };
}

async function getSession(forceNew) {
  if (!forceNew && session && session.token && session.expiresAt > Date.now()) return session;
  const deviceId = crypto.randomUUID().replace(/-/g, '');
  const { token, expiresAt } = await mintCaptchaToken(deviceId, 'GET:/drive/v1/share');
  session = { deviceId, token, expiresAt, passToken: '', passExpiresAt: 0 };
  return session;
}

function mapApiFile(f) {
  const isFolder = f.kind === 'drive#folder' || (!f.file_extension && f.kind !== 'drive#file' && !Number(f.size || 0));
  if (isFolder) {
    return { name: f.name || '未命名文件夹', kind: 'folder', size: null, fid: f.id || null, id: f.id || null, ext: '', updatedAt: Number(f.updated_at || f.updated || 0) || 0 };
  }
  let ext = f.file_extension || '';
  if (!ext && f.name && f.name.lastIndexOf('.') > 0) ext = f.name.slice(f.name.lastIndexOf('.'));
  else if (ext && !ext.startsWith('.')) ext = '.' + ext;
  return { name: f.name || '未命名文件', kind: 'file', size: Number(f.size) || 0, fid: null, id: f.id || null, ext, updatedAt: Number(f.updated_at || f.updated || 0) || 0 };
}

async function xunleiGet(s, endpoint, params) {
  const res = await fetch(endpoint + '?' + new URLSearchParams(params).toString(), {
    headers: {
      'accept': 'application/json, text/plain, */*',
      'accept-language': 'zh-CN,zh;q=0.9',
      'content-type': 'application/json',
      'origin': 'https://pan.xunlei.com',
      'referer': 'https://pan.xunlei.com/',
      'user-agent': UA,
      'x-client-id': CLIENT_ID,
      'x-device-id': s.deviceId,
      'x-captcha-token': s.token,
    },
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  if (!res.ok || !data || !Array.isArray(data.files)) {
    const raw = data && (data.error_description || data.message || (data.error && data.error.message) || data.error);
    throw new Error(typeof raw === 'string' && raw ? raw : '迅雷接口返回异常（HTTP ' + res.status + '）');
  }
  return data;
}

async function rootListing(s) {
  const data = await xunleiGet(s, API_URL, {
    share_id: SHARE_ID, pass_code: PASS_CODE, pass_code_token: '', limit: '100',
    keyword: '', page_token: '', scene: 'NORMAL', order: 'DEFAULT_ORDER', thumbnail_size: 'SIZE_MEDIUM',
  });
  if (typeof data.pass_code_token === 'string' && data.pass_code_token) {
    s.passToken = data.pass_code_token;
    s.passExpiresAt = Date.now() + 4 * 60 * 1000;
  }
  return data;
}

async function fetchListing(fid) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const s = await getSession(attempt > 1);
      if (fid === '0' || !s.passToken || s.passExpiresAt <= Date.now()) {
        const root = await rootListing(s);
        if (fid === '0') return root.files;
        if (!s.passToken) throw new Error('分享提取凭证未返回');
      }
      const all = [];
      let pageToken = '';
      for (let pages = 0; pages < 50; pages++) {
        const data = await xunleiGet(s, API_URL + '/detail', {
          share_id: SHARE_ID, parent_id: fid, pass_code_token: s.passToken, limit: '100',
          keyword: '', page_token: pageToken, scene: 'NORMAL', order: 'DEFAULT_ORDER', thumbnail_size: 'SIZE_MEDIUM',
        });
        if (typeof data.pass_code_token === 'string' && data.pass_code_token) {
          s.passToken = data.pass_code_token;
          s.passExpiresAt = Date.now() + 4 * 60 * 1000;
        }
        all.push(...data.files);
        pageToken = typeof data.next_page_token === 'string' ? data.next_page_token : '';
        if (!pageToken) break;
      }
      return all;
    } catch (e) {
      lastErr = e;
      session = null;
      if (attempt < 3) { log(`读取目录 ${fid} 失败（${e.message}），重试 ${attempt}/2`); await sleep(700 * attempt); }
    }
  }
  throw lastErr;
}

async function main() {
  log(`开始云端抓取迅雷分享 ${SHARE_ID}`);
  const directories = {};
  let totalItems = 0;
  const rootItems = (await fetchListing('0')).map(mapApiFile);
  directories['0'] = { fetchedAt: new Date().toISOString(), items: rootItems };
  totalItems += rootItems.length;
  const queued = new Set();
  const queue = [];
  const enqueue = (fid) => {
    if (fid && !queued.has(fid)) { queued.add(fid); queue.push(fid); }
  };
  for (const it of rootItems) if (it.kind === 'folder') enqueue(it.fid);
  enqueue(ENTRY_FID);
  let processed = 0;
  while (queue.length) {
    const fid = queue.shift();
    const items = (await fetchListing(fid)).map(mapApiFile);
    directories[fid] = { fetchedAt: new Date().toISOString(), items };
    processed++;
    totalItems += items.length;
    for (const it of items) if (it.kind === 'folder') enqueue(it.fid);
    if (processed % 10 === 0) log(`抓取进度 ${processed} 个目录，待处理 ${queue.length}，累计 ${totalItems} 项`);
  }
  if (!directories[ENTRY_FID] || !directories[ENTRY_FID].items.length) {
    throw new Error('入口目录为空，停止发布以防覆盖为坏数据');
  }
  const completedAt = new Date().toISOString();
  const snapshot = {
    format: 3,
    generation: Date.now().toString(36) + '-' + crypto.randomUUID().slice(0, 8),
    capturedAt: completedAt,
    checkedAt: completedAt,
    source: 'xunlei',
    shareUrl: SHARE_URL,
    entryFid: ENTRY_FID,
    entryName: ENTRY_NAME,
    directories,
  };
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  const tmp = OUT_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(snapshot));
  fs.renameSync(tmp, OUT_PATH);
  const bytes = fs.statSync(OUT_PATH).size;
  log(`完成：${Object.keys(directories).length} 个目录，${totalItems} 项，${bytes} 字节，数据时间 ${completedAt}`);
}

main().catch((e) => {
  console.error(`[sync ${new Date().toISOString()}] 失败：${e && e.message || e}`);
  process.exitCode = 1;
});
