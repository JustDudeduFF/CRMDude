import { capitalizeFirstLetter } from './formatName';
import React, { useState } from "react";
import { toast } from "react-toastify";
import { 
  FaBuilding, FaIdBadge, FaPhoneAlt, FaEnvelope, 
  FaMapMarkedAlt, FaCity, FaMapPin, FaTimes, FaCalendarAlt 
} from 'react-icons/fa';
import { API } from "../../services/FirebaseConfig";

const CompanynModal = ({ show, notshow }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [companycode, setcompanycode] = useState("");
  const [companyname, setcompanyName] = useState("");
  const [companyaddress, setcompanyaddress] = useState("");
  const [companygmail, setcompanygmail] = useState("");
  const [companymobile, setcompanymobile] = useState("");
  const [companycity, setcompanycity] = useState("");
  const [companypincode, setcompanypincode] = useState("");


  const handleClick = async () => {
    const data = {
      code: companycode,
      name: companyname,
      address: companyaddress,
      email: companygmail,
      mobile: companymobile,
      city: companycity,
      pincode: companypincode,
      partnerId,
    };

    try {
      const response = await API.post(`/master/company?partnerId=${partnerId}`, data);

      if (response.status !== 200)
        return toast.error("Failed to Add Company");

      toast.success("Company added successfully!");
      setTimeout(() => notshow(true), 1000);
    } catch (e) {
      console.log(e);
      toast.error("An error occurred while adding company");
    }
  };

  if (!show) return null;

  return (
    <div className="modern-modal-overlay app-modal-overlay master-CompanyModal master-screen">
      <div className="modern-modal-container app-modal-surface">
        {/* Header */}
        <div className="modern-modal-header app-modal-header">
          <div className="header-info">
            <div className="header-icon"><FaBuilding /></div>
            <div>
              <h5>Add New Company</h5>
              <p className="d-none d-sm-block">Register a new business entity in the system</p>
            </div>
          </div>
          <button className="close-x" onClick={notshow}><FaTimes /></button>
        </div>

        {/* Form Body */}
        <div className="modern-modal-body app-modal-body">
          <form className="modern-grid-form">
            
            <div className="form-item span-4">
              <label><FaIdBadge /> Company Code</label>
              <input 
                onChange={(e) => setcompanycode(e.target.value)}
                type="text" placeholder="e.g. CMP-01" 
              />
            </div>

            <div className="form-item span-8">
              <label><FaBuilding /> Company Name</label>
              <input 
                onChange={(e) => setcompanyName(capitalizeFirstLetter(e.target.value))}
                type="text" placeholder="e.g. Global Solutions Ltd" 
              />
            </div>

            <div className="form-item span-12">
              <label><FaMapMarkedAlt /> Office Address</label>
              <input 
                onChange={(e) => setcompanyaddress(e.target.value)}
                type="text" placeholder="Full street address, suite, or building" 
              />
            </div>

            <div className="form-item span-6">
              <label><FaEnvelope /> Business Email</label>
              <div className="input-with-prefix">
                <span className="prefix">@</span>
                <input 
                  onChange={(e) => setcompanygmail(e.target.value)}
                  type="email" placeholder="hr@company.com" 
                />
              </div>
            </div>

            <div className="form-item span-6">
              <label><FaPhoneAlt /> Contact Mobile</label>
              <div className="input-with-prefix">
                <span className="prefix">+91</span>
                <input 
                  onChange={(e) => setcompanymobile(e.target.value)}
                  type="text" placeholder="98765 43210" 
                />
              </div>
            </div>

            <div className="form-item span-4">
              <label><FaCity /> City</label>
              <input 
                onChange={(e) => setcompanycity(e.target.value)}
                type="text" placeholder="City name" 
              />
            </div>

            <div className="form-item span-4">
              <label><FaMapPin /> Pincode</label>
              <input 
                onChange={(e) => setcompanypincode(e.target.value)}
                type="text" placeholder="6-digit code" 
              />
            </div>

            <div className="form-item span-4">
              <label><FaCalendarAlt /> Effective From</label>
              <input type="date" className="date-input" />
            </div>

          </form>
        </div>

        {/* Footer Actions */}
        <div className="modern-modal-footer app-modal-footer">
          <button className="btn-cancel app-modal-secondary" onClick={notshow}>Cancel</button>
          <button className="btn-submit app-modal-primary" onClick={handleClick}>Register Company</button>
        </div>
      </div>

      

      
    </div>
  );
};

export default CompanynModal;