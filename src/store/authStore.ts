import { toast } from 'react-toastify';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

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

// ---------------- Store ----------------
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // ---------------- State ----------------
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      signupData: {},

      // ---------- Login (unchanged) ----------
      login: async (credentials: LoginCredentials): Promise<boolean> => {
        try {
          set({ isLoading: true, error: null });
          const response = await apiService.post<{ user: User; token: string }>(
            API_ENDPOINTS.AUTH.LOGIN,
            {
              emailId: credentials.email,
              password: credentials.password,
            }
          );

          if (response.success && response.data) {
            const { user, token } = response.data;
            localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, token);

            set({
              user,
              token,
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
          set({
            isLoading: false,
            error: error.message ?? 'Login failed',
          });
          return false;
        }
      },

      // ---------- Verify Email ----------
      verifyEmail: async email => {
        try {
          set({ isLoading: true, error: null });
          const response = await apiService.post<{ exists: boolean }>(
            API_ENDPOINTS.AUTH.VERIFY_EMAIL,
            { emailId: email }
          );

          if (response.data?.exists) {
            return false;
          }
          return true;
        } catch (err: any) {
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      // ---------- Forgot Password ----------
      sendForgotPasswordEmail: async (email: string) => {
        try {
          set({ isLoading: true, error: null });
          const response = await apiService.post<{ meta: { message: string } }>(
            API_ENDPOINTS.AUTH.FORGOT,
            { emailId: email }
          );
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
          const response = await apiService.post<{ meta: { message: string } }>(
            API_ENDPOINTS.AUTH.RESET,
            { token, newPassword: password }
          );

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
            toast.error(
              'Missing required signup details. Please fill all fields.'
            );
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

          if (response.success) {
            const { user, token } = response.data;

            localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, token);
            set({
              user,
              token,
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
        localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
        localStorage.removeItem('auth-storage');

        // 👇 Clear logo cache
        const { resetWorkspaceLogo } = useWorkspaceStore.getState();
        resetWorkspaceLogo();

        set({
          user: null,
          token: null,
          isAuthenticated: false,
          signupData: {},
        });

        toast.info('Logged out');
      },

      // ---------- Update Profile ----------
      updateProfile: async data => {
        try {
          set({ isLoading: true });
          const response = await apiService.put<{ user: User }>(
            API_ENDPOINTS.USER.UPDATE,
            data
          );

          if (response.success && response.data) {
            set({ user: response.data.user, isLoading: false });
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
            set({ user: response.data.user, isLoading: false });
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
      setLoading: loading => set({ isLoading: loading }),
      setData: newData =>
        set(state => ({ signupData: { ...state.signupData, ...newData } })),
      reset: () => set({ signupData: {}, error: null, isLoading: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        signupData: state.signupData,
      }),
    }
  )
);
