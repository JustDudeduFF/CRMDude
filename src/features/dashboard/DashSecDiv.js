import './DashSecDiv.css';
import { exportWorkbook } from '../../shared/exportWorkbook';
import React, { useState, useEffect } from "react";
import { API } from "../../services/FirebaseConfig";
import { FaFileExcel, FaCalendarAlt, FaUserTie, FaTools, FaChartLine } from "react-icons/fa";

export default function DashSecDiv() {
  const partnerId = localStorage.getItem("partnerId");
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const [year, setYear] = useState(currentYear);
  const [userData, setUserData] = useState([]);
  const [installationData, setInstallationData] = useState([]);
  const [ticketNatureData, setTicketNatureData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchSecDiv = async () => {
    setIsLoading(true);
    try {
      const response = await API.get(`/dashboard-data/second-div?partnerId=${partnerId}&year=${year}`);
      const { revenueCount, installationTrend, ticketNature } = response.data;
      if (revenueCount) setUserData(revenueCount);
      if (installationTrend) setInstallationData(installationTrend);
      if (ticketNature) setTicketNatureData(ticketNature);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadMonthlyInstallations = async (month, year) => {
    try {
      const response = await API.get(`/dashboard-data/second-div/monthly-installations?month=${month}&year=${year}`);
      if (!response.data) return;
      exportWorkbook(response.data, `${month}-${year}`, `${month}-${year}-installations.xlsx`);
    } catch (error) {
      console.error("Error downloading installations:", error);
    }
  };

  useEffect(() => {
    fetchSecDiv();
  }, [year]);

  if (isLoading) {
    return <section className="operations-overview operations-loading" aria-label="Operational overview" aria-busy="true">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <p role="status">Loading operational overview…</p>
    </section>;
  }

  return (
    <section className="operations-overview" aria-labelledby="operations-title">
      <header className="operations-heading">
        <div className="operations-title-group">
          <span className="operations-heading-icon"><FaChartLine aria-hidden="true" /></span>
          <div>
            <h2 id="operations-title">Operational overview</h2>
            <p>Employee collections, installations, and support activity.</p>
          </div>
        </div>
        <div className="operations-year">
          <label htmlFor="operations-year"><FaCalendarAlt aria-hidden="true" /> Year</label>
          <select id="operations-year" value={year} onChange={event => setYear(event.target.value)}>
            {years.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
      </header>

      <article className="operations-card">
        <header className="operations-card-heading">
          <span className="operations-card-icon"><FaUserTie aria-hidden="true" /></span>
          <div><h3>Employee collection</h3><p>Monthly collections for {year}</p></div>
        </header>
        <div className="operations-table-scroll" role="region" aria-label="Employee collections by month" tabIndex={0}>
          <table className="operations-table operations-collections">
            <thead><tr>
              <th scope="col">S.No.</th><th scope="col">Employee</th>
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(month => <th scope="col" key={month}>{month}</th>)}
              <th scope="col">Total</th>
            </tr></thead>
            <tbody>
              {userData.map((user, index) => <tr key={index}>
                <td>{index + 1}</td><th scope="row">{user.name}</th>
                {Object.values(user.monthlyData).map((value, index) => <td key={index}>₹{value.toLocaleString()}</td>)}
                <td className="operations-total">₹{user.total.toLocaleString()}</td>
              </tr>)}
              {!userData.length && <tr><td colSpan={15} className="operations-empty">No employee collections for {year}.</td></tr>}
            </tbody>
          </table>
        </div>
      </article>

      <div className="operations-detail-grid">
        <article className="operations-card">
          <header className="operations-card-heading">
            <span className="operations-card-icon"><FaChartLine aria-hidden="true" /></span>
            <div><h3>Installation trend</h3><p>Monthly installations and export records</p></div>
          </header>
          <div className="operations-table-scroll">
            <table className="operations-table">
              <thead><tr><th scope="col">Month</th><th scope="col">Installations</th><th scope="col" className="operations-export-column">Export</th></tr></thead>
              <tbody>
                {Object.entries(installationData).map(([month, count]) => <tr key={month}>
                  <th scope="row">{month}</th>
                  <td><span className={count > 0 ? 'operations-count' : 'operations-count operations-count-empty'}>{count} units</span></td>
                  <td className="operations-export-column">
                    <button type="button" className="operations-export" onClick={() => downloadMonthlyInstallations(month, year)} disabled={count === 0} aria-label={`Export installations for ${month} ${year}`}>
                      <FaFileExcel aria-hidden="true" /> Excel
                    </button>
                  </td>
                </tr>)}
                {!Object.keys(installationData).length && <tr><td colSpan={3} className="operations-empty">No installation records for {year}.</td></tr>}
              </tbody>
            </table>
          </div>
        </article>

        <article className="operations-card">
          <header className="operations-card-heading">
            <span className="operations-card-icon"><FaTools aria-hidden="true" /></span>
            <div><h3>Ticket nature</h3><p>Support requests by concern</p></div>
          </header>
          <dl className="operations-ticket-list">
            {Object.entries(ticketNatureData).map(([concern, count]) => <div key={concern}>
              <dt>{concern}</dt><dd>{count}</dd>
            </div>)}
          </dl>
          {!Object.keys(ticketNatureData).length && <p className="operations-empty">No ticket concerns for {year}.</p>}
        </article>
      </div>
    </section>
  );
}
