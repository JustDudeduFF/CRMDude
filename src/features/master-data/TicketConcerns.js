import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import TicketModal from "./TicketModal";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";
import { LifeBuoy, Plus, Calendar, Tag, AlertCircle, Search } from "lucide-react";

export default function TicketConcerns() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arrayticket, setArrayTicket] = useState([]);

  const fetchTickets = async () => {
    try {
      const response = await API.get(`/master/ticketconcern?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to Load Ticket Concerns");

      setArrayTicket(response.data);
    } catch (e) {
      console.error(e);
      toast.error("An error occurred while fetching concerns.");
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <div className="tc-page-container master-TicketConcerns master-screen">
      
      
      {/* Header Section */}
      <div className="tc-glass-header">
        <div className="tc-header-content">
          <div className="tc-icon-wrapper">
            <LifeBuoy size={28} />
          </div>
          <div className="tc-text-stack">
            <h5 className="tc-main-title">Support Ticket Concerns</h5>
            <p className="tc-sub-title">Define and manage categories for incoming support requests</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_TICKET_CONCERNS")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="tc-action-btn"
        >
          <Plus size={18} />
          <span>Add Concern</span>
        </button>
      </div>

      <TicketModal 
        show={showModal} 
        notshow={(status) => {
            setShowModal(false);
            if(status === true) fetchTickets(); // Refresh list if a new concern was added
        }} 
      />

      {/* Main Content */}
      <div className="tc-table-card">
        <div className="tc-table-responsive">
          <table className="tc-custom-table">
            <thead>
              <tr>
                <th><Tag size={14} className="me-2" /> S. No.</th>
                <th>Concern Name</th>
                <th><Calendar size={14} className="me-2" /> Registered Date</th>
                <th className="desktop-only text-end">Trend</th>
              </tr>
            </thead>

            <tbody>
              {arrayticket.length > 0 ? (
                arrayticket.map(({ ticketname, date }, index) => (
                  <tr key={ticketname || index}>
                    <td className="tc-td-index">
                      <span className="mobile-label">S.No:</span>
                      {index + 1}
                    </td>
                    <td className="tc-td-name">
                      <span className="mobile-label">Concern:</span>
                      <span className="tc-name-link">{ticketname}</span>
                    </td>
                    <td className="tc-td-date">
                      <span className="mobile-label">Date:</span>
                      {new Date(date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="desktop-only text-end">
                      <span className="tc-status-dot"></span>
                      <span className="tc-faint-text">System Active</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="tc-empty-state">
                    <AlertCircle size={32} className="mb-2" />
                    <p>No Ticket Concerns Found</p>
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