import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from './Login';
import { API } from '../../services/FirebaseConfig';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }), { virtual: true });
jest.mock('../../services/FirebaseConfig', () => ({ API: { post: jest.fn() } }));
jest.mock('./Animationlogin', () => () => <div data-testid="background-animation" />);

beforeEach(() => { localStorage.clear(); jest.clearAllMocks(); });

test('the redesigned form submits credentials and preserves login session setup', async () => {
  API.post.mockResolvedValue({
    status: 200,
    data: { token: 'session-token', user: { id: 'employee-1', name: 'Asha', role: 'Admin', partnerId: 'partner-1' } },
  });
  render(<Login />);
  expect(screen.getByTestId('background-animation')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Contact number'), { target: { value: '9876543210' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Sign in' }).closest('form'));
  await waitFor(() => expect(API.post).toHaveBeenCalledWith('/auth/login', { phone: '9876543210', password: 'test-password' }));
  await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'));
  expect(localStorage.getItem('token')).toBe('session-token');
  expect(localStorage.getItem('contact')).toBe('9876543210');
  expect(localStorage.getItem('empid')).toBe('employee-1');
  expect(localStorage.getItem('Name')).toBe('Asha');
  expect(localStorage.getItem('Designation')).toBe('Admin');
  expect(localStorage.getItem('partnerId')).toBe('partner-1');
});
