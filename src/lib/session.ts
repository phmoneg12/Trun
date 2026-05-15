const SESSION_KEY = "school_chatbot_session_id";
const SESSION_TTL = 24 * 60 * 60 * 1000; // 24 hours

function generateUUID(): string {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  // Fallback UUID v4 generator (works everywhere)
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

interface SessionData {
  id: string;
  createdAt: number;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}

export function getSessionId(): string {
  if (typeof window === "undefined") return generateUUID();

  let sessionId = sessionStorage.getItem(SESSION_KEY);

  if (!sessionId) {
    sessionId = generateUUID();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }

  return sessionId;
}

export function getSessionData(): SessionData | null {
  if (typeof window === "undefined") return null;

  const sessionId = getSessionId();
  const stored = localStorage.getItem(`session_${sessionId}`);

  if (!stored) {
    return {
      id: sessionId,
      createdAt: Date.now(),
      history: [],
    };
  }

  try {
    const data = JSON.parse(stored) as SessionData;
    return {
      ...data,
      createdAt: new Date(data.createdAt).getTime(),
    };
  } catch {
    return {
      id: sessionId,
      createdAt: Date.now(),
      history: [],
    };
  }
}

export function updateSessionData(history: SessionData["history"]): void {
  if (typeof window === "undefined") return;

  const sessionId = getSessionId();
  const data: SessionData = {
    id: sessionId,
    createdAt: Date.now(),
    history,
  };

  localStorage.setItem(`session_${sessionId}`, JSON.stringify(data));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;

  const sessionId = getSessionId();
  localStorage.removeItem(`session_${sessionId}`);
  sessionStorage.removeItem(SESSION_KEY);
}

export function cleanupOldSessions(): void {
  if (typeof window === "undefined") return;

  const keys = Object.keys(localStorage).filter((key) =>
    key.startsWith("session_")
  );

  const now = Date.now();
  for (const key of keys) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "{}");
      if (now - data.createdAt > SESSION_TTL) {
        localStorage.removeItem(key);
      }
    } catch {
      localStorage.removeItem(key);
    }
  }
}
