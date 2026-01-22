import { PASSWORD_CONFIG } from './employeeConstants';

/**
 * Generate a cryptographically secure password
 */
export function generateStrongPassword(): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*!';
  const array = new Uint32Array(PASSWORD_CONFIG.LENGTH);
  crypto.getRandomValues(array);

  let result = PASSWORD_CONFIG.PREFIX;
  for (let i = 0; i < PASSWORD_CONFIG.LENGTH; i++) {
    result += chars[array[i] % chars.length];
  }
  result += PASSWORD_CONFIG.SUFFIX;

  return result;
}
