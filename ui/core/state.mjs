// Καθαρή λογική: επικύρωση κατάστασης με whitelist. Ποτέ Object.assign από
// μη έμπιστη πηγή, γιατί κλειδί __proto__ αλλάζει το πρωτότυπο του στόχου.
import { sanitizeFeatures } from './settings.mjs';
import { sanitizeAppearance, sanitizeNickname, sanitizeNote } from './conversation.mjs';
import { sanitizeMode, DEFAULT_MEDIA_MODE } from './media.mjs';

const THEMES = ['light', 'dark', 'system'];
export const MAX_MESSAGES = 5000;
export const MAX_RELAY = 512;
export const MAX_PINNED = 64;
export const STATE_KEYS = ['theme', 'features', 'profile', 'pinned', 'chats', 'messages', 'alarm', 'relay', 'mediaMode'];

// Το αποτύπωμα του πυρήνα έρχεται σε τέσσερις ομάδες με κενά. Η αποθήκη κρατά
// την κανονική μορφή των 32 hex, και η εμφάνιση ξαναβάζει τις ομάδες.
const VK_LEN = 2604;

function isObj(v) {
  return v !== null && typeof v === 'object' && Array.isArray(v) === false;
}

function hex64(v) {
  return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
}

function fingerprint(v) {
  if (typeof v !== 'string') return '';
  const n = v.toLowerCase().replace(/[^0-9a-f]/g, '');
  return n.length === 32 ? n : '';
}

function verifyingKey(v) {
  if (typeof v !== 'string' || v.length !== VK_LEN) return '';
  return /^[A-Za-z0-9+/]{2603}=$/.test(v) ? v : '';
}

function photo(v) {
  return typeof v === 'string' && v.startsWith('data:image/') ? v : '';
}

function mergeChat(raw, base) {
  return {
    ...base,
    nickname: sanitizeNickname(raw.nickname),
    photo: photo(raw.photo),
    note: sanitizeNote(raw.note),
    verified: raw.verified === true,
    fingerprint: fingerprint(raw.fingerprint),
    vk: verifyingKey(raw.vk),
    appearance: sanitizeAppearance(raw.appearance)
  };
}

export function sanitizeState(raw, base) {
  const p = isObj(raw) ? raw : {};
  const chats = Array.isArray(p.chats)
    ? base.chats.map((b) => {
        const found = p.chats.find((c) => isObj(c) && c.id === b.id);
        return found ? mergeChat(found, { ...b, lastAt: Number(found.lastAt) || b.lastAt }) : b;
      })
    : base.chats;
  const messages = Array.isArray(p.messages)
    ? p.messages
        .filter((m) => isObj(m) && typeof m.id === 'string' && typeof m.chatId === 'string'
          && typeof m.text === 'string' && (m.dir === 'in' || m.dir === 'out') && Number.isFinite(m.at))
        .slice(-MAX_MESSAGES)
        .map((m) => ({ id: m.id.slice(0, 64), chatId: m.chatId.slice(0, 64), dir: m.dir, at: m.at, text: m.text.slice(0, 4000) }))
    : [];
  const relay = Array.isArray(p.relay)
    ? p.relay.filter((r) => isObj(r) && typeof r.id === 'string' && typeof r.chatId === 'string' && Number.isFinite(r.at))
        .slice(-MAX_RELAY).map((r) => ({ id: r.id.slice(0, 64), chatId: r.chatId.slice(0, 64), at: r.at }))
    : [];
  const pinned = Array.isArray(p.pinned)
    ? p.pinned.filter((x) => typeof x === 'string').slice(0, MAX_PINNED)
    : [];
  return {
    theme: THEMES.includes(p.theme) ? p.theme : base.theme,
    mediaMode: sanitizeMode(p.mediaMode || DEFAULT_MEDIA_MODE),
    features: sanitizeFeatures(p.features),
    profile: { name: sanitizeNickname(isObj(p.profile) ? p.profile.name : '') || 'Εγώ', photo: photo(isObj(p.profile) ? p.profile.photo : '') },
    pinned,
    chats,
    messages,
    alarm: {
      key: isObj(p.alarm) && hex64(p.alarm.key) ? p.alarm.key : base.alarm.key,
      epoch: isObj(p.alarm) && Number.isInteger(p.alarm.epoch) && p.alarm.epoch > 0 ? p.alarm.epoch : 1
    },
    relay
  };
}
