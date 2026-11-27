import React, { useState, useEffect } from "react";
import ColonyModal from "./ColonyModal";
import { toast } from "react-toastify";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";
import { FaMapMarkerAlt, FaPlus, FaCity, FaHashtag } from 'react-icons/fa';

export default function Colony() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arraycolony, setArrayColony] = useState([]);

  const fetchColony = async () => {
    try {
      const response = await API.get(`/master/colony?partnerId=${partnerId}`);
      if (response.status !== 200) {
        return toast.error("Failed to load Colony");
      }
      setArrayColony(response.data);
    } catch (e) {
      console.log(e);
      toast.error("Error fetching Colony data");
    }
  };

  useEffect(() => {
    fetchColony();
  }, []);

  return (
    <div className="colony-dashboard-wrapper master-Colony master-screen">
      
      
      {/* Header Section */}
      <div className="colony-header-card">
        <div className="title-area">
          <div className="icon-circle">
            <FaMapMarkerAlt />
          </div>
          <div className="text-content">
            <h2>Location Management</h2>
            <p>Manage company colonies and addresses</p>
          </div>
        </div>
        <button
          onClick={() =>
            hasPermission("ADD_COLONY")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="add-colony-btn"
        >
          <FaPlus /> <span>Add New Colony</span>
        </button>
      </div>

      <ColonyModal show={showModal} notshow={() => setShowModal(false)} />

      {/* Table Section */}
      <div className="colony-table-container">
        <table className="colony-styled-table">
          <thead>
            <tr>
              <th className="hide-on-mobile" style={{ width: "100px" }}><FaHashtag /> S. No.</th>
              <th><FaMapMarkerAlt /> Colony Name</th>
              <th><FaCity /> Under Company</th>
            </tr>
          </thead>

          <tbody>
            {arraycolony.length > 0 ? (
              arraycolony.map(({ name, undercompany }, index) => (
                <tr key={name}>
                  <td className="sn-column hide-on-mobile">{index + 1}</td>
                  <td className="colony-name-column" data-label="Colony">
                    <span className="name-link">{name}</span>
                  </td>
                  <td className="company-column" data-label="Company">
                    <span className="company-badge">{undercompany}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="empty-state">
                  No colony data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      
    </div>
  );
}