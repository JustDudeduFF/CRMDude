import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { toast } from "react-toastify";
import { API } from "../../services/FirebaseConfig";
import { LifeBuoy, X, ShieldCheck, Info } from "lucide-react";

const TicketModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [ticketname, setticketName] = useState("");


  const handleClick = async () => {
    if (!ticketname.trim()) {
      return toast.warn("Please enter a concern name");
    }

    const data = {
      ticketname: ticketname,
      partnerId: partnerId,
    };

    try {
      const response = await API.post(`/master/ticketconcern?partnerId=${partnerId}`, data);

      if (response.status !== 200) {
        return toast.error("Failed to Add Concerns");
      }

      toast.success("Concern added successfully");
      // Passing true back to trigger refresh in parent component
      setTimeout(() => notshow(true), 800);
    } catch (e) {
      console.error(e);
      toast.error("An error occurred");
    }
  };

  if (!show) return null;

  return (
    <div className="ticket-modal-overlay app-modal-overlay master-TicketModal master-screen">
      <div className="ticket-modal-card app-modal-surface">
        {/* Header Section */}
        <div className="ticket-modal-header app-modal-header">
          <div className="header-left">
            <div className="header-icon-box">
              <LifeBuoy size={22} />
            </div>
            <div>
              <h5>Add Ticket Concern</h5>
              <p>Categorize new support issues</p>
            </div>
          </div>
          <button className="header-close-btn" onClick={() => notshow(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <div className="ticket-modal-body app-modal-body">
          <div className="ticket-input-group">
            <label className="ticket-label">
              Concern Name
            </label>
            <div className="input-wrapper">
              <input
                autoFocus
                onChange={(e) => {
                  setticketName(capitalizeFirstLetter(e.target.value));
                }}
                value={ticketname}
                type="text"
                placeholder="e.g. System Access Issue"
                className="ticket-input"
              />
            </div>
            <div className="ticket-info-note">
              <Info size={14} />
              <span>This category will be visible to support agents.</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="ticket-modal-footer app-modal-footer">
          <button onClick={() => notshow(false)} className="btn-cancel app-modal-secondary">
            Cancel
          </button>
          <button onClick={handleClick} className="btn-save app-modal-primary">
            <ShieldCheck size={18} className="me-2" /> 
            Save Concern
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default TicketModal;