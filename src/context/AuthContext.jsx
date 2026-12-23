import React, { createContext, useContext, useState, useEffect } from 'react';
import { vaultService } from '../api/vaultService';

const AuthContext = createContext();

const AUTH_STORAGE_KEY = 'subsplit_auth_user_v1';
const USERS_STORAGE_KEY = 'subsplit_all_users_v1';

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(USERS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading stored users:', e);
    }
    return [];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage &&
          localStorage.getItem('subsplit_auth_token')) {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.id) return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading current user:', e);
    }
    return null;
  });
  const [sessionToken, setSessionToken] = useState(() =>
    typeof window !== 'undefined' && window.localStorage
      ? localStorage.getItem('subsplit_auth_token')
      : null
  );

  useEffect(() => {
    if (!sessionToken) return;
    const controller = new AbortController();
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${sessionToken}` },
      signal: controller.signal
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('subsplit_auth_token');
            setSessionToken(null);
            setCurrentUser(null);
          }
          throw new Error(data.error || 'Unable to restore the saved session.');
        }
        if (!data.user) throw new Error('The backend returned an invalid session response.');
        setCurrentUser(data.user);
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          console.error('Unable to restore the saved session:', error);
        }
      });
    return () => controller.abort();
  }, [sessionToken]);

  // Sync with vaultService whenever currentUser changes
  useEffect(() => {
    if (currentUser && currentUser.id) {
      vaultService.setCurrentUser(currentUser.id);
    } else {
      vaultService.setCurrentUser(null);
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (currentUser) {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
        } else {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      }
    } catch (e) {
      console.warn('Error saving current user:', e);
    }
  }, [currentUser]);

  // Synchronize across browser tabs
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'subsplit_auth_token') {
        setSessionToken(e.newValue);
      }
      if (e.key === AUTH_STORAGE_KEY) {
        try {
          const user = e.newValue ? JSON.parse(e.newValue) : null;
          setCurrentUser(localStorage.getItem('subsplit_auth_token') ? user : null);
        } catch {}
      }
      if (e.key === USERS_STORAGE_KEY) {
        try {
          const allUsers = e.newValue ? JSON.parse(e.newValue) : null;
          if (Array.isArray(allUsers)) setUsers(allUsers);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Log in existing account
  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    let res;
    try {
      res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password })
      });
    } catch {
      throw new Error('Unable to reach the SubSplit backend. Start the backend server and try again.');
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to sign in.');
    if (!data.user || !data.token) throw new Error('The backend returned an invalid sign-in response.');
    localStorage.setItem('subsplit_auth_token', data.token);
    setSessionToken(data.token);
    setCurrentUser(data.user);
    return data.user;
  };

  // Sign up new account
  const signup = async (name, email, password) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) throw new Error('Please enter your full name.');
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
    if (!password || password.length < 8 || password.length > 128) {
      throw new Error('Password must be between 8 and 128 characters.');
    }

    let res;
    try {
      res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password, role: 'Member' })
      });
    } catch {
      throw new Error('Unable to reach the SubSplit backend. Start the backend server and try again.');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to create the account.');
    if (!data.user || !data.token) throw new Error('The backend returned an invalid registration response.');
    localStorage.setItem('subsplit_auth_token', data.token);
    setSessionToken(data.token);
    const updatedUsers = [...users, data.user];
    setUsers(updatedUsers);
    setCurrentUser(data.user);
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch (e) {
      console.warn('Error saving new user:', e);
    }
    return data.user;
  };

  // Log out / Sign out
  const logout = () => {
    const token = localStorage.getItem('subsplit_auth_token');
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(error => console.error('Unable to revoke the server session:', error));
    }
    localStorage.removeItem('subsplit_auth_token');
    setSessionToken(null);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      isAuthenticated: !!currentUser && !!sessionToken,
      login,
      signup,
      logout,
      users
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
