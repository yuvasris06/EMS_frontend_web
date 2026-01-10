/**
 * Logger utility for environment-aware logging
 * Only logs in development mode, except errors which are always logged
 */

const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Sanitizes sensitive data from log arguments
 */
const sanitize = (args: any[]): any[] => {
  return args.map(arg => {
    if (typeof arg === 'string') {
      // Remove potential sensitive data patterns
      return arg.replace(/Bearer\s+[\w-]+/gi, 'Bearer [REDACTED]');
    }
    if (typeof arg === 'object' && arg !== null) {
      // Remove sensitive fields from objects
      const sanitized = { ...arg };
      delete sanitized.token;
      delete sanitized.password;
      delete sanitized.authorization;
      return sanitized;
    }
    return arg;
  });
};

export const logger = {
  log: (...args: any[]) => {
    if (isDevelopment) {
      console.log(...args);
    }
  },
  warn: (...args: any[]) => {
    if (isDevelopment) {
      console.warn(...args);
    }
  },
  error: (...args: any[]) => {
    // Always log errors, even in production (but sanitize sensitive data)
    const sanitizedArgs = sanitize(args);
    console.error(...sanitizedArgs);
  },
  debug: (...args: any[]) => {
    if (isDevelopment) {
      console.debug(...args);
    }
  },
};
