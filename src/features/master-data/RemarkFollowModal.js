import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { toast } from "react-toastify";
import { API } from "../../services/FirebaseConfig";
import { MessageSquareText, PlusCircle, X, AlertCircle } from "lucide-react";

const RemarkFollowModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [ticketname, setticketName] = useState("");


  const handleClick = async () => {
    if (!ticketname.trim()) {
      return toast.warn("Please enter a concern name");
    }

    const data = {
      name: ticketname,
      partnerId: partnerId,
      code: ticketname,
    };

    try {
      const response = await API.post(`/master/remark-follow?partnerId=${partnerId}`, data);

      if (response.status !== 200)
        return toast.error("Failed to Add Concern");
      
      toast.success("Concern added successfully");
      setTimeout(() => notshow(true), 800);
    } catch (e) {
      console.error(e);
      toast.error("An error occurred");
    }
  };

  if (!show) return null;

  return (
    <div className="remark-modal-overlay app-modal-overlay master-RemarkFollowModal master-screen">
      <div className="remark-modal-card app-modal-surface">
        {/* Header Section */}
        <div className="remark-modal-header app-modal-header">
          <div className="remark-header-left">
            <div className="remark-icon-box">
              <MessageSquareText size={22} />
            </div>
            <div>
              <h5>Follow-up Concerns</h5>
              <p>Add new remark or concern category</p>
            </div>
          </div>
          <button className="remark-close-btn" onClick={() => notshow(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Body Section */}
        <div className="remark-modal-body app-modal-body">
          <div className="remark-input-container">
            <label className="remark-label">
              <AlertCircle size={14} className="me-1" /> Concern Name
            </label>
            <input
              autoFocus
              onChange={(e) => {
                setticketName(capitalizeFirstLetter(e.target.value));
              }}
              value={ticketname}
              type="text"
              placeholder="e.g., Billing Discrepancy"
              className="remark-input"
            />
            <small className="remark-helper">
              This name will appear in ticket dropdowns.
            </small>
          </div>
        </div>

        {/* Action Footer */}
        <div className="remark-modal-footer app-modal-footer">
          <button onClick={() => notshow(false)} className="remark-btn-cancel">
            Cancel
          </button>
          <button onClick={handleClick} className="remark-btn-submit">
            <PlusCircle size={18} className="me-2" /> Add Concern
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default RemarkFollowModal;