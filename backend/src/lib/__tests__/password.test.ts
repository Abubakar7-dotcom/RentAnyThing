import { validatePassword, getPasswordErrors, hashPassword, verifyPassword } from '../password';

describe('Password Utilities', () => {
  describe('validatePassword', () => {
    it('should accept valid passwords', () => {
      expect(validatePassword('Test123!')).toBe(true);
      expect(validatePassword('SecurePass456@')).toBe(true);
      expect(validatePassword('MyPassword789#')).toBe(true);
    });

    it('should reject passwords without uppercase', () => {
      expect(validatePassword('test123!')).toBe(false);
    });

    it('should reject passwords without lowercase', () => {
      expect(validatePassword('TEST123!')).toBe(false);
    });

    it('should reject passwords without numbers', () => {
      expect(validatePassword('TestPass!')).toBe(false);
    });

    it('should reject passwords without special characters', () => {
      expect(validatePassword('TestPass123')).toBe(false);
    });

    it('should reject passwords shorter than 8 characters', () => {
      expect(validatePassword('Test12!')).toBe(false);
    });

    it('should reject empty or null passwords', () => {
      expect(validatePassword('')).toBe(false);
      expect(validatePassword(null as any)).toBe(false);
      expect(validatePassword(undefined as any)).toBe(false);
    });
  });

  describe('getPasswordErrors', () => {
    it('should return no errors for valid password', () => {
      const errors = getPasswordErrors('Test123!');
      expect(errors).toHaveLength(0);
    });

    it('should return error for missing uppercase', () => {
      const errors = getPasswordErrors('test123!');
      expect(errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should return error for missing lowercase', () => {
      const errors = getPasswordErrors('TEST123!');
      expect(errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should return error for missing number', () => {
      const errors = getPasswordErrors('TestPass!');
      expect(errors).toContain('Password must contain at least one number');
    });

    it('should return error for missing special character', () => {
      const errors = getPasswordErrors('TestPass123');
      expect(errors).toContain('Password must contain at least one special character (!@#$%^&*)');
    });

    it('should return error for too short password', () => {
      const errors = getPasswordErrors('Test12!');
      expect(errors).toContain('Password must be at least 8 characters long');
    });

    it('should return multiple errors for invalid password', () => {
      const errors = getPasswordErrors('test');
      expect(errors.length).toBeGreaterThan(1);
    });
  });

  describe('hashPassword', () => {
    it('should hash a password', async () => {
      const password = 'Test123!';
      const hash = await hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(20);
    });

    it('should produce different hashes for the same password', async () => {
      const password = 'Test123!';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });

    it('should throw error for empty password', async () => {
      await expect(hashPassword('')).rejects.toThrow();
    });

    it('should throw error for null password', async () => {
      await expect(hashPassword(null as any)).rejects.toThrow();
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const password = 'Test123!';
      const hash = await hashPassword(password);
      const isMatch = await verifyPassword(password, hash);

      expect(isMatch).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'Test123!';
      const hash = await hashPassword(password);
      const isMatch = await verifyPassword('WrongPass123!', hash);

      expect(isMatch).toBe(false);
    });

    it('should return false for empty password', async () => {
      const hash = await hashPassword('Test123!');
      const isMatch = await verifyPassword('', hash);

      expect(isMatch).toBe(false);
    });

    it('should return false for empty hash', async () => {
      const isMatch = await verifyPassword('Test123!', '');

      expect(isMatch).toBe(false);
    });
  });
});
