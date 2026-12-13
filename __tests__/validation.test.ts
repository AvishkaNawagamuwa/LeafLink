import {loginSchema, registerSchema} from '../src/features/auth/validation';

const validRegistration = {
  firstName: 'Emily',
  lastName: 'Johnson',
  username: 'emily.reader',
  email: 'emily@example.com',
  password: 'secret123',
  confirmPassword: 'secret123',
};

describe('login validation', () => {
  test('accepts valid DummyJSON-style credentials', () => {
    expect(
      loginSchema.safeParse({username: 'emilys', password: 'emilyspass'})
        .success,
    ).toBe(true);
  });

  test('rejects short usernames and passwords with clear messages', () => {
    const result = loginSchema.safeParse({username: 'a', password: '123'});
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map(issue => issue.message);
      expect(messages).toContain(
        'Enter a valid username (at least 3 characters)',
      );
      expect(messages).toContain('Password must be at least 6 characters');
    }
  });

  test('trims whitespace-only usernames so they fail validation', () => {
    expect(
      loginSchema.safeParse({username: '    ', password: 'emilyspass'}).success,
    ).toBe(false);
  });
});

describe('registration validation', () => {
  test('accepts a complete, consistent registration form', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  test('flags mismatched passwords on the confirmPassword field', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: 'different1',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find(
        i => i.path[0] === 'confirmPassword',
      );
      expect(issue?.message).toBe('Passwords do not match');
    }
  });

  test('rejects invalid email addresses and usernames with spaces', () => {
    const badEmail = registerSchema.safeParse({
      ...validRegistration,
      email: 'not-an-email',
    });
    const badUsername = registerSchema.safeParse({
      ...validRegistration,
      username: 'emily reader',
    });
    expect(badEmail.success).toBe(false);
    expect(badUsername.success).toBe(false);
  });
});
