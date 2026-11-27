import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import { FaUserTag, FaTimes, FaCheck, FaBriefcase } from "react-icons/fa";

const DesignationModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [designationname, setdesignationName] = useState("");


  const handleClick = async () => {
    if (!designationname.trim()) {
      return toast.warn("Please enter a designation name");
    }

    const data = {
      name: designationname,
      partnerId: partnerId,
    };

    try {
      const response = await API.post(`/master/designations?partnerId=${partnerId}`, data);

      if (response.status !== 200) {
        return toast.error("Failed to add designation");
      }

      toast.success("Designation added successfully");
      setTimeout(() => notshow(true), 800);
    } catch (e) {
      console.log(e);
      toast.error("An error occurred");
    }
  };

  if (!show) return null;

  return (
    <div className="modern-modal-overlay app-modal-overlay master-DesignationModal master-screen">
      <div className="designation-modal-card app-modal-surface">
        {/* Header */}
        <div className="modal-header-modern app-modal-header">
          <div className="title-group">
            <div className="icon-circle">
              <FaBriefcase />
            </div>
            <div>
              <h5>Add Designation</h5>
              <p>Create a new role for your organization</p>
            </div>
          </div>
          <button className="close-btn-modern" onClick={() => notshow(false)}>
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body-modern app-modal-body">
          <div className="input-field-group">
            <label>
              <FaUserTag className="me-2" /> Role Name
            </label>
            <input
              autoFocus
              onChange={(e) => {
                setdesignationName(capitalizeFirstLetter(e.target.value));
              }}
              value={designationname}
              type="text"
              placeholder="e.g. Senior Manager"
              className="modern-text-input"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer-modern app-modal-footer">
          <button className="btn-modern-secondary app-modal-secondary" onClick={() => notshow(false)}>
            Cancel
          </button>
          <button className="btn-modern-primary app-modal-primary" onClick={handleClick}>
            <FaCheck className="me-2" /> Add Designation
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default DesignationModal;