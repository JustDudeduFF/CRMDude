import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import Summary from './profile/SubscriberDetails';
import Payments from './billing/Cust_PayRecpt';
import Tickets from './tickets/TicketsTable';
import Inventory from './inventory/InventoryTable';
import Notes from './billing/DebitCreditTable';
import Remarks from './follow-ups/RemakFollowTable';
import Documents from './documents/DocumentUpload';
import { API } from '../../services/FirebaseConfig';
let mockPath = '/dashboard/subscriber', mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: mockPath, state: {} }), useNavigate: () => mockNavigate,
  Routes: () => null, Route: () => null, Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
}), { virtual: true });
jest.mock('../../services/FirebaseConfig', () => ({ API: { get: jest.fn() } }));
jest.mock('../../shared/permissions/ProtectedRoute', () => ({ children }) => <>{children}</>);
jest.mock('./profile/SubscriberPersonal', () => () => null);
jest.mock('./profile/RechargeTable', () => () => null);
jest.mock('./billing/ReceiptModify', () => () => null);
jest.mock('./billing/PaymetTable', () => () => null);
jest.mock('./tickets/TicketTable', () => () => null);
jest.mock('./tickets/NewTicket', () => () => null);
jest.mock('./tickets/ModifyTicket', () => () => null);
jest.mock('./inventory/InventorysTable', () => () => null);
jest.mock('./inventory/AddInvetory', () => () => null);
jest.mock('./inventory/InventryModify', () => () => null);
jest.mock('./billing/DebitCreditsTable', () => () => null);
jest.mock('./billing/CreateNote', () => () => null);
jest.mock('./billing/ModDCNote', () => () => null);
jest.mock('./follow-ups/RemarkFollowsTable', () => () => null);
jest.mock('./follow-ups/ModRemFollow', () => () => null);
jest.mock('./follow-ups/AddRemarkFollow', () => () => null);
jest.mock('./documents/DocumetUploadTable', () => () => null);
jest.mock('./documents/AddNewDoc', () => () => null);
beforeEach(() => {
  jest.clearAllMocks(); localStorage.setItem('susbsUserid', 'subscriber');
  API.get.mockImplementation(url => Promise.resolve({ status: 200, data: url.includes('colonys') ? [] : { result: {} } }));
});
test.each([
  [Summary, '/dashboard/subscriber', 'Summary', 'Recharge history', 'rechargeinfo'],
  [Tickets, '/dashboard/subscriber/tickets', 'Tickets', 'New ticket', 'newticket'],
  [Inventory, '/dashboard/subscriber/inventory', 'Inventory', 'Assign device', 'addproduct'],
  [Notes, '/dashboard/subscriber/dcnote', 'Debit & credit notes', 'Add credit', 'add_cnotes'],
  [Remarks, '/dashboard/subscriber/remarkfollow', 'Remarks & follow-ups', 'Add remark', 'add_remark'],
  [Documents, '/dashboard/subscriber/documents', 'Documents', 'Upload document', 'upload_doc'],
])('section %s has a consistent heading and working action link', async (Component, path, title, action, target) => {
  mockPath = path;
  await act(async () => { render(<Component/>); });
  expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: action })).toHaveAttribute('href', target);
  expect(screen.queryByAltText('Excel')).not.toBeInTheDocument();
});
test('the payment action uses the selected subscriber when opened directly', async () => {
  mockPath = '/dashboard/subscriber/paymentreceipt'; render(<Payments/>);
  expect(screen.getByRole('heading', { name: 'Payments' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Create receipt' }));
  expect(mockNavigate).toHaveBeenCalledWith('collect', { state: { userid: 'subscriber' } });
});
test('document uploads have a clear return path and no duplicate upload action', () => {
  mockPath = '/dashboard/subscriber/documents/upload_doc'; render(<Documents/>);
  expect(screen.getByRole('heading', { name: 'Upload a document' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to list' })).toHaveAttribute('href', '/dashboard/subscriber/documents');
  expect(screen.queryByRole('link', { name: 'Upload document' })).not.toBeInTheDocument();
});
