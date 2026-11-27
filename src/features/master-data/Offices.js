import React, { useState, useEffect } from "react";
import OfficeModal from "./OfficeModal";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { FaBuilding, FaPlus, FaMapMarkedAlt, FaCompass, FaExternalLinkAlt } from 'react-icons/fa';

export default function Offices() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arrayoffice, setArrayOffice] = useState([]);

  const fetchOffices = async () => {
    try {
      const response = await API.get(`/master/offices?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to load Offices");

      setArrayOffice(response.data);
    } catch (e) {
      console.log(e);
      toast.error("Error connecting to server");
    }
  };

  useEffect(() => {
    fetchOffices();
  }, []);

  return (
    <div className="offices-container master-Offices master-screen">
      
      
      {/* Redesigned Header */}
      <div className="offices-header-card">
        <div className="header-info">
          <div className="header-icon">
            <FaBuilding />
          </div>
          <div className="header-text">
            <h5>Office Directory</h5>
            <p>Manage physical branch locations and GPS coordinates</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_OFFICE")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="add-office-btn"
        >
          <FaPlus /> <span>Register Office</span>
        </button>
      </div>

      <OfficeModal 
        show={showModal} 
        notshow={() => {
            setShowModal(false);
            fetchOffices(); // Auto-refresh list after modal interaction
        }} 
      />

      {/* Main Content Area */}
      <div className="offices-content-card">
        <div className="table-wrapper">
          <table className="modern-office-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Office Name</th>
                <th><FaMapMarkedAlt className="me-2" /> Address</th>
                <th><FaCompass className="me-2" /> Lat / Long</th>
                <th className="desktop-only"></th>
              </tr>
            </thead>

            <tbody>
              {arrayoffice.length > 0 ? (
                arrayoffice.map((office, index) => (
                  <tr key={office.name}>
                    <td className="cell-rank">
                      <span className="mobile-label">S.No:</span>
                      {index + 1}
                    </td>
                    <td className="cell-name">
                      <span className="mobile-label">Office:</span>
                      <span className="office-link-text">{office.name}</span>
                    </td>
                    <td className="cell-address">
                      <span className="mobile-label">Address:</span>
                      {office.address}
                    </td>
                    <td className="cell-coords">
                      <span className="mobile-label">Coordinates:</span>
                      <span className="coord-badge">{office.lat}</span>
                      <span className="coord-divider">/</span>
                      <span className="coord-badge">{office.long}</span>
                    </td>
                    <td className="desktop-only text-end">
                       <FaExternalLinkAlt className="faint-icon" />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-row">
                    No office locations found for this partner.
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