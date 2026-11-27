import React, { useState, useEffect } from "react";
import MakerModal from "./MakerModal";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import { FaMicrochip, FaPlus, FaMapMarkerAlt, FaHashtag, FaIndustry } from 'react-icons/fa';

export default function DeviceMakers() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arraydMaker, setArraydMaker] = useState([]);

  const fetchdMakers = async () => {
    try {
      const response = await API.get(`/master/devicemaker?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to Load Makers Name");

      setArraydMaker(response.data);
    } catch (e) {
      console.log(e);
      toast.error("Internal Server Error");
    }
  };

  useEffect(() => {
    fetchdMakers();
  }, []);

  return (
    <div className="dmaker-page-container master-DeviceMakers master-screen">
      
      
      {/* Redesigned Header */}
      <div className="dmaker-header-card">
        <div className="dmaker-title-group">
          <div className="dmaker-icon-badge">
            <FaMicrochip />
          </div>
          <div>
            <h5 className="dmaker-main-title">Device Manufacturers</h5>
            <p className="dmaker-sub-title">Manage hardware suppliers and factory locations</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_DEVICE_MAKER")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="dmaker-add-button"
        >
          <FaPlus /> <span>New Manufacturer</span>
        </button>
      </div>

      <MakerModal 
        show={showModal} 
        notshow={() => {
          setShowModal(false);
          fetchdMakers(); // Added refresh logic on modal close
        }} 
      />

      {/* Table & Mobile Card Section */}
      <div className="dmaker-table-card">
        <div className="dmaker-responsive-wrapper">
          <table className="dmaker-custom-table">
            <thead>
              <tr>
                <th><FaHashtag className="me-2" /> S. No.</th>
                <th><FaIndustry className="me-2" /> Maker Name</th>
                <th><FaMapMarkerAlt className="me-2" /> Factory Address</th>
              </tr>
            </thead>

            <tbody>
              {arraydMaker.length > 0 ? (
                arraydMaker.map(({ name, address }, index) => (
                  <tr key={index}>
                    <td className="dmaker-sn-cell">
                      <span className="dmaker-mobile-label">S.No:</span>
                      {index + 1}
                    </td>
                    <td className="dmaker-name-cell">
                      <span className="dmaker-mobile-label">Manufacturer:</span>
                      <span className="dmaker-link">{name}</span>
                    </td>
                    <td className="dmaker-address-cell">
                      <span className="dmaker-mobile-label">Address:</span>
                      {address || "N/A"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="dmaker-no-data">
                    No manufacturers registered yet.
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