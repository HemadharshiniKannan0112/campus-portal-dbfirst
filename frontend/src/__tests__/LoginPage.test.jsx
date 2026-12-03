import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import { renderWithProviders, axiosError, teacher } from './testUtils';

function renderLogin(login) {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
    </Routes>,
    { route: '/login', auth: { login } }
  );
}

describe('LoginPage', () => {
  test('signs in and navigates to the dashboard on success', async () => {
    const login = jest.fn().mockResolvedValue(teacher);
    renderLogin(login);

    await userEvent.type(screen.getByLabelText('Email address'), 'teacher@campus.edu');
    await userEvent.type(screen.getByLabelText('Password'), 'Teacher@123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(login).toHaveBeenCalledWith('teacher@campus.edu', 'Teacher@123');
    expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
  });

  test('shows the server message when credentials are wrong', async () => {
    const login = jest.fn().mockRejectedValue(axiosError(401, { title: 'Unauthorized', detail: 'Invalid email or password.' }));
    renderLogin(login);

    await userEvent.type(screen.getByLabelText('Email address'), 'teacher@campus.edu');
    await userEvent.type(screen.getByLabelText('Password'), 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
  });

  test('validates empty fields without calling the API', async () => {
    const login = jest.fn();
    renderLogin(login);

    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your email and password.');
    expect(login).not.toHaveBeenCalled();
  });
});
