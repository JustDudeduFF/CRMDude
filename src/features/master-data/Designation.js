import React, { useState, useEffect } from "react";
import DesignationModal from "./DesignationModal";
import { toast } from "react-toastify";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";
import { FaUserShield, FaPlus, FaCalendarAlt, FaIdBadge, FaChevronRight } from 'react-icons/fa';

export default function Designation() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arraydesignation, setArraydesignation] = useState([]);

  const fetchDesignations = async () => {
    try {
      const response = await API.get(`/master/designations?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to load Designations");

      setArraydesignation(response.data);
    } catch (e) {
      console.log(e);
      toast.error("An error occurred while fetching designations");
    }
  };

  useEffect(() => {
    fetchDesignations();
  }, []);

  return (
    <div className="designation-master-container master-Designation master-screen">
      
      
      {/* Dynamic Header Section */}
      <div className="designation-header">
        <div className="header-content">
          <div className="icon-wrapper">
            <FaUserShield />
          </div>
          <div className="text-wrapper">
            <h5>Designation Master</h5>
            <p>Manage organizational hierarchy and role definitions</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_DESIGNATION")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="add-designation-btn"
        >
          <FaPlus /> <span>Add New Designation</span>
        </button>
      </div>

      <DesignationModal 
        show={showModal} 
        notshow={() => {
            setShowModal(false);
            fetchDesignations(); // Refresh list on close
        }} 
      />

      {/* Main Table/Grid Section */}
      <div className="designation-card">
        <div className="table-responsive-wrapper">
          <table className="modern-designation-table">
            <thead>
              <tr>
                <th><FaIdBadge className="me-2" /> S. No.</th>
                <th>Designation Name</th>
                <th><FaCalendarAlt className="me-2" /> Add Date</th>
                <th className="d-mobile-none"></th>
              </tr>
            </thead>

            <tbody>
              {arraydesignation.length > 0 ? (
                arraydesignation.map(({ name, createdAt }, index) => (
                  <tr key={index}>
                    <td className="sn-column">
                      <span className="mobile-only-label">Rank:</span>
                      {index + 1}
                    </td>
                    <td className="name-column">
                      <span className="mobile-only-label">Designation:</span>
                      <span className="designation-pill">{name}</span>
                    </td>
                    <td className="date-column">
                      <span className="mobile-only-label">Created:</span>
                      {new Date(createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "2-digit",
                      })}
                    </td>
                    <td className="action-column d-mobile-none">
                        <FaChevronRight className="faint-arrow" />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty-state">
                    No designations found for this partner.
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