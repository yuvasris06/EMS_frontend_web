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
    GET_LOGO: '/api/v1/private/workspace/getLogo',
    DEPARTMENTS: '/api/v1/private/workspace/departments',
    DESIGNATIONS: '/api/v1/private/workspace/designations',
    AVAILABLE_DEPARTMENTS: '/api/v1/private/workspace/departments/available',
    ADD_DEPARTMENT: '/api/v1/private/workspace/departments',
    REMOVE_DEPARTMENT: (id: string): string =>
      `/api/v1/private/workspace/departments/${id}`,
    ADD_DESIGNATION: '/api/v1/private/workspace/designations',
    REMOVE_DESIGNATION: (id: string): string =>
      `/api/v1/private/workspace/designations/${id}`,
  },

  SETTINGS: {
    DEPARTMENT: {
      LIST: '/api/v1/private/settings/department/list',
      CREATE: '/api/v1/private/settings/department/create',
      DELETE: (id: string): string =>
        `/api/v1/private/settings/department/${id}`,
    },
    DESIGNATION: {
      LIST: '/api/v1/private/settings/designation/list',
      CREATE: '/api/v1/private/settings/designation/create',
      DELETE: (id: string): string =>
        `/api/v1/private/settings/designation/${id}`,
    },
  },

  UPLOAD: {
    FILE_UPLOAD: '/api/v1/private/uploadFile/upload',
  },
  MASTER_DATA: {
    DEPARTMENTS: '/api/v1/department/',
    DESIGNATIONS: '/api/v1/designation/',
    ROLES: '/api/v1/private/masteuserrole/list',
    GENDERS: '/api/v1/private/mastergender/list',
    SHIFTS: '/api/v1/private/workspaceshift/get',
    CURRENCIES: '/api/v1/private/mastercurrency/list',
    PROJECT_STATUSES: '/api/v1/private/masterprojectstatus/list',
    PROJECT_PRIORITIES: '/api/v1/private/masterprojectpriority/list',
    TASK_STATUSES: '/api/v1/private/mastertaskstatus/list',
  },
  PROJECT_TEAM: {
    MEMBERS: '/api/v1/private/projectteammember/list',
    HEADS: '/api/v1/private/projectteamhead/list',
    MANAGERS: '/api/v1/private/projectmanager/list',
  },

  EMPLOYEES: {
    LIST: '/api/v1/private/employees/list',
    CREATE: '/api/v1/private/employees/create',
    VIEW: (id: string | number): string => `/api/v1/private/employees/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/private/employees/${id}`,
    DELETE: (id: string | number): string => `/api/v1/private/employees/${id}`,
    BASIC_INFO: '/api/v1/private/employees/basic-info',
  },

  ASSETS: {
    LIST: '/api/v1/private/assets/list',
    CREATE: '/api/v1/private/assets/create',
    VIEW: (id: string | number): string => `/api/v1/private/assets/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/private/assets/${id}`,
    DELETE: (id: string | number): string => `/api/v1/private/assets/${id}`,
  },

  ANNOUNCEMENTS: {
    LIST: '/api/v1/private/announcements/list',
    CREATE: '/api/v1/private/announcements/create',
    VIEW: (id: string | number): string =>
      `/api/v1/private/announcements/${id}`,
    UPDATE: (id: string | number): string =>
      `/api/v1/private/announcements/${id}`,
    DELETE: (id: string | number): string =>
      `/api/v1/private/announcements/${id}`,
  },

  PROJECTS: {
    LIST: '/api/v1/private/projects/list',
    CREATE: '/api/v1/private/projects/create',
    VIEW: (id: string | number): string => `/api/v1/private/projects/${id}`,
    UPDATE: (id: string | number): string => `/api/v1/private/projects/${id}`,
    DELETE: (id: string | number): string => `/api/v1/private/projects/${id}`,
  },

  USER: {
    PROFILE: '/user/profile',
    UPDATE: '/user/update',
    LIST: '/api/v1/private/users/list', // List all users from auth.users
  },

  ORG_UNITS: {
    LIST: '/api/v1/private/orgunits/list',
    VIEW: (id: string | number): string => `/api/v1/private/orgunits/${id}`,
    CREATE: '/api/v1/private/orgunits/create',
    UPDATE: (id: string | number): string => `/api/v1/private/orgunits/${id}`,
    TREE: '/api/v1/private/orgunits/tree',
    ADD_EMPLOYEE: '/api/v1/private/orgunits/add-employee',
    REMOVE_EMPLOYEE: (employeeId: string | number): string =>
      `/api/v1/private/orgunits/employee/${employeeId}`,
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
