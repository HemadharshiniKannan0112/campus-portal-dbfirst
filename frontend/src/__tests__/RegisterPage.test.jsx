import { validateRegistration } from '../pages/RegisterPage';

const valid = { fullName: 'Anita Desai', dateOfBirth: '2000-05-20', designation: 'Teacher', email: 'anita@campus.edu', password: 'Secret123', confirmPassword: 'Secret123' };

describe('validateRegistration', () => {
  test('accepts a complete, valid form', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  test('flags mismatched passwords, bad email and future DOB', () => {
    const errors = validateRegistration({ ...valid, email: 'not-an-email', confirmPassword: 'x', dateOfBirth: '2999-01-01' });
    expect(Object.keys(errors).sort()).toEqual(['confirmPassword', 'dateOfBirth', 'email']);
  });

  test('rejects designations other than Student or Teacher', () => {
    expect(validateRegistration({ ...valid, designation: 'Admin' }).designation).toBeDefined();
  });
});
