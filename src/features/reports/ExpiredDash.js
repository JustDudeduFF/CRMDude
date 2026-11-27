import '../reports/ReportWorkspace.css';
import './ExpiredDash.css';
import { exportWorkbook } from '../../shared/exportWorkbook';
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // Added for navigation
import ExcelIcon from "../../assets/images/xls.png";
import { API } from "../../services/FirebaseConfig";
import { 
  FaCalendarAlt, FaMapMarkerAlt, FaGlobe, FaBuilding, 
  FaDatabase, FaExclamationCircle, FaArrowLeft 
} from "react-icons/fa";

const ExpiredDash = () => {
  const partnerId = localStorage.getItem("partnerId");
  const navigate = useNavigate(); // Navigation hook

  const [filter, setFilter] = useState({
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    isp: "All",
    Colony: "All",
    Status: "All",
    Source: "All",
  });

  // 1. Debounced state for API calls
  const [debouncedFilter, setDebouncedFilter] = useState(filter);
  const [arrayData, setArrayData] = useState([]);
  const [filterData, setFilteredData] = useState([]);
  const [uniqueColony, setUniqueColony] = useState([]);
  const [uniqueIsp, setUniqueIsp] = useState([]);
  const [uniqueCompany, setUniqueCompany] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // 2. Buffer logic (Debounce 500ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilter(filter);
    }, 800);

    return () => clearTimeout(handler);
  }, [filter]);

  const downloadExcel = () => {
    const dataToDownload = filterData;
    if (dataToDownload.length === 0) {
      alert("No data to download");
      return;
    }
    exportWorkbook(dataToDownload, "Expired data", `Expired_Data_${Date.now()}.xlsx`);
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await API.get(
        `/reports/expired?partnerId=${partnerId}&startDate=${
          new Date(debouncedFilter.startDate).toISOString().split("T")[0]
        }&endDate=${new Date(debouncedFilter.endDate).toISOString().split("T")[0]}`
      );

      if (response.status !== 200 || !response.data) return;

      const snapshot = response.data;
      const expiredArray = snapshot.data;

      setUniqueIsp([...new Set(expiredArray.map((data) => data.isp))]);
      setUniqueColony([...new Set(expiredArray.map((data) => data.colony))]);
      setUniqueCompany([...new Set(expiredArray.map((data) => data.company))]);
      setArrayData(expiredArray);
    } catch (error) {
      console.error("Error fetching expired users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Fetch only when debounced filter (dates) change
  useEffect(() => {
    fetchData();
  }, [debouncedFilter.startDate, debouncedFilter.endDate]);

  // 4. Local filtering (Immediate UI response)
  useEffect(() => {
    let filteredArray = arrayData;
    if (filter.Status !== "All") filteredArray = filteredArray.filter((data) => data.company === filter.Status);
    if (filter.Source !== "All") filteredArray = filteredArray.filter((data) => data.Source === filter.Source);
    if (filter.isp !== "All") filteredArray = filteredArray.filter((data) => data.isp === filter.isp);
    if (filter.Colony !== "All") filteredArray = filteredArray.filter((data) => data.colony === filter.Colony);
    setFilteredData(filteredArray);
  }, [arrayData, filter]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter({ ...filter, [name]: value });
  };

  return (
    <div className="expired-dash-wrapper report-expired-page">
      {/* Header & Back Button */}
      <div className="expired-top-bar">
        <div className="title-section d-flex align-items-center">
          <button className="back-btn-ui me-3" onClick={() => navigate(-1)}>
            <FaArrowLeft />
          </button>
          <div>
            <h4 className="m-0 fw-bold text-dark">Expired Subscriptions</h4>
            <p className="text-muted small m-0 d-none-mobile">Partner ID: {partnerId}</p>
          </div>
        </div>
        
        <div className="summary-cards">
          <div className="summary-item total">
            <div className="icon-box"><FaDatabase /></div>
            <div className="summary-info">
              <span className="label">Total Records</span>
              <span className="value">{filterData.length}</span>
            </div>
          </div>
          <button className="download-btn d-none-mobile" onClick={downloadExcel}>
            <img src={ExcelIcon} alt="Export" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="filter-card shadow-sm">
        <div className="filter-grid">
          <div className="filter-field">
            <label><FaCalendarAlt /> Start Date</label>
            <input type="date" name="startDate" value={filter.startDate} onChange={handleFilterChange} />
          </div>
          <div className="filter-field">
            <label><FaCalendarAlt /> End Date</label>
            <input type="date" name="endDate" value={filter.endDate} onChange={handleFilterChange} />
          </div>
          <div className="filter-field">
            <label><FaMapMarkerAlt /> Colony</label>
            <select name="Colony" value={filter.Colony} onChange={handleFilterChange}>
              <option value="All">All Colonies</option>
              {uniqueColony.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="filter-field">
            <label><FaGlobe /> ISP</label>
            <select name="isp" value={filter.isp} onChange={handleFilterChange}>
              <option value="All">All ISPs</option>
              {uniqueIsp.map((isp, i) => <option key={i} value={isp}>{isp}</option>)}
            </select>
          </div>
          <div className="filter-field">
            <label><FaBuilding /> Company</label>
            <select name="Status" value={filter.Status} onChange={handleFilterChange}>
              <option value="All">All Companies</option>
              {uniqueCompany.map((com, i) => <option key={i} value={com}>{com}</option>)}
            </select>
          </div>
        </div>
        <button className="download-btn w-100 mt-3 d-show-mobile" onClick={downloadExcel}>
            <img src={ExcelIcon} alt="Export" /> <span>Export Report</span>
        </button>
      </div>

      {/* Table Section */}
      <div className="table-card shadow-sm">
        <div className="table-responsive-custom">
          <table className="modern-table">
            <thead className="d-none-mobile">
              <tr>
                <th>S.No</th>
                <th>Subscriber Info</th>
                <th>Contact</th>
                <th>Expiry Date</th>
                <th>Due Amount</th>
                <th>Distribution</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p className="mt-2 text-muted fw-semibold">Syncing Expired Records...</p>
                  </td>
                </tr>
              ) : filterData.length > 0 ? (
                filterData.map((data, index) => (
                  <tr key={index} className={`mobile-row ${data.status === "Terminated" ? "row-terminated" : ""}`}>
                    <td className="text-center font-bold text-muted d-none-mobile">{index + 1}</td>
                    <td data-label="Subscriber">
                      <div className="user-info">
                        <span className="user-id">{data.userid}</span>
                        <span className="user-name" title={data.fullname}>{data.fullname}</span>
                      </div>
                    </td>
                    <td data-label="Contact">{data.mobile}</td>
                    <td data-label="Expiry Date" className="expiry-cell">
                      {new Date(data.expDate).toLocaleDateString("en-GB", {
                        day: "2-digit", month: "short", year: "2-digit",
                      })}
                    </td>
                    <td data-label="Due Amount" className="due-cell">₹{data.dueamount}</td>
                    <td data-label="Distribution">
                      <div className="dist-info">
                        <small>ISP: {data.isp}</small>
                        <small>Area: {data.colony}</small>
                      </div>
                    </td>
                    <td data-label="Status">
                      <span className={`badge-custom ${data.status === "Terminated" ? "terminated" : "expired"}`}>
                        {data.status || "Expired"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data-msg">
                    <FaExclamationCircle className="mb-2" size={30} />
                    <p>No expired subscriptions found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      
    </div>
  );
};

export default ExpiredDash;