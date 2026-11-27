import React, { useState, useEffect } from "react";
import CompanynModal from "./CompanyModal";
import { Modal, Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { FaBuilding, FaPlus, FaGlobe, FaEnvelope, FaPhone, FaMapMarkerAlt, FaIdCard, FaHashtag } from 'react-icons/fa';
import { API } from "../../services/FirebaseConfig";

export default function Company() {
  const partnerId = localStorage.getItem("partnerId");
  const [showModal, setShowModal] = useState(false);
  const [showGlobalCompany, setShowGlobalCompany] = useState(false);
  const { hasPermission } = usePermissions();

  const [companyDetails, setCompanyDetails] = useState({
    companyname: "",
    companyaddress: "",
    companymobile: "",
    companygmail: "",
    companycity: "",
    companypincode: "",
    companycode: "global",
    companyGSTIN: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCompanyDetails({ ...companyDetails, [name]: value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post(`/master/globalcompany`, {
        ...companyDetails,
        partnerId: partnerId,
      });
      if (response.status !== 200) {
        return toast.error("Failed to add global company");
      }
      toast.success("Global company added successfully!");
      setShowGlobalCompany(false);
    } catch (e) {
      console.log(e);
      toast.error("Error adding global company");
    }
  };

  const [arraycompany, setArraycompany] = useState([]);

  const fetchCompany = async () => {
    try {
      const response = await API.get(`/master/company?partnerId=${partnerId}`);
      if (response.status !== 200)
        return toast.error("Failed to load Companies");

      const data = response.data
      setArraycompany(data);
    } catch (e) {
      console.log(e);
      toast.error("Error fetching company data");
    }
  };

  useEffect(() => {
    fetchCompany();
  }, []);

  return (
    <div className="company-dashboard-wrapper master-Company master-screen">
      
      
      {/* Header Card */}
      <div className="company-header-card">
        <div className="title-area">
          <div className="icon-circle">
            <FaBuilding />
          </div>
          <div className="text-content">
            <h2>Company Management</h2>
            <p>Directory of registered company locations and contact details</p>
          </div>
        </div>
        <div className="action-buttons">
          <button
            onClick={() => setShowGlobalCompany(true)}
            className="btn-global"
          >
            <FaGlobe /> Global Setup
          </button>
          <button
            onClick={() =>
              hasPermission("ADD_COMPANY")
                ? setShowModal(true)
                : alert("Permission Denied")
            }
            className="btn-add"
          >
            <FaPlus /> Add Company
          </button>
        </div>
      </div>

      <CompanynModal show={showModal} notshow={() => setShowModal(false)} />

      {/* Table Section */}
      <div className="company-table-container">
        <div className="table-responsive-custom">
          <table className="company-styled-table">
            <thead>
              <tr>
                <th className="hide-mobile"><FaHashtag /> S. No.</th>
                <th>Code</th>
                <th><FaBuilding /> Company Name</th>
                <th className="hide-tablet"><FaMapMarkerAlt /> Address</th>
                <th className="hide-mobile"><FaEnvelope /> Email</th>
                <th><FaPhone /> Mobile</th>
                <th className="hide-tablet">Pincode</th>
                <th className="hide-mobile">City</th>
              </tr>
            </thead>

            <tbody>
              {arraycompany.length > 0 ? (
                arraycompany.map(
                  ({ name, address, mobile, city, email, pincode, code }, index) => (
                    <tr key={name}>
                      <td className="hide-mobile sn-cell">{index + 1}</td>
                      <td className="code-cell"><span className="badge-code">{code}</span></td>
                      <td className="name-cell">
                        <span className="name-link">{name}</span>
                      </td>
                      <td className="hide-tablet address-cell">{address}</td>
                      <td className="hide-mobile">{email}</td>
                      <td>{mobile}</td>
                      <td className="hide-tablet">{pincode}</td>
                      <td className="hide-mobile">{city}</td>
                    </tr>
                  )
                )
              ) : (
                <tr>
                  <td colSpan="8" className="empty-state">No company records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bootstrap Modal - Redesigned via CSS */}
      <Modal 
        show={showGlobalCompany} 
        onHide={() => setShowGlobalCompany(false)}
        centered
        className="custom-global-modal app-themed-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title><FaGlobe /> Add Global Company</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit} className="custom-form">
            <div className="form-grid">
              <Form.Group className="mb-3">
                <Form.Label>Company Name</Form.Label>
                <Form.Control type="text" name="companyname" value={companyDetails.companyname} onChange={handleChange} required placeholder="Enter name" />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Company GSTIN</Form.Label>
                <Form.Control type="text" name="companyGSTIN" value={companyDetails.companyGSTIN} onChange={handleChange} required placeholder="GST Number" />
              </Form.Group>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control as="textarea" rows={2} name="companyaddress" value={companyDetails.companyaddress} onChange={handleChange} required />
            </Form.Group>

            <div className="form-grid">
              <Form.Group className="mb-3">
                <Form.Label>Gmail</Form.Label>
                <Form.Control type="email" name="companygmail" value={companyDetails.companygmail} onChange={handleChange} required />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Mobile</Form.Label>
                <Form.Control type="text" name="companymobile" value={companyDetails.companymobile} onChange={handleChange} required />
              </Form.Group>
            </div>

            <div className="form-grid">
              <Form.Group className="mb-3">
                <Form.Label>City</Form.Label>
                <Form.Control type="text" name="companycity" value={companyDetails.companycity} onChange={handleChange} required />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Pincode</Form.Label>
                <Form.Control type="text" name="companypincode" value={companyDetails.companypincode} onChange={handleChange} required />
              </Form.Group>
            </div>

            <div className="modal-actions">
              <Button variant="light" onClick={() => setShowGlobalCompany(false)}>Cancel</Button>
              <Button variant="success" type="submit">Save Global Company</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      
    </div>
  );
}