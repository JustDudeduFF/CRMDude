import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DashSecDiv from './DashSecDiv';
import { API } from '../../services/FirebaseConfig';
import { exportWorkbook } from '../../shared/exportWorkbook';

jest.mock('../../services/FirebaseConfig', () => ({ API: { get: jest.fn() } }));
jest.mock('../../shared/exportWorkbook', () => ({ exportWorkbook: jest.fn() }));

test('changes the reporting year and exports the selected month using the existing API', async () => {
  const currentYear = new Date().getFullYear();
  const rows = [{ name: 'Customer A' }];
  API.get.mockImplementation(url => Promise.resolve({
    data: url.includes('monthly-installations') ? rows : {
      revenueCount: [{ name: 'Employee A', monthlyData: { Jan: 1200 }, total: 1200 }],
      installationTrend: { Jan: 2, Feb: 0 },
      ticketNature: { Connectivity: 3 },
    },
  }));
  localStorage.setItem('partnerId', 'partner-a');
  render(<DashSecDiv />);
  expect(await screen.findByText('Employee A')).toBeInTheDocument();
  expect(screen.getByText('Connectivity')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: `Export installations for Feb ${currentYear}` })).toBeDisabled();

  fireEvent.change(screen.getByLabelText('Year'), { target: { value: String(currentYear - 1) } });
  await waitFor(() => expect(API.get).toHaveBeenCalledWith(`/dashboard-data/second-div?partnerId=partner-a&year=${currentYear - 1}`));
  const download = await screen.findByRole('button', { name: `Export installations for Jan ${currentYear - 1}` });
  fireEvent.click(download);
  await waitFor(() => expect(exportWorkbook).toHaveBeenCalledWith(rows, `Jan-${currentYear - 1}`, `Jan-${currentYear - 1}-installations.xlsx`));
  expect(API.get).toHaveBeenCalledWith(`/dashboard-data/second-div/monthly-installations?month=Jan&year=${currentYear - 1}`);
  localStorage.removeItem('partnerId');
});
