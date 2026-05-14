const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

const sessions = new Map();

function normalizePhone(phone) {
  // Remove all spaces and ensure it starts with +
  let p = String(phone).replace(/\s+/g, "");
  if (!p.startsWith("+")) {
    // Try to add + if missing and looks like a country code
    if (/^\d{10,15}$/.test(p)) {
      p = "+" + p;
    }
  }
  return p;
}

function getSession(phone) {
  const key = normalizePhone(phone);
  const existing = sessions.get(key);
  if (existing && Date.now() - existing.lastActivity < SESSION_TTL_MS) {
    // Clone session to avoid mutating the stored object directly
    const sessionCopy = { ...existing };
    sessionCopy.lastActivity = Date.now();
    return sessionCopy;
  }
  const fresh = { state: "AWAIT_LOGIN_EMAIL", lastActivity: Date.now() };
  sessions.set(key, fresh);
  return { ...fresh };
}

function saveSession(phone, session) {
  const key = normalizePhone(phone);
  session.lastActivity = Date.now();
  sessions.set(key, session);
}

function clearSession(phone) {
  const key = normalizePhone(phone);
  sessions.delete(key);
}

module.exports = { getSession, saveSession, clearSession };
