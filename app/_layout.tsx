import { Slot, useRouter, useSegments } from 'expo-router';
import { useEffect, createContext, useContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Domain} from "./pages/domain"
interface AuthContextType {
  user: any;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<boolean>;
  isLoading: boolean;
  token: string | null;
  email: string | null;
  count: number | null;
  getUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const API_URL = "https://econex.kongu.edu"; // change to your backend

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [count, setCount] = useState<number | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      const storedToken = await AsyncStorage.getItem('token');
      const storedEmail = await AsyncStorage.getItem('email');
      const storedCount = await AsyncStorage.getItem('count');

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
        if (storedEmail) setEmail(JSON.parse(storedEmail));
        if (storedCount) setCount(JSON.parse(storedCount));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) return false;

      const data = await response.json();

      await AsyncStorage.setItem('user', JSON.stringify({ username: data.username }));
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('email', JSON.stringify(data.email));
      await AsyncStorage.setItem('count', JSON.stringify(data.count));

      setUser({ username: data.username });
      setToken(data.token);
      setEmail(data.email);
      setCount(data.count);

      return true;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const getUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/get_users/`);
      const allUsers = await response.json();

      // assuming API returns { email: "...", count: N }
      await AsyncStorage.setItem('email', JSON.stringify(allUsers.email));
      await AsyncStorage.setItem('count', JSON.stringify(allUsers.count));

      setEmail(allUsers.email);
      setCount(allUsers.count);
    } catch (error) {
      console.error("Get users error:", error);
    }
  };

  const signup = async (username: string, email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/signup/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      if (!response.ok) return false;

      const data = await response.json();

      await AsyncStorage.setItem('user', JSON.stringify({ username: data.username }));
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('email', JSON.stringify(data.email));
      await AsyncStorage.setItem('count', JSON.stringify(data.count));

      setUser({ username: data.username });
      setToken(data.token);
      setEmail(data.email);
      setCount(data.count);

      return true;
    } catch (error) {
      console.error("Signup error:", error);
      return false;
    }
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['user', 'token', 'email', 'count']);
    setUser(null);
    setToken(null);
    setEmail(null);
    setCount(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, signup, logout, isLoading, token, email, count, getUsers }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const InitialLayout = () => {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inTabsGroup = segments[0] === '(tabs)';

    if (user && !inTabsGroup) router.replace('/(tabs)');
    else if (!user) router.replace('/pages/login');
  }, [user, isLoading]);

  if (isLoading) return null; // or show splash screen

  return <Slot />;
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <InitialLayout />
    </AuthProvider>
  );
}
