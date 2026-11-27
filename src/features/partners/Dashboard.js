import { exportWorkbook } from '../../shared/exportWorkbook';
import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Row, Col, Badge, Table } from "react-bootstrap";
import { API } from "../../services/FirebaseConfig";
import { toast } from "react-toastify";
import "./Dashboard.css";
import PartnerNotifications from "./PartnerNotifications";
import PayrollConnectionSettings from "../payroll/PayrollConnectionSettings";

const Dashboard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [viewPartner, setViewPartner] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [tableData, setTableData] = useState([]);
  const [uploadFile, setUploadFile] = useState(false);
  const [datatoUpload, setDataToUpload] = useState(null);
  const [partnerId, setPartnerId] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [selectedUploadPartner, setSelectedUploadPartner] = useState(null);

  const [partnerData, setPartnerData] = useState({
    name: "",
    companyname: "",
    phone: "",
    address: "",
    email: "",
    gstin: "",
    isWhatsapp: false,
    isEmail: false,
    isPayment: false,
    whatsappApi: "",
    whatsappPort: "",
    emailhost: "",
    emailport: "",
    keyid: "",
    keysecret: "",
    status: "Active",
    state: "",
    pincode: "",
  });

  const resetForm = () => {
    setSelectedPartner(null);
    setPartnerData({
      name: "",
      companyname: "",
      phone: "",
      address: "",
      email: "",
      gstin: "",
      isWhatsapp: false,
      isEmail: false,
      isPayment: false,
      whatsappApi: "",
      emailhost: "",
      emailport: "",
      keyid: "",
      keysecret: "",
      status: "Active",
      state: "",
      pincode: "",
    });
  };

  const downloadBulkTemplate = () => {
    const sampleRow = {
      BBUSERNAME: "SUB001",
      "Subscriber ID": "SUB001",
      "Full Name": "Rahul Sharma",
      "Primary Mobile": "9876543210",
      "Alternate Mobile": "",
      Email: "rahul@example.com",
      Address: "House No. 12, Main Road",
      City: "Delhi",
      State: "Delhi",
      "Company Name": "Demo Company",
      Pincode: "110001",
      "Created At": "2026-05-11",
      "Plan Name": "50 Mbps Unlimited",
      "Plan Amount": 599,
      "Activation Date": "2026-05-11",
      "Expiry Date": "2026-06-11",
      "Due Amount": 0,
      ISP: "Demo ISP",
      "Plan Code": "PLAN50",
      Bandwidth: "50 Mbps",
      "Security Deposit": 0,
      "Connection Type": "FTTH",
      "Installed By": "Admin",
      "Lead By": "",
      "Action By": "Admin",
    };

    exportWorkbook([sampleRow], "Bulk Subscribers", "bulk-subscriber-upload-template.xlsx");
  };

  const handleSaveplan = async () => {
    if (selectedPartner) {
      try {
        const response = await API.put(`/partner/${selectedPartner}`, {
          partnerData,
        });
        if (response.status === 200) {
          toast.success(`${partnerData.companyname} updated successfully`);
          setIsModalOpen(false);
          fetchData();
          resetForm();
        }
      } catch (e) {
        console.log(e);
      }
      return;
    }
    try {
      const response = await API.post(`/partner`, { partnerData });
      if (response.status === 200) {
        toast.success(`${partnerData.companyname} added successfully`);
        setIsModalOpen(false);
        fetchData();
        resetForm();
      }
    } catch (e) {
      console.log(e);
    }
  };

  const uploadData = async () => {
    if (!partnerId) {
      toast.error("Please select a partner");
      return;
    }

    if (!datatoUpload) {
      toast.error("Please select an Excel file");
      return;
    }

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append("file", datatoUpload);
      formData.append("partnerId", partnerId);

      const response = await API.post(`/subscriber/bulkuserupload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(`Upload completed: ${response.data.inserted} users added`);
      setUploadFile(false);
      setDataToUpload(null);
      setPartnerId("");
      setSelectedUploadPartner(null);
    } catch (error) {
      const failedRows = error.response?.data?.failedRows || [];
      const message = error.response?.data?.message || "Upload failed";

      toast.error(message);

      if (failedRows.length) {
        console.table(failedRows);
      }

      console.error("Upload failed:", error.response?.data || error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const fetchData = async () => {
    try {
      const response = await API.get(`/partner`);
      setTableData(response.data);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = tableData.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.companyname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterStatus === "all" ||
      item.status.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const getInitials = (name) =>
    name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
      : "??";

  const handleEdit = (id) => {
    setSelectedPartner(id);
    const partner = tableData.find((item) => item._id === id);
    setPartnerData(partner);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      const response = await API.delete(`/partner/${id}`);
      if (response.status === 200) {
        toast.success("Partner Deleted");
        fetchData();
      }
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="dashboard-wrapper bg-light min-vh-100 pb-5">
      

      {/* Header Section */}
      <div className="bg-white border-bottom py-4 mb-4">
        <div className="container-fluid px-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h4 className="fw-bold mb-1">Partner Management</h4>
              <p className="text-muted small mb-0">
                Monitor and update your business ecosystem
              </p>
            </div>
            <Button
              variant="primary"
              className="d-flex align-items-center gap-2 shadow-sm"
              onClick={() => setIsModalOpen(true)}
            >
              <span className="fs-5">+</span> Add New Partner
            </Button>
            <Button
              variant="outline-primary"
              className="d-flex align-items-center gap-2 shadow-sm"
              onClick={() => {
                setPartnerId("");
                setSelectedUploadPartner(null);
                setUploadFile(true);
              }}
            >
              Bulk Upload
            </Button>
          </div>
        </div>
      </div>

      <div className="container-fluid px-4">
        {/* Stats Section */}
        <Row className="g-3 mb-4">
          {[
            {
              title: "Total Partners",
              count: tableData.length,
              icon: "👥",
              color: "blue",
            },
            {
              title: "Active Partners",
              count: "142",
              icon: "✅",
              color: "green",
            },
            {
              title: "Total Revenue",
              count: "₹25,236",
              icon: "💰",
              color: "purple",
            },
          ].map((card, i) => (
            <Col key={i} xs={12} md={4}>
              <div className="stats-card p-3 shadow-sm border-0 h-100 bg-white rounded-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div className={`icon-box ${card.color}`}>{card.icon}</div>
                  <Badge bg="soft-success" className="text-success">
                    +12%
                  </Badge>
                </div>
                <div className="mt-3">
                  <p className="text-muted small fw-medium mb-1">
                    {card.title}
                  </p>
                  <h3 className="fw-bold mb-0">{card.count}</h3>
                </div>
              </div>
            </Col>
          ))}
        </Row>

        {/* Filters & Table */}
        <div className="bg-white shadow-sm rounded-3 overflow-hidden border">
          <div className="p-3 border-bottom bg-white">
            <Row className="g-3 align-items-center">
              <Col xs={12} md={6} lg={4}>
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0 text-muted">
                    🔍
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search name, company, email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </Col>
              <Col xs={12} md={4} lg={2} className="ms-auto text-end">
                <Form.Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="form-select"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Col>
            </Row>
          </div>

          <div className="table-responsive">
            <Table hover className="align-middle mb-0 custom-table">
              <thead className="bg-light">
                <tr>
                  <th className="ps-4">Partner</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row, index) => (
                  <tr key={index}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className="avatar-circle">
                          {getInitials(row.name)}
                        </div>
                        <div className="fw-semibold text-dark">{row.name}</div>
                      </div>
                    </td>
                    <td>{row.companyname}</td>
                    <td className="text-muted small">{row.email}</td>
                    <td>
                      <Badge
                        className={`status-pill ${row.status.toLowerCase()}`}
                      >
                        {row.status}
                      </Badge>
                    </td>
                    <td className="text-end pe-4">
                      <div className="d-flex justify-content-end gap-2">
                        <button
                          className="btn-icon view"
                          type="button"
                          title="View partner details"
                          aria-label={`View ${row.name || "partner"} details`}
                          onClick={() => setViewPartner(row)}
                        >
                          👁️
                        </button>
                        <button
                          className="btn-icon edit"
                          onClick={() => handleEdit(row._id)}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon delete"
                          onClick={() => handleDelete(row._id)}
                        >
                          🗑️
                        </button>
                        <button
                          className="btn-icon more"
                          onClick={() => {
                            setPartnerId(row._id);
                            setSelectedUploadPartner(row);
                            setUploadFile(true);
                          }}
                          title="Bulk upload subscribers"
                        >
                          📊
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal className="app-themed-modal"
        show={isModalOpen}
        onHide={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">
            {selectedPartner ? "Edit Partner" : "Add New Partner"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="px-4">
          <Form>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-bold">Partner Name</Form.Label>
                <Form.Control
                  type="text"
                  value={partnerData.name}
                  onChange={(e) =>
                    setPartnerData({ ...partnerData, name: e.target.value })
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-bold">Company Name</Form.Label>
                <Form.Control
                  type="text"
                  value={partnerData.companyname}
                  onChange={(e) =>
                    setPartnerData({
                      ...partnerData,
                      companyname: e.target.value,
                    })
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-bold">Mobile</Form.Label>
                <Form.Control
                  type="text"
                  value={partnerData.phone}
                  onChange={(e) =>
                    setPartnerData({ ...partnerData, phone: e.target.value })
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-bold">Email</Form.Label>
                <Form.Control
                  type="email"
                  value={partnerData.email}
                  onChange={(e) =>
                    setPartnerData({ ...partnerData, email: e.target.value })
                  }
                />
              </Col>
              <Col md={12}>
                <Form.Label className="small fw-bold">Address</Form.Label>
                <Form.Control
                  type="text"
                  value={partnerData.address}
                  onChange={(e) =>
                    setPartnerData({ ...partnerData, address: e.target.value })
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-bold">State</Form.Label>
                <Form.Control
                  type="text"
                  value={partnerData.state}
                  onChange={(e) =>
                    setPartnerData({ ...partnerData, state: e.target.value })
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-bold">Pincode</Form.Label>
                <Form.Control
                  type="text"
                  value={partnerData.pincode}
                  onChange={(e) =>
                    setPartnerData({ ...partnerData, pincode: e.target.value })
                  }
                />
              </Col>
            </Row>

            <hr className="my-4" />
            <h6 className="fw-bold mb-3">Service Settings</h6>

            <div className="service-grid">
              <Form.Check
                type="switch"
                label="WhatsApp Service"
                checked={partnerData.isWhatsapp}
                onChange={(e) =>
                  setPartnerData({
                    ...partnerData,
                    isWhatsapp: e.target.checked,
                  })
                }
              />
              {partnerData.isWhatsapp && (
                <>
                  <Form.Control
                    className="mt-2"
                    placeholder="API Key"
                    value={partnerData.whatsappApi}
                    onChange={(e) =>
                      setPartnerData({
                        ...partnerData,
                        whatsappApi: e.target.value,
                      })
                    }
                  />

                  <Form.Control
                    className="mt-2"
                    type="text"
                    placeholder="Running Port"
                    value={partnerData.whatsappPort}
                    onChange={(e) =>
                      setPartnerData({
                        ...partnerData,
                        whatsappPort: e.target.value,
                      })
                    }
                  />
                </>
              )}

              <Form.Check
                type="switch"
                className="mt-3"
                label="Email Service"
                checked={partnerData.isEmail}
                onChange={(e) =>
                  setPartnerData({ ...partnerData, isEmail: e.target.checked })
                }
              />
              {partnerData.isEmail && (
                <Row className="g-2 mt-1">
                  <Col>
                    <Form.Control
                      placeholder="Host"
                      value={partnerData.emailhost}
                      onChange={(e) =>
                        setPartnerData({
                          ...partnerData,
                          emailhost: e.target.value,
                        })
                      }
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      placeholder="Port"
                      value={partnerData.emailport}
                      onChange={(e) =>
                        setPartnerData({
                          ...partnerData,
                          emailport: e.target.value,
                        })
                      }
                    />
                  </Col>
                </Row>
              )}

              <Form.Check
                type="switch"
                className="mt-3"
                label="Online Payments"
                checked={partnerData.isPayment}
                onChange={(e) =>
                  setPartnerData({
                    ...partnerData,
                    isPayment: e.target.checked,
                  })
                }
              />
              {partnerData.isPayment && (
                <Row className="g-2 mt-1">
                  <Col>
                    <Form.Control
                      placeholder="Key ID"
                      value={partnerData.keyid}
                      onChange={(e) =>
                        setPartnerData({
                          ...partnerData,
                          keyid: e.target.value,
                        })
                      }
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      placeholder="Key Secret"
                      value={partnerData.keysecret}
                      onChange={(e) =>
                        setPartnerData({
                          ...partnerData,
                          keysecret: e.target.value,
                        })
                      }
                    />
                  </Col>
                </Row>
              )}
            </div>
          </Form>
          {selectedPartner && String(selectedPartner) === String(localStorage.getItem("partnerId")) && <PartnerNotifications key={`notifications-${selectedPartner}`} />}
          {selectedPartner && (
            String(selectedPartner) === String(localStorage.getItem("partnerId"))
              ? <PayrollConnectionSettings key={selectedPartner} />
              : <div className="alert alert-info mt-4 mb-0">DudePayroll integration is managed from this partner’s signed-in account. Sign in to that partner to connect or update payroll.</div>
          )}
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="light" onClick={() => setIsModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveplan}>
            {selectedPartner ? "Update Partner" : "Save Partner"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal className="app-themed-modal" show={!!viewPartner} onHide={() => setViewPartner(null)} centered size="lg" aria-labelledby="partner-details-title">
        <Modal.Header closeButton className="border-0">
          <Modal.Title id="partner-details-title" className="fw-bold">Partner Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="px-4">
          {viewPartner && <>
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="avatar-circle">{getInitials(viewPartner.name)}</div>
              <div><h5 className="fw-bold mb-1">{viewPartner.name || 'Unnamed partner'}</h5><span className="text-muted small">{viewPartner.companyname || '—'}</span></div>
              <Badge className={`status-pill ms-auto ${(viewPartner.status || '').toLowerCase()}`}>{viewPartner.status || '—'}</Badge>
            </div>
            <Row as="dl" className="g-3 mb-4">
              {[
                ['Mobile', viewPartner.phone], ['Email', viewPartner.email],
                ['Address', viewPartner.address], ['State', viewPartner.state],
                ['Pincode', viewPartner.pincode], ['GSTIN', viewPartner.gstin],
              ].map(([label, value]) => <Col sm={6} key={label}><dt className="small text-muted mb-1">{label}</dt><dd className="mb-0 text-break">{value || '—'}</dd></Col>)}
            </Row>
            <h6 className="fw-bold border-top pt-3">Service Settings</h6>
            <div className="d-flex flex-wrap gap-2 mt-3">
              {[['WhatsApp', viewPartner.isWhatsapp], ['Email', viewPartner.isEmail], ['Online Payments', viewPartner.isPayment]].map(([label, enabled]) => <span key={label} className="bg-light rounded px-3 py-2 small">{label}: <strong>{enabled ? 'Enabled' : 'Disabled'}</strong></span>)}
            </div>
          </>}
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="light" onClick={() => setViewPartner(null)}>Close</Button>
          <Button variant="primary" onClick={() => { const id = viewPartner._id; setViewPartner(null); handleEdit(id); }}>Edit Partner</Button>
        </Modal.Footer>
      </Modal>

      {/* Upload Modal */}
      <Modal className="app-themed-modal"
        show={uploadFile}
        onHide={() => setUploadFile(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton className="bulk-modal-header">
          <Modal.Title className="fw-bold">Bulk Subscriber Upload</Modal.Title>
        </Modal.Header>

        <Modal.Body className="bulk-modal-body">
          <div className="bulk-upload-hero">
            <div>
              <h6>Upload subscribers by partner</h6>
              <p>
                Use the predefined Excel format so every column matches your
                backend importer.
              </p>
            </div>

            <Button variant="outline-primary" onClick={downloadBulkTemplate}>
              Download Template
            </Button>
          </div>

          {selectedUploadPartner && (
            <div className="selected-partner-box">
              <span>Selected Partner</span>
              <strong>{selectedUploadPartner.companyname}</strong>
            </div>
          )}

          <Row className="g-3 mt-2">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold">
                  Target Partner
                </Form.Label>
                <Form.Select
                  value={partnerId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setPartnerId(id);
                    setSelectedUploadPartner(
                      tableData.find((p) => p._id === id) || null,
                    );
                  }}
                >
                  <option value="">Select Partner</option>
                  {tableData.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.companyname}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold">Excel File</Form.Label>
                <Form.Control
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => setDataToUpload(e.target.files[0])}
                />
              </Form.Group>
            </Col>
          </Row>

          <div className="bulk-upload-note">
            Required columns: <strong>Subscriber ID</strong>,{" "}
            <strong>Full Name</strong>,<strong> Primary Mobile</strong>,{" "}
            <strong>Activation Date</strong>, and
            <strong> Expiry Date</strong>.
          </div>
        </Modal.Body>

        <Modal.Footer className="border-0">
          <Button variant="light" onClick={() => setUploadFile(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={uploadData}
            disabled={isUploading || !partnerId || !datatoUpload}
          >
            {isUploading ? "Uploading..." : "Start Upload"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Dashboard;
