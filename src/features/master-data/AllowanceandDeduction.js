import React, { useState, useEffect } from "react";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import DebitCreditNoteModal from "./DebitCreditNoteModal";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import {
  FaRupeeSign,
  FaPlus,
  FaCalendarAlt,
  FaHashtag,
  FaInfoCircle,
  FaEdit,
  FaTrash,
} from "react-icons/fa";

export default function AllowanceAndDeduction() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const { hasPermission } = usePermissions();
  const [arrayallowanceAnddeduciton, setArrayallowanceAnddeduciton] = useState(
    [],
  );

  const fetchAllowanceandDeduction = async () => {
    try {
      const response = await API.get(
        `/master/allowance-deduction?partnerId=${partnerId}`,
      );

      if (response.status !== 200)
        return toast.error("Failed to Load Particulars");

      setArrayallowanceAnddeduciton(response.data);
    } catch (e) {
      console.log(e);
      toast.error("Error fetching data");
    }
  };

  useEffect(() => {
    fetchAllowanceandDeduction();
  }, []);

  return (
    <div className="dc-container master-AllowanceandDeduction master-screen">
      

      {/* Header Section */}
      <div className="dc-header-card">
        <div className="dc-title-section">
          <div className="dc-icon-circle">
            <FaRupeeSign />
          </div>
          <div>
            <h5 className="dc-main-title">Allowance & Deduction Particulars</h5>
            <p className="dc-subtitle">
              Manage allowance and deduction categories
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            hasPermission("ADD_ALLOWANCE_DEDUCTION_CONCERN")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="dc-add-btn"
        >
          <FaPlus /> <span>Add Category</span>
        </button>
      </div>

      <DebitCreditNoteModal
        show={showModal}
        notshow={() => {
          setShowModal(false);
          fetchAllowanceandDeduction(); // Refresh list after adding
        }}
      />

      {/* Table Section */}
      <div className="dc-table-wrapper">
        <div className="dc-table-responsive">
          <table className="dc-custom-table">
            <thead>
              <tr>
                <th>
                  <FaHashtag className="me-2" />
                  S. No.
                </th>
                <th>
                  <FaInfoCircle className="me-2" />
                  Category Name
                </th>
                <th>
                  <FaInfoCircle className="me-2" />
                  Type{" "}
                </th>

                <th>
                  <FaCalendarAlt className="me-2" />
                  Added On
                </th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {arrayallowanceAnddeduciton.length > 0 ? (
                arrayallowanceAnddeduciton.map(
                  ({ title, type, createdAt }, index) => (
                    <tr key={index}>
                      <td className="dc-sn-cell">
                        <span className="mobile-label">S.No:</span>
                        {index + 1}
                      </td>
                      <td className="dc-name-cell">
                        <span className="mobile-label">Name:</span>
                        <span className="dc-particular-link">{title}</span>
                      </td>
                      <td className="dc-name-cell">
                        <span className="mobile-label">Type:</span>
                        <span className="dc-particular-link">{type}</span>
                      </td>
                      <td className="dc-date-cell">
                        <span className="mobile-label">Date:</span>
                        {new Date(createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td><FaEdit/> <FaTrash className="ms-4"/></td>
                    </tr>
                  ),
                )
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
