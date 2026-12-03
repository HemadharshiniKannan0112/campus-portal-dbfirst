import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { renderWithProviders, student } from './testUtils';

test('Sign out clears the session and returns to the login page', async () => {
  const logout = jest.fn();
  renderWithProviders(
    <Routes>
      <Route path="/courses" element={<Navbar />} />
      <Route path="/login" element={<p>Login page</p>} />
    </Routes>,
    { user: student, route: '/courses', auth: { logout } }
  );

  expect(screen.getByText('Arjun Kumar')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));

  expect(logout).toHaveBeenCalled();
  expect(await screen.findByText('Login page')).toBeInTheDocument();
});
