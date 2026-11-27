import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { toast } from 'react-toastify';
import AppToasts from './AppToasts';

test('toasts enter on the right, run for two seconds, pause on hover, and ignore clicks', async () => {
  const { container } = render(<AppToasts />);
  act(() => { toast.success('Changes saved'); });
  const alert = await screen.findByText('Changes saved');
  const notification = alert.closest('.Toastify__toast');
  expect(notification.parentElement).toHaveClass('Toastify__toast-container--top-right');
  expect(notification.className).toContain('Toastify__slide-enter--top-right');

  fireEvent.animationEnd(notification);
  const progress = container.querySelector('.Toastify__progress-bar');
  expect(progress.style.animationDuration).toBe('2000ms');
  await waitFor(() => expect(progress.style.animationPlayState).toBe('running'));

  fireEvent.mouseEnter(notification);
  await waitFor(() => expect(progress.style.animationPlayState).toBe('paused'));
  fireEvent.mouseLeave(notification);
  await waitFor(() => expect(progress.style.animationPlayState).toBe('running'));

  fireEvent.click(notification);
  expect(screen.getByText('Changes saved')).toBeInTheDocument();
  expect(notification).not.toHaveClass('Toastify__slide-exit--top-right');
});
