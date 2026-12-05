import { AuthUser, StoredUser } from "./types";

const USERS_KEY = "conversai_users";
const SESSION_KEY = "conversai_session";

function isBrowser() {
  return typeof window !== "undefined";
}

function readUsers(): StoredUser[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession(): AuthUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function setSession(user: AuthUser) {
  if (!isBrowser()) return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("conversai_auth_change"));
}

export function signOut() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("conversai_auth_change"));
}

export function signUp(
  name: string,
  email: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();

  if (!name.trim()) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!normalizedEmail || !normalizedEmail.includes("@") || !normalizedEmail.includes(".")) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!password || password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters long." };
  }

  if (users.some((u) => u.email === normalizedEmail)) {
    return { ok: false, error: "An account with this email address already exists. Please log in." };
  }

  const newUser: StoredUser = { name: name.trim(), email: normalizedEmail, password };
  writeUsers([...users, newUser]);

  const authUser: AuthUser = { name: newUser.name, email: newUser.email };
  setSession(authUser);

  // Initialize fresh, isolated data store for new account ONLY if not previously created
  if (isBrowser()) {
    const userKey = `conversai_conversations_${normalizedEmail}`;
    if (!window.localStorage.getItem(userKey)) {
      window.localStorage.setItem(userKey, JSON.stringify([]));
    }
    const subjectKey = `conversai_last_subject_${normalizedEmail}`;
    if (!window.localStorage.getItem(subjectKey)) {
      window.localStorage.setItem(subjectKey, "Mathematics");
    }
  }

  return { ok: true, user: authUser };
}

export function signIn(
  email: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();

  if (!normalizedEmail || !normalizedEmail.includes("@") || !normalizedEmail.includes(".")) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!password || !password.trim()) {
    return { ok: false, error: "Please enter your password." };
  }

  const match = users.find((u) => u.email.trim().toLowerCase() === normalizedEmail);

  if (!match) {
    return { ok: false, error: "No account found with this email address. Please check your credentials or sign up." };
  }
  if (match.password.trim() !== password.trim()) {
    return { ok: false, error: "Incorrect password. Please enter the correct password." };
  }

  const authUser: AuthUser = { name: match.name, email: match.email };
  setSession(authUser);
  return { ok: true, user: authUser };
}

/** Seeds a demo account so reviewers can log in without signing up first. */
export function ensureDemoUser() {
  const users = readUsers();
  if (!users.some((u) => u.email === "demo@conversai.app")) {
    writeUsers([
      ...users,
      { name: "Demo User", email: "demo@conversai.app", password: "demo1234" },
    ]);
  }
}

export function updateUserProfile(name: string): AuthUser | null {
  const session = getSession();
  if (!session) return null;

  const trimmedName = name.trim() || session.name;
  const updatedSession: AuthUser = { ...session, name: trimmedName };
  setSession(updatedSession);

  const users = readUsers();
  const updatedUsers = users.map((u) =>
    u.email.toLowerCase() === session.email.toLowerCase()
      ? { ...u, name: trimmedName }
      : u
  );
  writeUsers(updatedUsers);

  if (isBrowser()) {
    window.localStorage.setItem("conversai_last_user_name", trimmedName);
    window.dispatchEvent(new Event("conversai_auth_change"));
  }

  return updatedSession;
}

