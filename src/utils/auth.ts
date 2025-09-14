import { User } from '../types';

// Mock users for demo purposes
const MOCK_USERS: User[] = [
  { id: 1, username: 'chef_station', password: 'password123', role: 'chef_station' },
  { id: 2, username: 'rh_admin', password: 'password123', role: 'rh' },
  { id: 3, username: 'commercial', password: 'password123', role: 'commercial' },
];

export const login = (username: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    // Simulating API call
    setTimeout(() => {
      const user = MOCK_USERS.find(
        (u) => u.username === username && u.password === password
      );
      
      if (user) {
        // Store user in local storage to maintain session
        localStorage.setItem('user', JSON.stringify(user));
        resolve(user);
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 800);
  });
};

export const logout = (): void => {
  localStorage.removeItem('user');
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    return JSON.parse(userStr);
  }
  return null;
};

export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};

export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  return user !== null && user.role === role;
};