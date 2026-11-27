import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import RemarkFollowModal from "./RemarkFollowModal";
import { API } from "../../services/FirebaseConfig";
import { MessageSquareText, Plus, Calendar, Hash, ChevronRight } from "lucide-react";

export default function RemarksFollow() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const [arrayticket, setArrayTicket] = useState([]);

  const fetchRMConcerns = async () => {
    try {
      const response = await API.get(`/master/remark-follow?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to Load Concerns");

      setArrayTicket(response.data);
    } catch (e) {
      console.error(e);
      toast.error("Network Error: Could not fetch concerns");
    }
  };

  useEffect(() => {
    fetchRMConcerns();
  }, []);

  return (
    <div className="rm-container master-RemarksFollow master-screen">
      
      
      {/* Dynamic Header Section */}
      <div className="rm-header-card">
        <div className="rm-header-info">
          <div className="rm-icon-wrapper">
            <MessageSquareText size={24} />
          </div>
          <div>
            <h5 className="rm-title">Remark & Follow-up Concerns</h5>
            <p className="rm-subtitle">Define categories for ticketing and follow-up tracking</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowModal(true)}
          className="rm-add-btn"
        >
          <Plus size={18} />
          <span>Add Concern</span>
        </button>
      </div>

      {/* Modal Integration */}
      <RemarkFollowModal 
        show={showModal} 
        notshow={(success) => {
          setShowModal(false);
          if(success === true) fetchRMConcerns(); // Refresh list on success
        }} 
      />

      {/* Responsive Content Area */}
      <div className="rm-content-wrapper">
        <div className="rm-table-responsive">
          <table className="rm-table">
            <thead>
              <tr>
                <th><Hash size={14} className="me-1" /> S.No.</th>
                <th>Concern Name</th>
                <th><Calendar size={14} className="me-1" /> Added On</th>
                <th className="desktop-only">Status</th>
              </tr>
            </thead>

            <tbody>
              {arrayticket.length > 0 ? (
                arrayticket.map(({ name, createdAt }, index) => (
                  <tr key={name || index}>
                    <td className="rm-td-index">
                      <span className="mobile-label">Index:</span>
                      {index + 1}
                    </td>
                    <td className="rm-td-name">
                      <span className="mobile-label">Concern:</span>
                      <span className="rm-name-highlight">{name}</span>
                    </td>
                    <td className="rm-td-date">
                      <span className="mobile-label">Date:</span>
                      {new Date(createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="desktop-only">
                      <div className="rm-status-badge">Active</div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="rm-empty-state">
                    <div className="empty-content">
                      <MessageSquareText size={40} />
                      <p>No concerns available. Start by adding a new one.</p>
                    </div>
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