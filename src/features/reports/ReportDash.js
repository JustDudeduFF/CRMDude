import React from 'react';
import { Link } from 'react-router-dom';
import { FaTicketAlt, FaMoneyBillWave, FaChartLine, FaUserClock, FaHistory } from 'react-icons/fa';
import './ReportDash.css';

const reports = [
  { path: 'tickets', title: 'Tickets', description: 'Review support requests and ticket status.', icon: FaTicketAlt },
  { path: 'dueamount', title: 'Outstanding dues', description: 'Review customer balances and outstanding payments.', icon: FaMoneyBillWave },
  { path: 'revenue', title: 'Payment revenue', description: 'Explore collections by date and payment method.', icon: FaChartLine },
  { path: 'expired', title: 'Expired customers', description: 'Review expired subscriptions and follow-up details.', icon: FaUserClock },
  { path: 'renews', title: 'Renewals', description: 'Review renewed subscriptions for your selected period.', icon: FaHistory },
];

export default function ReportDash() {
  return <section className="report-overview" aria-label="Available reports">
    <h2>Explore your reports</h2>
    <p>Choose a report to filter records and export the results.</p>
    <div className="report-overview-grid">
      {reports.map(({ path, title, description, icon: Icon }) =>
        <Link key={path} to={path}><span className="report-overview-icon"><Icon /></span><h3>{title}</h3><p>{description}</p><span className="report-open">View report →</span></Link>
      )}
    </div>
  </section>;
}
