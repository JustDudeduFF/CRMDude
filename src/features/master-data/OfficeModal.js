import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { toast } from "react-toastify";
import { API } from "../../services/FirebaseConfig";
import { FaBuilding, FaMapMarkerAlt, FaLocationArrow, FaTimes, FaCheck } from "react-icons/fa";

const OfficeModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem('partnerId');
  const [officename, setOfficeName] = useState('');
  const [officeaddress, setOfficeAddress] = useState('');
  const [officelat, setOfficeLat] = useState('');
  const [officelong, setOfficeLong] = useState('');


  const handleClick = async () => {
    // Basic validation to prevent empty submissions
    if (!officename || !officeaddress) {
      return toast.warn("Office name and address are required");
    }

    const data = {
      name: officename,
      address: officeaddress,
      lat: officelat,
      long: officelong
    };

    try {
      const response = await API.post(`/master/offices?partnerId=${partnerId}`, data);

      // Fixed: response.status check is more reliable than response !== 200
      if (response.status !== 200) {
        return toast.error('Failed to add Office');
      }

      toast.success("Office added successfully");
      setTimeout(() => notshow(true), 800);
    } catch (e) {
      console.log(e);
      toast.error("Internal Server Error");
    }
  };

  if (!show) return null;

  return (
    <div className="office-modal-overlay app-modal-overlay master-OfficeModal master-screen">
      <div className="office-modal-card app-modal-surface">
        {/* Header */}
        <div className="office-modal-header app-modal-header">
          <div className="header-icon-box">
            <FaBuilding />
          </div>
          <div className="header-text">
            <h5>Add Office Location</h5>
            <p>Define a new corporate or branch location</p>
          </div>
          <button className="office-close-x" onClick={() => notshow(false)}>
            <FaTimes />
          </button>
        </div>

        {/* Form Body */}
        <div className="office-modal-body app-modal-body">
          <form className="office-form-grid">
            <div className="office-field full-width">
              <label><FaBuilding className="me-2" /> Office Name</label>
              <input
                autoFocus
                onChange={(e) => setOfficeName(capitalizeFirstLetter(e.target.value))}
                type="text"
                placeholder="e.g. Head Office"
                className="office-input"
                value={officename}
              />
            </div>

            <div className="office-field full-width">
              <label><FaMapMarkerAlt className="me-2" /> Full Address</label>
              <input
                onChange={(e) => setOfficeAddress(e.target.value)}
                type="text"
                placeholder="Street, City, State, Zip"
                className="office-input"
                value={officeaddress}
              />
            </div>

            <div className="office-coords-row">
              <div className="office-field">
                <label><FaLocationArrow className="me-2" /> Latitude</label>
                <input
                  onChange={(e) => setOfficeLat(e.target.value)}
                  type="number"
                  placeholder="0.0000"
                  step="any"
                  className="office-input"
                  value={officelat}
                />
              </div>

              <div className="office-field">
                <label><FaLocationArrow className="me-2" /> Longitude</label>
                <input
                  onChange={(e) => setOfficeLong(e.target.value)}
                  type="number"
                  placeholder="0.0000"
                  step="any"
                  className="office-input"
                  value={officelong}
                />
              </div>
            </div>
          </form>
        </div>

        {/* Actions */}
        <div className="office-modal-footer app-modal-footer">
          <button onClick={() => notshow(false)} className="office-btn-secondary app-modal-secondary">
            Cancel
          </button>
          <button onClick={handleClick} className="office-btn-primary app-modal-primary">
            <FaCheck className="me-2" /> Save Office
          </button>
        </div>
      </div>

      

      
    </div>
  );
};

export default OfficeModal;