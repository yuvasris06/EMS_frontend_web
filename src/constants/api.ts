export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_BASE_URL ?? 'https://api.example.com',
  TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT ?? '30000'),
  RETRY_ATTEMPTS: parseInt(process.env.REACT_APP_API_RETRY_ATTEMPTS ?? '3'),
  RETRY_DELAY: parseInt(process.env.REACT_APP_API_RETRY_DELAY ?? '1000'),
};

export const APP_CONFIG = {
  NAME: process.env.REACT_APP_APP_NAME ?? 'React Boilerplate',
  VERSION: process.env.REACT_APP_VERSION ?? '1.0.0',
  DEBUG_MODE: process.env.REACT_APP_ENABLE_DEBUG_MODE === 'true',
  ENABLE_ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
};

export const AUTH_CONFIG = {
  TOKEN_KEY: process.env.REACT_APP_AUTH_TOKEN_KEY ?? 'authToken',
  REFRESH_TOKEN_KEY: process.env.REACT_APP_REFRESH_TOKEN_KEY ?? 'refreshToken',
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/auth/logIn',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    REGISTER: '/auth/register',
    VERIFY_EMAIL: '/api/v1/auth/verifyEmail',
    SIGNUP: '/api/v1/auth/signUp',
    FORGOT: '/api/v1/auth/forgot',
    RESET: '/api/v1/auth/reset',
  },
  UPLOADS: {
    WORKSPACE_LOGO: '/api/v1/upload/workspace-logo',
  },

  WORKSPACE: {
    GET_LOGO: '/api/v1/workspace/getLogo',
    DEPARTMENTS: '/api/v1/workspace/departments',
    DESIGNATIONS: '/api/v1/workspace/designations',
  },

  UPLOAD: {
    FILE_UPLOAD: '/api/v1/uploadFile/upload',
  },
  MASTER_DATA: {
    DEPARTMENTS: '/api/v1/department/',
    DESIGNATIONS: '/api/v1/designation/',
    ROLES: '/api/v1/masteuserrole/list',
    GENDERS: '/api/v1/mastergender/list',
    SHIFTS: '/api/v1/workspaceshift/get',
  },

  EMPLOYEES: {
    LIST: '/api/v1/employees/list',
    CREATE: '/api/v1/employees/create',
    VIEW: (id: string | number): string => `/api/v1/employees/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/employees/${id}`,
    DELETE: (id: string | number): string => `/api/v1/employees/${id}`,
  },

  ASSETS: {
    LIST: '/api/v1/assets/list',
    CREATE: '/api/v1/assets/create',
    VIEW: (id: string | number): string => `/api/v1/assets/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/assets/${id}`,
    DELETE: (id: string | number): string => `/api/v1/assets/${id}`,
  },

  ANNOUNCEMENTS: {
    LIST: '/api/v1/announcements/list',
    CREATE: '/api/v1/announcements/create',
    VIEW: (id: string | number): string => `/api/v1/announcements/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/announcements/${id}`,
    DELETE: (id: string | number): string => `/api/v1/announcements/${id}`,
  },

  

  PROJECTS: {
    LIST: '/api/v1/projects/list',
    CREATE: '/api/v1/projects/create',
    VIEW: (id: string | number): string => `/api/v1/projects/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/projects/${id}`,
    DELETE: (id: string | number): string => `/api/v1/projects/${id}`,
  },

  USER: {
    PROFILE: '/user/profile',
    UPDATE: '/user/update',
    LIST: '/api/v1/users/list', // List all users from auth.users
  },
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;
