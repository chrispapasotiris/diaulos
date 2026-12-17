// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Καρφιτσωμένα πρώτα, μετά κατά πρόσφατη δραστηριότητα. Καμία μετάλλαξη εισόδου.

export function orderChats(chats, pinned) {
  const set = new Set(pinned);
  return [...chats].sort((a, b) => {
    const pa = set.has(a.id) ? 1 : 0;
    const pb = set.has(b.id) ? 1 : 0;
    if (pa !== pb) return pb - pa;
    if (b.lastAt !== a.lastAt) return b.lastAt - a.lastAt;
    return a.name.localeCompare(b.name, 'el');
  });
}

export function lastMessage(messages, chatId) {
  let best = null;
  for (const m of messages) {
    if (m.chatId !== chatId) continue;
    if (best === null || m.at > best.at) best = m;
  }
  return best;
}

export function timeLabel(at, now) {
  const diff = Math.max(0, now - at);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'τώρα';
  if (min < 60) return `${min}λ`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}ω`;
  const d = new Date(at);
  const n = new Date(now);
  const startOfToday = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  if (at >= startOfToday - 86400000) return 'χθες';
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export function clockLabel(at) {
  const d = new Date(at);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}
