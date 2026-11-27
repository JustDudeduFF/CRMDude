import React, { useState, useEffect } from "react";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import DebitCreditNoteModal from "./DebitCreditNoteModal";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { FaRupeeSign, FaPlus, FaCalendarAlt, FaHashtag, FaInfoCircle } from 'react-icons/fa';

export default function DebitCreditNotesConcern() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arrayticket, setArrayTicket] = useState([]);

  const fetchDBCocerns = async () => {
    try {
      const response = await API.get(`/master/debit-credit?partnerId=${partnerId}`);

      if (response.status !== 200)
        return toast.error("Failed to Load Particulars");

      setArrayTicket(response.data);
    } catch (e) {
      console.log(e);
      toast.error("Error fetching data");
    }
  };

  useEffect(() => {
    fetchDBCocerns();
  }, []);

  return (
    <div className="dc-container master-DebitCreditNotesConcern master-screen">
      
      
      {/* Header Section */}
      <div className="dc-header-card">
        <div className="dc-title-section">
          <div className="dc-icon-circle">
            <FaRupeeSign />
          </div>
          <div>
            <h5 className="dc-main-title">Debit & Credit Particulars</h5>
            <p className="dc-subtitle">Manage accounting categories and transaction reasons</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_DEBIT_CREDIT_CONCERN")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="dc-add-btn"
        >
          <FaPlus /> <span>Add Concern</span>
        </button>
      </div>

      <DebitCreditNoteModal
        show={showModal}
        notshow={() => {
          setShowModal(false);
          fetchDBCocerns(); // Refresh list after adding
        }}
      />

      {/* Table Section */}
      <div className="dc-table-wrapper">
        <div className="dc-table-responsive">
          <table className="dc-custom-table">
            <thead>
              <tr>
                <th><FaHashtag className="me-2" />S. No.</th>
                <th><FaInfoCircle className="me-2" />Particular Name</th>
                <th><FaCalendarAlt className="me-2" />Added On</th>
              </tr>
            </thead>

            <tbody>
              {arrayticket.length > 0 ? (
                arrayticket.map(({ name, createdAt }, index) => (
                  <tr key={index}>
                    <td className="dc-sn-cell">
                      <span className="mobile-label">S.No:</span>
                      {index + 1}
                    </td>
                    <td className="dc-name-cell">
                      <span className="mobile-label">Name:</span>
                      <span className="dc-particular-link">{name}</span>
                    </td>
                    <td className="dc-date-cell">
                      <span className="mobile-label">Date:</span>
                      {new Date(createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="dc-empty-state">
                    No Concerns Available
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