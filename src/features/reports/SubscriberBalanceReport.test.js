import { render, screen } from '@testing-library/react';
import { API } from '../../services/FirebaseConfig';
import DueDash from './DueDash';
import RenewalReport from './RenewalReport';

jest.mock('../../services/FirebaseConfig', () => ({ API: { get: jest.fn() } }));
jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }), { virtual: true });

const subscriber = { userid: 'customer-17', status: 'Active', lastrenew: 'Office' };

test.each([
  [DueDash, 'Outstanding Dues', 'dueAmount', { dueArray: [subscriber] }, 'Office'],
  [RenewalReport, 'Renewal Report', 'renewalReport', {
    renewalArray: [subscriber], renewArray: [{ ...subscriber, lastrenew: 'Renewals team' }],
  }, 'Renewals team'],
])('%p uses its report endpoint and filter records', async (Report, heading, endpoint, records, staff) => {
  API.get.mockResolvedValue({ status: 200, data: { ...records, total: { totalAmount: 123 } } });
  render(<Report />);
  expect(screen.getByText(heading)).toBeInTheDocument();
  expect(await screen.findByText(subscriber.userid)).toBeInTheDocument();
  expect(screen.getByRole('option', { name: staff })).toBeInTheDocument();
  expect(API.get).toHaveBeenCalledWith(expect.stringContaining('/reports/' + endpoint + '?'));
});
