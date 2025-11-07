import { jwtDecode } from 'jwt-decode';
import { useState, useEffect } from 'react';

export const isLoggedIn = () => {
  const token = localStorage.getItem('token');
  if (!token) return false;

  try {
    const decoded = jwtDecode(token);
    const isExpired = decoded.exp * 1000 < Date.now();
    
    if (isExpired) {
      logout();  // Clean up expired token
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Token decode error:', error);
    logout();  // Clean up invalid token
    return false;
  }
};

export const getUserRole = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return decoded?.role || null;
  } catch (error) {
    console.error('Role decode error:', error);
    return null;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  // Optional: Add redirect logic if needed
};

// New: Get full user data from token
export const getAuthUser = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      email: payload.sub,
      role: payload.role,
      organization: payload.organization // Add organization
    };
  } catch (error) {
    console.error("Error parsing token:", error);
    return null;
  }
};


export const useAuth = () => {
  const [authState, setAuthState] = useState({
    token: localStorage.getItem('token'),
    user: null,
    isAuthenticated: false
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const isExpired = decoded.exp * 1000 < Date.now();
        
        if (!isExpired) {
          setAuthState({
            token,
            user: decoded,
            isAuthenticated: true
          });
        } else {
          logout();
          setAuthState({ token: null, user: null, isAuthenticated: false });
        }
      } catch (error) {
        console.error('Token decode error:', error);
        logout();
        setAuthState({ token: null, user: null, isAuthenticated: false });
      }
    }
  }, []);

  return authState;
};