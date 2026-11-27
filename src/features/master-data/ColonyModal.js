import { capitalizeFirstLetter } from './formatName';
import React, { useEffect, useState } from "react";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import { FaMapMarkerAlt, FaCity, FaTimes, FaPlusCircle } from 'react-icons/fa';

const ColonyModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [colonyname, setColonyName] = useState("");
  const [undercompany, setUnderCompany] = useState("");
  const [arraycompany, setArrayCompany] = useState([]);


  const fetchCompany = async () => {
    try {
      const response = await API.get(`/master/company?partnerId=${partnerId}`);
      setArrayCompany(response.data);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    if (show) fetchCompany();
  }, [show]);

  const handleClick = async () => {
    if (!colonyname || !undercompany) {
      return toast.warn("Please fill all fields");
    }

    const Colonydata = {
      name: colonyname,
      undercompany,
      partnerId: partnerId,
      code: colonyname,
    };

    try {
      const response = await API.post(`/master/colony?partnerId=${partnerId}`, Colonydata);

      if (response.status !== 200)
        return toast.error("Failed to add colony");
      
      toast.success("Colony added successfully!");
      setTimeout(() => notshow(true), 1000); // Slight delay for the user to see success
    } catch (e) {
      console.log(e);
      toast.error("Failed to add colony");
    }
  };

  if (!show) return null;

  return (
    <div className="colony-modal-overlay app-modal-overlay master-ColonyModal master-screen">
      <div className="colony-modal-card app-modal-surface">
        {/* Header */}
        <div className="modal-header-custom app-modal-header">
          <div className="title-section">
            <div className="icon-wrapper">
              <FaPlusCircle />
            </div>
            <div>
              <h3>Add Colony</h3>
              <p>Register a new location in the system</p>
            </div>
          </div>
          <button className="close-btn" onClick={notshow}>
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body-custom app-modal-body">
          <div className="input-group-custom">
            <label>
              <FaMapMarkerAlt /> Colony Name
            </label>
            <input
              autoFocus
              value={colonyname}
              onChange={(e) =>
                setColonyName(capitalizeFirstLetter(e.target.value))
              }
              type="text"
              placeholder="e.g. Green Valley"
            />
          </div>

          <div className="input-group-custom">
            <label>
              <FaCity /> Under Company
            </label>
            <div className="select-wrapper">
              <select
                value={undercompany}
                onChange={(e) => setUnderCompany(e.target.value)}
              >
                <option value="">Choose Company...</option>
                {arraycompany.length > 0 ? (
                  arraycompany.map((company, index) => (
                    <option key={index} value={company.name}>
                      {company.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>No Company Available</option>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer-custom app-modal-footer">
          <button className="cancel-btn" onClick={notshow}>
            Cancel
          </button>
          <button className="submit-btn" onClick={handleClick}>
            Create Colony
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default ColonyModal;