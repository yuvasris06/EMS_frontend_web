import { jwtDecode } from 'jwt-decode';
import { toast } from 'react-toastify';
import { create } from 'zustand';

import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { ROLE_MAP } from '../constants/roles';
import { apiService } from '../services/api';
import { useWorkspaceStore } from '../store/workspaceLogo';

// ---------------- Types ----------------
export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DecodedToken {
  userId: string;
  workspaceId: string;
  roleId: number;
  roleName: string;
  iat: number;
  exp: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  name: string;
  workspaceName: string;
  role: string;
  workspaceLogo?: string;
  departments?: number[];
  designations?: number[];
  shifts?: {
    name: string;
    startTime: string;
    endTime: string;
    description?: string;
  }[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  decodedToken: DecodedToken | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  signupData: Partial<SignupPayload>;
}

interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  verifyEmail: (email: string) => Promise<boolean>;
  completeSignup: () => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  fetchProfile: () => Promise<void>;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
  setData: (data: Partial<SignupPayload>) => void;
  reset: () => void;
  sendForgotPasswordEmail: (email: string) => Promise<boolean>;
  resetPassword: (password: string, token: string) => Promise<boolean>;
}

type AuthStore = AuthState & AuthActions;

// ---------------- Utility Functions ----------------
const storeTokenData = (token: string, decoded: DecodedToken): void => {
  localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, token);
  localStorage.setItem('userId', decoded.userId);
  localStorage.setItem('workspaceId', decoded.workspaceId);
};

const clearTokenData = (): void => {
  localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
  localStorage.removeItem('userId');
  localStorage.removeItem('workspaceId');
  localStorage.removeItem('user');
};

// ---------------- Safe LocalStorage Initialization ----------------
let initialUser: User | null = null;
let initialToken: string | null = null;
let initialDecoded: DecodedToken | null = null;

try {
  const userStr = localStorage.getItem('user');
  if (userStr) initialUser = JSON.parse(userStr);

  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  if (token) {
    initialToken = token;
    try {
      initialDecoded = jwtDecode<DecodedToken>(token);
    } catch (err) {
      console.error('❌ Invalid token in localStorage', err);
      // Keep token to allow session persistence; decoded details may be unavailable
      initialDecoded = null;
    }
  }
} catch (err) {
  console.error('❌ Failed to parse localStorage user', err);
  localStorage.removeItem('user');
}

// ---------------- Store ----------------
export const useAuthStore = create<AuthStore>((set, get) => ({
  // ---------------- State ----------------
  user: initialUser,
  token: initialToken,
  decodedToken: initialDecoded,
  isAuthenticated: !!initialToken,
  isLoading: false,
  error: null,
  signupData: {},

  // ---------- Login ----------
  login: async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      set({ isLoading: true, error: null });
      const response = await apiService.post<{ user: User; token: string }>(
        API_ENDPOINTS.AUTH.LOGIN,
        { emailId: credentials.email, password: credentials.password }
      );

      if (response.success && response.data) {
        const { user, token } = response.data;
        let decodedToken: DecodedToken | null = null;
        try {
          decodedToken = jwtDecode<DecodedToken>(token);
          storeTokenData(token, decodedToken);
        } catch (err) {
          console.error('❌ Failed to decode token', err);
          toast.error('Invalid token received from server');
          set({ isLoading: false });
          return false;
        }

        localStorage.setItem('user', JSON.stringify(user));

        set({
          user,
          token,
          decodedToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        toast.success('Login successful!');
        return true;
      }

      set({ isLoading: false, error: 'Login failed' });
      return false;
    } catch (error: any) {
      set({ isLoading: false, error: error.message ?? 'Login failed' });
      return false;
    }
  },

  // ---------- Verify Email ----------
  verifyEmail: async (email: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await apiService.post<{ message: string }>(
        API_ENDPOINTS.AUTH.VERIFY_EMAIL,
        { emailId: email }
      );
      
      // If status is 409 (CONFLICT), email already exists - return false (not available)
      // If status is 200 (OK), email doesn't exist - return true (available)
      if (response.status === 409) {
        return false; // Email exists, not available
      }
      
      return response.success && response.status === 200; // Email available
    } catch {
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ---------- Forgot Password ----------
  sendForgotPasswordEmail: async (email: string) => {
    try {
      set({ isLoading: true, error: null });
      await apiService.post(API_ENDPOINTS.AUTH.FORGOT, { emailId: email });
      return true;
    } catch (err: any) {
      toast.error(err.message || 'Failed to send reset link');
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ---------- Reset Password ----------
  resetPassword: async (password: string, token: string) => {
    try {
      set({ isLoading: true, error: null });
      await apiService.post(API_ENDPOINTS.AUTH.RESET, {
        token,
        newPassword: password,
      });
      return true;
    } catch (err: any) {
      toast.error(err.message || 'Failed to reset password');
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ---------- Complete Signup ----------
  completeSignup: async () => {
    set({ isLoading: true });
    try {
      const { signupData } = get();
      if (
        !signupData.email ||
        !signupData.workspaceName ||
        !signupData.name ||
        !signupData.password ||
        !signupData.departments?.length ||
        !signupData.designations?.length ||
        !signupData.shifts?.length
      ) {
        toast.error('Missing required signup details. Please fill all fields.');
        set({ isLoading: false });
        return false;
      }

      const payload = {
        emailId: signupData.email,
        workspaceName: signupData.workspaceName,
        adminName: signupData.name,
        password: signupData.password,
        role: ROLE_MAP[signupData.role as keyof typeof ROLE_MAP],
        workspaceLogo: signupData.workspaceLogo ?? '',
        departments: (signupData.departments ?? []).map(Number),
        designations: (signupData.designations ?? []).map(Number),
        shifts: (signupData.shifts ?? []).map(s => ({
          name: s.name,
          description: s.description ?? '',
          startTime: s.startTime,
          endTime: s.endTime,
        })),
      };

      const response = await apiService.post<{ user: User; token: string }>(
        API_ENDPOINTS.AUTH.SIGNUP,
        payload
      );

      if (response.success && response.data) {
        const { user, token } = response.data;
        let decodedToken: DecodedToken | null = null;
        try {
          decodedToken = jwtDecode<DecodedToken>(token);
          storeTokenData(token, decodedToken);
        } catch (err) {
          console.error('❌ Failed to decode token', err);
          toast.error('Invalid token received from server');
          set({ isLoading: false });
          return false;
        }

        localStorage.setItem('user', JSON.stringify(user));

        set({
          user,
          token,
          decodedToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        get().reset();
        toast.success('Signup successful!');
        return true;
      }

      toast.error(response.message ?? 'Signup failed');
      return false;
    } catch (err: any) {
      toast.error(err.message ?? 'Signup failed');
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ---------- Logout ----------
  logout: () => {
    clearTokenData();
    const { resetWorkspaceLogo } = useWorkspaceStore.getState();
    resetWorkspaceLogo();
    set({
      user: null,
      token: null,
      decodedToken: null,
      isAuthenticated: false,
      signupData: {},
    });
    toast.info('Logged out');
  },

  // ---------- Update Profile ----------
  updateProfile: async (data: Partial<User>) => {
    try {
      set({ isLoading: true });
      const response = await apiService.put<{ user: User }>(
        API_ENDPOINTS.USER.UPDATE,
        data
      );
      if (response.success && response.data) {
        const user = response.data.user;
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, isLoading: false });
        toast.success('Profile updated');
        return true;
      }
      toast.error(response.message ?? 'Update failed');
      return false;
    } catch (err: any) {
      toast.error(err.message ?? 'Update failed');
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ---------- Fetch Profile ----------
  fetchProfile: async () => {
    try {
      set({ isLoading: true });
      const response = await apiService.get<{ user: User }>(
        API_ENDPOINTS.USER.PROFILE
      );
      if (response.success && response.data) {
        const user = response.data.user;
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, isLoading: false });
      } else {
        toast.error('Failed to load profile');
      }
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to load profile');
    } finally {
      set({ isLoading: false });
    }
  },

  // ---------- Helpers ----------
  clearError: () => set({ error: null }),
  setLoading: (loading: boolean) => set({ isLoading: loading }),
  setData: (newData: Partial<SignupPayload>) =>
    set(state => ({ signupData: { ...state.signupData, ...newData } })),
  reset: () => set({ signupData: {}, error: null, isLoading: false }),
}));
