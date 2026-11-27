import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import { FaMoneyBillWave, FaTimes, FaCheckCircle, FaRupeeSign } from 'react-icons/fa';

const DebitCreditNoteModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [ticketname, setticketName] = useState("");


  const handleClick = async () => {
    if (!ticketname.trim()) {
      return toast.warn("Please enter a particular name");
    }

    const data = {
      name: ticketname,
      partnerId: partnerId,
      date: new Date().toISOString().split("T")[0],
    };

    try {
      const response = await API.post(`/master/debit-credit?partnerId=${partnerId}`, data);

      if (response.status !== 200)
        return toast.error("Failed to add Concern");
      
      toast.success("Particular added successfully!");
      setTimeout(() => notshow(true), 800);
    } catch (e) {
      console.log(e);
      toast.error("An error occurred");
    }
  };

  if (!show) return null;

  return (
    <div className="dc-modal-overlay app-modal-overlay master-DebitCreditNoteModal master-screen">
      <div className="dc-modal-card app-modal-surface">
        {/* Header */}
        <div className="dc-modal-header app-modal-header">
          <div className="dc-header-left">
            <div className="dc-icon-box">
              <FaRupeeSign />
            </div>
            <div>
              <h5>Add Particulars</h5>
              <p>Debit and Credit Management</p>
            </div>
          </div>
          <button className="dc-close-btn" onClick={notshow}>
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="dc-modal-body app-modal-body">
          <div className="dc-input-wrapper">
            <label className="dc-label">
              <FaMoneyBillWave className="me-2" /> Particular Name
            </label>
            <input
              autoFocus
              value={ticketname}
              onChange={(e) => setticketName(capitalizeFirstLetter(e.target.value))}
              type="text"
              placeholder="e.g. Refund Processing"
              className="dc-modern-input"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="dc-modal-footer app-modal-footer">
          <button className="dc-btn-cancel" onClick={notshow}>
            Cancel
          </button>
          <button className="dc-btn-submit" onClick={handleClick}>
            <FaCheckCircle className="me-2" /> Add Concern
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default DebitCreditNoteModal;