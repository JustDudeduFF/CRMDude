import './Reports.css';
import React, { useEffect, useState } from "react";
import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import ReportDash from "./ReportDash";
import { API } from "../../services/FirebaseConfig";
import TicketdataDash from "../tickets/TicketdataDash";
import RevenueDash from "./RevenueDash";
import ExpiredDash from "./ExpiredDash";
import DueDash from "./DueDash";
import RenewalReport from "./RenewalReport";
import { toast } from "react-toastify";
import { FaTicketAlt, FaMoneyBillWave, FaHistory, FaUserClock, FaChevronRight, FaChartLine, FaGlobe } from "react-icons/fa";

export default function Reports() {
  const partnerId = localStorage.getItem("partnerId");
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({
    ticket: 0,
    due: 0,
    revenue: 0,
    expire: 0,
  });

  function formatRevenue(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }


  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const response = await API.get(`/reports/dash?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to fetch Data");

      const resData = response.data;
      setData({
        ticket: resData.ticketCount,
        expire: resData.expiredCount,
        due: resData.totalDue,
        revenue: resData.totalRevenue,
      });
    } catch (e) {
      console.log(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const navItems = [
    { label: "Tickets", value: `Open: ${data.ticket}`, path: "/tickets", icon: <FaTicketAlt />, color: "#4e73df" },
    { label: "Due Amount", value: `₹${formatRevenue(data.due)}`, path: "/dueamount", icon: <FaMoneyBillWave />, color: "#e74a3b" },
    { label: "Payment Revenue", value: `₹${formatRevenue(data.revenue)}`, path: "/revenue", icon: <FaChartLine />, color: "#1cc88a" },
    { label: "Expire User Report", value: `Expired: ${data.expire}`, path: "/expired", icon: <FaUserClock />, color: "#f6c23e" },
    { label: "Renewal Report", value: `This Month: 0`, path: "/renews", icon: <FaHistory />, color: "#121de0" },
    { label: "Online Renew List", value: `Renewals: 0`, path: "/renews", icon: <FaGlobe />, color: "#36b9cc" },
  ];

  return (
    <div className="reports-master-wrapper reports-page">
      {isLoading ? (
        <div className="reports-loading-overlay">
          <div className="spinner-center">
            <div className="spinner-border text-primary" role="status"></div>
            <p>Syncing Report Engine...</p>
          </div>
        </div>
      ) : (
        <div className="reports-layout-grid">
          {/* Enhanced Sidebar */}
          <aside className="reports-sidebar-nav">
            <button type="button" className="sidebar-header" onClick={() => { navigate("/dashboard/reports"); }}>
              <div className="header-icon"></div>
              <div className="header-text">
                <h4>Subscriber Reports</h4>
                <span>Partner Portal</span>
              </div>
            </button>

            <nav className="reports-menu" aria-label="Report sections">
              {navItems.map((item, idx) => {
                const isActive = location.pathname.includes(item.path);
                return (
                  <button type="button"
                    key={idx} 
                    className={`menu-item-card ${isActive ? 'active' : ''}`}
                    onClick={() => { navigate(`/dashboard/reports${item.path}`); }}
                  >
                    <div className="item-icon">{item.icon}</div>
                    <div className="item-details">
                      <span className="item-label">{item.label}</span>
                      <span className="item-stat">{item.value}</span>
                    </div>
                    <FaChevronRight className="arrow-icon" />
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="reports-view-port">
            <div className="content-card shadow-sm">
              <Routes>
                <Route path="/" element={<ReportDash />} />
                <Route path="/tickets/*" element={<TicketdataDash />} />
                <Route path="/revenue/*" element={<RevenueDash />} />
                <Route path="/expired/*" element={<ExpiredDash />} />
                <Route path="/dueamount/*" element={<DueDash />} />
                <Route path="/renews/*" element={<RenewalReport />} />
              </Routes>
            </div>
          </main>
        </div>
      )}

      
    </div>
  );
}
