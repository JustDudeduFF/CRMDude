import React, { useState, useEffect } from "react";
import ISPModal from "./ISPModal";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import { FaGlobe, FaPlus, FaCalendarAlt, FaUsers, FaHashtag, FaNetworkWired } from 'react-icons/fa';

export default function ISP() {
  const partnerId = localStorage.getItem("partnerId");
  const [showispmodal, setShowIspModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arrayisp, setArrayIsp] = useState([]);

  const fetchIsps = async () => {
    try {
      const response = await API.get(`/master/isps?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to load ISPs");

      setArrayIsp(response.data);
    } catch (e) {
      console.log(e);
      toast.error("Network error: Could not fetch ISPs");
    }
  };

  useEffect(() => {
    fetchIsps();
  }, []);

  return (
    <div className="isp-master-wrapper master-ISP master-screen">
      
      
      {/* Dynamic Header Section */}
      <div className="isp-header-glass">
        <div className="isp-title-block">
          <div className="isp-icon-box">
            <FaNetworkWired />
          </div>
          <div>
            <h5 className="isp-title-text">ISP Directory</h5>
            <p className="isp-subtitle-text">Manage upstream providers and network gateways</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_ISP")
              ? setShowIspModal(true)
              : alert("Permission Denied")
          }
          className="isp-add-btn"
        >
          <FaPlus /> <span>Register New ISP</span>
        </button>
      </div>

      <ISPModal 
        show={showispmodal} 
        unShow={() => {
          setShowIspModal(false);
          fetchIsps(); // Refresh data on modal close
        }} 
      />

      {/* Main Table Section */}
      <div className="isp-content-card">
        <div className="isp-table-scroll-container">
          <table className="isp-modern-table">
            <thead>
              <tr>
                <th><FaHashtag /> S. No.</th>
                <th><FaGlobe /> ISP Name</th>
                <th><FaCalendarAlt /> Added Date</th>
                <th><FaUsers /> Total Users</th>
                <th><FaHashtag /> ISP Code</th>
              </tr>
            </thead>

            <tbody>
              {arrayisp.length > 0 ? (
                arrayisp.map(({ name, code, date }, index) => (
                  <tr key={code}>
                    <td className="cell-sn">
                      <span className="m-label">Rank:</span>
                      {index + 1}
                    </td>
                    <td className="cell-name">
                      <span className="m-label">ISP:</span>
                      <span className="isp-brand-name">{name}</span>
                    </td>
                    <td className="cell-date">
                      <span className="m-label">Since:</span>
                      {new Date(date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="cell-users">
                      <span className="m-label">Users:</span>
                      <span className="isp-user-count">--</span>
                    </td>
                    <td className="cell-code">
                      <span className="m-label">Code:</span>
                      <code className="isp-code-badge">{code}</code>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="isp-empty-view">
                    No Internet Service Providers found in the registry.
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