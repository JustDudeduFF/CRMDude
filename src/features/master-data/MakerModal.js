import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { toast } from "react-toastify";
import { API } from "../../services/FirebaseConfig";
import { FaIndustry, FaMapMarkedAlt, FaTimes, FaCheckCircle } from "react-icons/fa";

const MakerModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [dMakername, setdMakerName] = useState("");
  const [dMakeraddress, setdMakerAddress] = useState("");


  const handleClick = async () => {
    if (!dMakername.trim()) {
      return toast.warn("Please enter a company name");
    }

    const data = {
      name: dMakername,
      partnerId: partnerId,
      code: dMakername,
      address: dMakeraddress,
    };

    try {
      const response = await API.post(`/master/devicemaker?partnerId=${partnerId}`, data);
      if (response.status !== 200)
        return toast.error("Failed to add Maker Name");

      toast.success("Manufacturer added successfully");
      setTimeout(() => notshow(true), 800);
    } catch (e) {
      console.log(e);
      toast.error("Internal Server Error");
    }
  };

  if (!show) return null;

  return (
    <div className="maker-modal-overlay app-modal-overlay master-MakerModal master-screen">
      <div className="maker-modal-card app-modal-surface">
        {/* Header Section */}
        <div className="maker-modal-header app-modal-header">
          <div className="header-icon-box">
            <FaIndustry />
          </div>
          <div className="header-text">
            <h5>Register Manufacturer</h5>
            <p>Add a new device maker to your database</p>
          </div>
          <button className="maker-close-icon" onClick={() => notshow(false)}>
            <FaTimes />
          </button>
        </div>

        {/* Form Body */}
        <div className="maker-modal-body app-modal-body">
          <form className="maker-grid-form">
            <div className="maker-input-wrapper full-width">
              <label><FaIndustry className="me-2" /> Company Name</label>
              <input
                autoFocus
                onChange={(e) => {
                  setdMakerName(capitalizeFirstLetter(e.target.value));
                }}
                value={dMakername}
                type="text"
                placeholder="e.g. Samsung Electronics"
                className="maker-input-field"
              />
            </div>

            <div className="maker-input-wrapper full-width">
              <label><FaMapMarkedAlt className="me-2" /> Company Address</label>
              <textarea
                onChange={(e) => setdMakerAddress(e.target.value)}
                value={dMakeraddress}
                placeholder="Enter full factory or office address"
                className="maker-input-field maker-textarea"
                rows="3"
              />
            </div>
          </form>
        </div>

        {/* Action Footer */}
        <div className="maker-modal-footer app-modal-footer">
          <button onClick={() => notshow(false)} className="maker-btn-cancel">
            Discard
          </button>
          <button onClick={handleClick} className="maker-btn-submit">
            <FaCheckCircle className="me-2" /> Save Manufacturer
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default MakerModal;