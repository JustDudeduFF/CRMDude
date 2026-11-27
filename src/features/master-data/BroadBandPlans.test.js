import { render, screen, fireEvent } from '@testing-library/react';
import BroadBandPlans from './BroadBandPlans';
import { API } from '../../services/FirebaseConfig';

jest.mock('../../services/FirebaseConfig', () => ({ API: { get: jest.fn() } }));
jest.mock('../../shared/permissions/PermissionProvider', () => ({ usePermissions: () => ({ hasPermission: () => true }) }));

test('the New Plan dialog carries its own theme outside the page container', async () => {
  API.get.mockResolvedValue({ status: 200, data: [] });
  const { container } = render(<BroadBandPlans />);
  fireEvent.click(screen.getByRole('button', { name: /create new plan/i }));
  const dialog = await screen.findByRole('dialog', { name: 'Configuration - New Plan' });
  expect(dialog).toHaveClass('plan-configuration-modal');
  expect(container.contains(dialog)).toBe(false);
  expect(screen.getByRole('button', { name: 'Save Plan' })).toBeInTheDocument();
});
