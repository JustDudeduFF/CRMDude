import React, { useEffect, useState } from "react";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { Modal } from "react-bootstrap";
import { toast } from "react-toastify";
import { API } from "../../services/FirebaseConfig";
import { LayoutGrid, Plus, Calendar, User, ShieldCheck, X } from "lucide-react";

export default function PlanProvider() {
  const { hasPermission } = usePermissions();
  const partnerId = localStorage.getItem("partnerId");
  const [showmodal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [providerArray, setProviderArray] = useState([]);

  const fetchData = async () => {
    try {
      const response = await API.get(`/master/planprovider?partnerId=${partnerId}`);
      if (response.status === 200) {
        setProviderArray(response.data);
      }
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, [showmodal]);

  const saveProvider = async () => {
    if (!name.trim()) return toast.warn("Provider name is required");

    const data = {
      name: name,
      modifiedby: localStorage.getItem("Name"),
      partnerId: partnerId,
      code: name
    };

    try {
      const response = await API.post(`/master/planprovider?partnerId=${partnerId}`, data);
      if (response.status !== 200) return toast.error("Failed to add Provider");

      toast.success("Provider Added Successfully");
      setShowModal(false);
      setName(""); 
    } catch (e) {
      console.log(e);
      toast.error("Internal Server Error");
    }
  };

  return (
    <div className="plan-provider-wrapper master-PlanProvider master-screen">
      
      
      {/* Dynamic Header */}
      <div className="pp-header">
        <div className="pp-title-section">
          <div className="pp-icon-bg">
            <LayoutGrid size={24} />
          </div>
          <div>
            <h5 className="pp-main-title">Plan Providers</h5>
            <p className="pp-subtitle">Manage service providers and subscription tiers</p>
          </div>
        </div>
        
        <button
          onClick={() =>
            hasPermission("ADD_PLAN")
              ? setShowModal(true)
              : alert("Permission Denied")
          }
          className="pp-add-btn"
        >
          <Plus size={18} /> <span>New Provider</span>
        </button>
      </div>

      {/* Responsive Table/Card Container */}
      <div className="pp-card-container">
        <div className="pp-table-responsive">
          <table className="pp-custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Provider Name</th>
                <th><Calendar size={14} className="me-1" /> Registration Date</th>
                <th><User size={14} className="me-1" /> Modified By</th>
              </tr>
            </thead>
            <tbody>
              {providerArray.length > 0 ? (
                providerArray.map(({ name, createdAt, modifiedby }, index) => (
                  <tr key={index}>
                    <td className="pp-index-cell">
                        <span className="mobile-only-label">S.No: </span>
                        {index + 1}
                    </td>
                    <td className="pp-name-cell">
                        <span className="mobile-only-label">Provider: </span>
                        <span className="pp-highlight">{name}</span>
                    </td>
                    <td className="pp-date-cell">
                        <span className="mobile-only-label">Date: </span>
                        {new Date(createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                        })}
                    </td>
                    <td className="pp-user-cell">
                        <span className="mobile-only-label">Admin: </span>
                        <div className="pp-badge">{modifiedby}</div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="pp-empty">No providers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Styled Modal */}
      <Modal 
        show={showmodal} 
        onHide={() => setShowModal(false)}
        centered
        className="pp-modal app-themed-modal"
      >
        <div className="pp-modal-content">
            <div className="pp-modal-header app-modal-header">
                <h5 className="m-0">Add Plan Provider</h5>
                <button className="close-x" onClick={() => setShowModal(false)}><X size={20}/></button>
            </div>
            <Modal.Body className="py-4">
                <div className="pp-input-group">
                    <label className="pp-label">Provider Name</label>
                    <input
                        onChange={(e) => setName(e.target.value)}
                        className="pp-input"
                        type="text"
                        placeholder="e.g. Premium Health"
                        value={name}
                    />
                </div>
            </Modal.Body>
            <div className="pp-modal-footer app-modal-footer">
                <button onClick={() => setShowModal(false)} className="pp-btn-ghost app-modal-secondary">
                    Cancel
                </button>
                <button onClick={saveProvider} className="pp-btn-solid">
                    <ShieldCheck size={18} className="me-2" /> Confirm Add
                </button>
            </div>
        </div>
      </Modal>

      
    </div>
  );
}