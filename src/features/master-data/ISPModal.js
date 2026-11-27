import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { API } from "../../services/FirebaseConfig";
import { FaGlobe, FaBarcode, FaCalendarCheck, FaTimes, FaPlusCircle } from "react-icons/fa";

const ISPModal = ({ show, unShow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [currentDate, setCurrentDate] = useState("");
  const [ispCode, setIspCode] = useState("");
  const [ispName, setIspName] = useState("");

  useEffect(() => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const year = today.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;
    setCurrentDate(formattedDate);
  }, []);

  const handleClick = async () => {
    if (!ispCode || !ispName) {
      return toast.warn("Please fill in all required fields");
    }

    const data = {
      code: ispCode,
      name: ispName,
      date: currentDate,
    };

    try {
      const response = await API.post(`/master/isps?partnerId=${partnerId}`, data);

      if (response.status !== 200)
        return toast.error("Failed to Add ISP");
      
      toast.success("ISP Registered Successfully!");
      setTimeout(() => unShow(true), 800);
    } catch (e) {
      console.log(e);
      toast.error("An error occurred");
    }
  };

  if (!show) return null;

  return (
    <div className="isp-modal-overlay app-modal-overlay master-ISPModal master-screen">
      <div className="isp-modal-card app-modal-surface">
        {/* Header */}
        <div className="isp-modal-header app-modal-header">
          <div className="isp-header-left">
            <div className="isp-icon-box">
              <FaGlobe />
            </div>
            <div>
              <h5>Add New ISP</h5>
              <p>Register a new Internet Service Provider</p>
            </div>
          </div>
          <button className="isp-close-x" onClick={() => unShow(false)}>
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="isp-modal-body app-modal-body">
          <form className="isp-form-grid">
            <div className="isp-input-group col-span-2">
              <label><FaBarcode className="me-2" /> ISP Code</label>
              <input
                onChange={(e) => setIspCode(e.target.value)}
                className="isp-input"
                value={ispCode}
                placeholder="Ex: ISP-001"
              />
            </div>

            <div className="isp-input-group col-span-4">
              <label><FaGlobe className="me-2" /> ISP Name</label>
              <input
                onChange={(e) => setIspName(e.target.value)}
                className="isp-input"
                value={ispName}
                placeholder="Ex: Fiber Connect"
              />
            </div>

            <div className="isp-input-group col-span-6">
              <label><FaCalendarCheck className="me-2" /> ISP Added On</label>
              <input
                type="text"
                value={currentDate}
                onChange={(e) => setCurrentDate(e.target.value)}
                className="isp-input"
              />
            </div>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="isp-modal-footer app-modal-footer">
          <button onClick={() => unShow(false)} className="isp-btn-secondary app-modal-secondary">
            Cancel
          </button>
          <button onClick={handleClick} className="isp-btn-primary app-modal-primary">
            <FaPlusCircle className="me-2" /> Register ISP
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default ISPModal;