import '../reports/ReportWorkspace.css';
import './RevenueDash.css';
import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import ExcelIcon from '../../assets/images/xls.png';
import { API } from '../../services/FirebaseConfig';
import { 
  FaCalendarAlt, FaWallet, FaTag, FaCheckCircle, 
  FaTimesCircle, FaMapMarkerAlt, FaUserEdit, 
  FaArrowLeft, FaShieldAlt 
} from 'react-icons/fa';

const RevenueDash = () => {
  const partnerId = localStorage.getItem('partnerId');
  
  const [filter, setFilter] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    isp: 'All',
    Colony: 'All',
    Status: 'All',
    Company: 'All',
  });

  const [debouncedDates, setDebouncedDates] = useState({
    startDate: filter.startDate,
    endDate: filter.endDate
  });

  const [arrayData, setArrayData] = useState([]);
  const [filterData, setFilteredData] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]); // State for selected users
  const [uniqueColony, setUniqueColony] = useState([]);
  const [uniqueMode, setUniqueMode] = useState([]);
  const [uniqueCompany, setUniqueCompany] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState({ amount: 0, discount: 0 });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedDates({
        startDate: filter.startDate,
        endDate: filter.endDate
      });
    }, 800);
    return () => clearTimeout(handler);
  }, [filter.startDate, filter.endDate]);

  const fetchRevenue = async () => {
    setIsLoading(true);
    try {
      const response = await API.get(
        `/reports/revenue?partnerId=${partnerId}&startDate=${debouncedDates.startDate}&endDate=${debouncedDates.endDate}`
      );

      if (response.status !== 200 || !response.data) return;

      const array = Object.values(response.data.data);
      setUniqueMode([...new Set(array.map((data) => data.PaymentMode))]);
      setUniqueColony([...new Set(array.map((data) => data.colonyName))]);
      setUniqueCompany([...new Set(array.map((data) => data.company))]);
      setArrayData(array);
      setTotal({
        amount: response.data.total.totalAmount,
        discount: response.data.total.totalDiscount
      });
    } catch (error) {
      console.error('Error fetching revenue:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenue();
  }, [debouncedDates]);

  useEffect(() => {
    let filteredArray = arrayData;
    if (filter.Status !== 'All') filteredArray = filteredArray.filter((data) => data.authorized === (filter.Status === 'true'));
    if (filter.Company !== 'All') filteredArray = filteredArray.filter((data) => data.company === filter.Company);
    if (filter.isp !== 'All') filteredArray = filteredArray.filter((data) => data.PaymentMode === filter.isp);
    if (filter.Colony !== 'All') filteredArray = filteredArray.filter((data) => data.colonyName === filter.Colony);
    setFilteredData(filteredArray);
    setSelectedIds([]); // Reset selection when filter changes
  }, [arrayData, filter.Status, filter.Company, filter.isp, filter.Colony]);

  function formatRevenue(amount) {
    return amount ? amount.toLocaleString('en-IN') : "0";
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter({ ...filter, [name]: value });
  };

  // Selection Logic
  const handleSelectUser = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === paginatedData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedData.map(d => d.paymentId));
    }
  };

  const handleAuthorizeSelected = () => {
    if (selectedIds.length === 0) return alert("Select users first");
    console.log("Authorizing IDs:", selectedIds);
    alert(`Authorizing ${selectedIds.length} users...`);
    // Add your API call here
  };

  const totalPages = Math.ceil(filterData.length / itemsPerPage);
  const paginatedData = filterData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="revenue-dash-container report-revenue-page">
      {/* Top Header Navigation */}
      <div className="dash-top-nav">
        <button className="back-btn" onClick={() => window.history.back()}>
          <FaArrowLeft /> <span>Back</span>
        </button>
        {selectedIds.length > 0 && (
          <button className="bulk-auth-btn" onClick={handleAuthorizeSelected}>
            <FaShieldAlt /> Authorize ({selectedIds.length})
          </button>
        )}
      </div>

      {/* Financial Summary Section */}
      <div className="revenue-stats-grid">
        <div className="rev-stat-card primary">
          <div className="stat-icon-wrap"><FaWallet /></div>
          <div className="stat-content">
            <p className="stat-label">Total Collections</p>
            <h3 className="stat-value">₹{formatRevenue(total.amount)}</h3>
          </div>
        </div>

        <div className="rev-stat-card secondary">
          <div className="stat-icon-wrap"><FaTag /></div>
          <div className="stat-content">
            <p className="stat-label">Total Discounts</p>
            <h3 className="stat-value">₹{formatRevenue(total.discount)}</h3>
          </div>
        </div>
      </div>

      {/* Modern Filter Panel */}
      <div className="revenue-filter-panel shadow-sm">
        <div className="filter-panel-header">
            <h6><FaCalendarAlt className="me-2" /> Collection Filters</h6>
        </div>
        <div className="filter-inner-grid">
          <div className="rev-field">
            <label>Start Date</label>
            <input type="date" name="startDate" value={filter.startDate} onChange={handleFilterChange} />
          </div>
          <div className="rev-field">
            <label>End Date</label>
            <input type="date" name="endDate" value={filter.endDate} onChange={handleFilterChange} />
          </div>
          <div className="rev-field">
            <label>Colony</label>
            <select name="Colony" value={filter.Colony} onChange={handleFilterChange}>
              <option value="All">All Areas</option>
              {uniqueColony.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="rev-field">
            <label>Status</label>
            <select name="Status" value={filter.Status} onChange={handleFilterChange}>
              <option value="All">All Status</option>
              <option value="true">Authorized</option>
              <option value="false">Unauthorized</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="revenue-table-wrapper shadow-sm">
        <div className="table-responsive">
          <table className="rev-modern-table">
            <thead>
              <tr>
                <th>
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll}
                    checked={selectedIds.length > 0 && selectedIds.length === paginatedData.length}
                  />
                </th>
                <th>Subscriber</th>
                <th>Receipt</th>
                <th>Payment</th>
                <th className="hide-mobile">Area</th>
                <th className="hide-mobile">Collector</th>
                <th>Auth</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p className="mt-3 text-muted">Calculating...</p>
                  </td>
                </tr>
              ) : paginatedData.length > 0 ? (
                paginatedData.map((data, index) => (
                  <tr key={index} className={selectedIds.includes(data.paymentId) ? 'row-selected' : ''}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(data.paymentId)}
                        onChange={() => handleSelectUser(data.paymentId)}
                      />
                    </td>
                    <td>
                      <div className="sub-id">{data.UserID}</div>
                      <div className="sub-name">{data.fullName}</div>
                    </td>
                    <td>
                      <span className="date-badge">
                        {new Date(data.Receipt_Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </span>
                    </td>
                    <td>
                      <div className="amount-main">₹{data.Amount}</div>
                      <div className="pay-mode-tag">{data.PaymentMode}</div>
                    </td>
                    <td className="hide-mobile">
                      <div className="area-text">{data.colonyName}</div>
                    </td>
                    <td className="hide-mobile">
                        <div className="collector-info">{data.Collected_By}</div>
                    </td>
                    <td>
                      {data.authorized ? (
                        <FaCheckCircle className="text-success" />
                      ) : (
                        <FaTimesCircle className="text-danger" />
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filterData.length > itemsPerPage && (
          <div className="rev-pagination">
            <button 
              className="page-nav"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >Prev</button>
            <div className="page-indicator"><strong>{currentPage}</strong> / {totalPages}</div>
            <button 
              className="page-nav"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >Next</button>
          </div>
        )}
      </div>

      
    </div>
  );
};

export default RevenueDash;