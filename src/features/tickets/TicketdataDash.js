import '../reports/ReportWorkspace.css';
import './TicketdataDash.css';
import { exportWorkbook } from '../../shared/exportWorkbook';
// src/features/tickets/TicketdataDash.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Added for back button
import { API } from "../../services/FirebaseConfig";
import ExcelIcon from "../../assets/images/xls.png";
import { 
  FaTicketAlt, 
  FaFilter, 
  FaMapMarkerAlt, 
  FaPhoneAlt,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaArrowLeft // Added for back button
} from "react-icons/fa";

export default function TicketdataDash() {
  const partnerId = localStorage.getItem("partnerId");
  const navigate = useNavigate(); // Navigation hook
  
  const [filter, setFilter] = useState({
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    isp: "All",
    Colony: "All",
    Status: "Pending",
    Source: "All",
  });
  const [arrayData, setArrayData] = useState([]);
  const [filterData, setFilteredData] = useState([]);

  const [uniqueColony, setUniqueColony] = useState([]);
  const [uniqueIsp, setUniqueIsp] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchExpandData = async () => {
      setIsLoading(true);
      try {
        const subsResponse = await API.get(
          `/reports/tickets?partnerId=${partnerId}&startDate=${
            new Date(filter.startDate).toISOString().split("T")[0]
          }&endDate=${
            new Date(filter.endDate).toISOString().split("T")[0]
            }&status=${filter.Status}`
        );

        if (subsResponse.status !== 200) return;
        const subsSnap = subsResponse.data;
        const dataArray = subsSnap.data;

        const isps = [...new Set(dataArray.map((data) => data.isp))];
        const colonys = [...new Set(dataArray.map((data) => data.Colony))];
        setUniqueIsp(isps);
        setUniqueColony(colonys);
        setArrayData(dataArray);
      } catch (e) {
        console.log(e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExpandData();
  }, [filter.startDate, filter.endDate, filter.Status]);

  useEffect(() => {
    let filteredArray = arrayData;

    if (filter.Source !== "All") {
      filteredArray = filteredArray.filter((data) => data.source === filter.Source);
    }
    if (filter.isp !== "All") {
      filteredArray = filteredArray.filter((data) => data.isp === filter.isp);
    }
    if (filter.Colony !== "All") {
      filteredArray = filteredArray.filter((data) => data.Colony === filter.Colony);
    }

    setFilteredData(filteredArray);
  }, [arrayData, filter]);

  const downloadExcel = () => {
    const dataToDownload = filterData;
    if (dataToDownload.length === 0) {
      alert("No data to download");
      return;
    }
    exportWorkbook(dataToDownload, "Tickets data", `Tickets_Report_${filter.Status}.xlsx`);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter({ ...filter, [name]: value });
  };

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === 'completed') return <span className="ticket-badge b-success"><FaCheckCircle /> Closed</span>;
    if (s === 'pending') return <span className="ticket-badge b-warning"><FaClock /> Pending</span>;
    return <span className="ticket-badge b-danger"><FaExclamationCircle /> {status}</span>;
  };

  return (
    <div className="ticket-dash-container report-tickets-page">
      {/* Header Section */}
      <div className="ticket-header-card shadow-sm">
        <div className="header-left">
          {/* BACK BUTTON */}
          <button className="back-btn-round" onClick={() => navigate(-1)} title="Go Back">
             <FaArrowLeft />
          </button>
          
          <div className="icon-box d-none-mobile"><FaTicketAlt /></div>
          <div>
            <h3>Ticket Registry</h3>
            <p className="d-none-mobile">Managing {filterData.length} queries</p>
          </div>
        </div>
        <button className="export-excel-btn" onClick={downloadExcel}>
          <img src={ExcelIcon} alt="XLS" />
          <span className="d-none-mobile">Export</span>
        </button>
      </div>

      {/* Modern Filter Strip */}
      <div className="ticket-filter-grid shadow-sm">
        <div className="filter-item">
          <label><FaClock /> Start</label>
          <input type="date" name="startDate" value={filter.startDate} onChange={handleFilterChange} />
        </div>
        <div className="filter-item">
          <label><FaClock /> End</label>
          <input type="date" name="endDate" value={filter.endDate} onChange={handleFilterChange} />
        </div>
        <div className="filter-item">
          <label><FaFilter /> Status</label>
          <select name="Status" value={filter.Status} onChange={handleFilterChange}>
            <option value="All">All Tickets</option>
            <option value="Completed">Closed</option>
            <option value="Pending">Pending</option>
            <option value="Unassigned">Unassigned</option>
          </select>
        </div>
        <div className="filter-item">
          <label><FaFilter /> Source</label>
          <select name="Source" value={filter.Source} onChange={handleFilterChange}>
            <option value="All">All Sources</option>
            <option value="Manual">Manual</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Mobile App">App</option>
          </select>
        </div>
        <div className="filter-item">
          <label>ISP</label>
          <select name="isp" value={filter.isp} onChange={handleFilterChange}>
            <option value="All">All ISPs</option>
            {uniqueIsp.map((isp, i) => <option key={i} value={isp}>{isp}</option>)}
          </select>
        </div>
        <div className="filter-item">
          <label>Colony</label>
          <select name="Colony" value={filter.Colony} onChange={handleFilterChange}>
            <option value="All">All Colonies</option>
            {uniqueColony.map((col, i) => <option key={i} value={col}>{col}</option>)}
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="ticket-table-wrapper shadow-sm">
        <div className="table-responsive">
          <table className="ticket-modern-table">
            <thead className="d-none-mobile">
              <tr>
                <th>Ticket ID</th>
                <th>Subscriber Info</th>
                <th>Concern & Source</th>
                <th>Location Details</th>
                <th>Technical Info</th>
                <th>Resolution</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="table-loader">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p>Fetching Records...</p>
                  </td>
                </tr>
              ) : filterData.length > 0 ? (
                filterData.map((data, index) => (
                  <tr key={index} className="mobile-card-row">
                    <td className="ticket-id-cell" data-label="ID">#{data.Ticketno}</td>
                    <td data-label="Subscriber">
                      <div className="user-info">
                        <span className="u-name">{data.fullName}</span>
                        <span className="u-id">{data.subsID}</span>
                        <span className="u-phone"><FaPhoneAlt size={10}/> {data.mobileNo}</span>
                      </div>
                    </td>
                    <td data-label="Concern">
                      <div className="concern-text">{data.Concern}</div>
                      <span className="source-tag">{data.source || 'Manual'}</span>
                    </td>
                    <td data-label="Location">
                      <div className="addr-box">
                        <p className="addr-text" title={data.address}>{data.address}</p>
                        <span className="colony-tag"><FaMapMarkerAlt size={10}/> {data.Colony}</span>
                      </div>
                    </td>
                    <td data-label="Technical">
                      <div className="isp-text">{data.isp}</div>
                      <div className="date-text">{data.creationdate}</div>
                    </td>
                    <td data-label="Resolution">
                      <div className="completed-by">
                        <label className="d-none-mobile">Resolved By:</label>
                        <span>{data.completedby || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td data-label="Status">{getStatusBadge(data.Status)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-table-state">
                    No tickets found for selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      
    </div>
  );
}