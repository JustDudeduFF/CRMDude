import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NewUserAdd from './NewUserAdd';
import { API } from '../../services/FirebaseConfig';

jest.mock('../../services/FirebaseConfig', () => ({ API: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../shared/permissions/PermissionProvider', () => ({ usePermissions: () => ({ hasPermission: () => true }) }));
jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn(), useSearchParams: () => [new URLSearchParams()] }), { virtual: true });
jest.mock('react-loader-spinner', () => ({ ProgressBar: () => null }));

test('requires completed customer details, preserves inputs across steps, and only offers creation on the final step', async () => {
  API.get.mockImplementation(url => Promise.resolve({
    status: 200,
    data: url.includes('broadbandplan') ? { plans: {} } : url.includes('colonys') ? [{ name: 'Central', undercompany: 'Test Company' }] : [],
  }));
  const { container } = render(<NewUserAdd />);
  await waitFor(() => expect(API.get).toHaveBeenCalledTimes(4));
  const field = label => screen.getByText(label).parentElement.querySelector('input, select, textarea');
  expect(screen.getByRole('heading', { name: 'Customer details' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Create customer/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('heading', { name: 'Customer details' })).toBeInTheDocument();

  fireEvent.change(field('Full Name *'), { target: { value: 'Asha Kumar' } });
  fireEvent.change(field('Username *'), { target: { value: 'asha001' } });
  fireEvent.change(field('Mobile No. *'), { target: { value: '9876543210' } });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('heading', { name: 'Installation address' })).toBeInTheDocument();
  fireEvent.change(field('Colony Name *'), { target: { value: 'Central' } });
  fireEvent.change(field('Installation Address *'), { target: { value: '24 Lake Road' } });
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(field('Username *')).toHaveValue('asha001');
  expect(field('Full Name *')).toHaveValue('Asha Kumar');
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(field('Installation Address *')).toHaveValue('24 Lake Road');

  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.change(field('Connection Type *'), { target: { value: 'FTTH' } });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('heading', { name: 'Documents' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Create customer/ })).toBeInTheDocument();
  expect(container.querySelectorAll('section:not([hidden])')).toHaveLength(1);
  expect(API.post).not.toHaveBeenCalled();
});
