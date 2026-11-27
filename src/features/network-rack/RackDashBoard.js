import './RackDashBoard.css';
import './NetworkTheme.css';
import React, { useEffect, useState } from "react";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";
import { Route, Routes, useNavigate } from "react-router-dom";
import RackDash from "./RackDash";
import RackView from "./RackView";
import { Modal } from "react-bootstrap";
import { toast } from "react-toastify";
import {
  Server,
  Plus,
  ChevronRight,
  Layout,
  MapPin,
  X,
  Menu,
  Pencil,
  Trash2,
} from "lucide-react";

export default function RackDashBoard() {
  const { hasPermission } = usePermissions();
  const canView = hasPermission("VIEW_RACK");
  const partnerId = localStorage.getItem("partnerId");
  const [RackID, setRackId] = useState("");
  const [roomarray, setRoomArray] = useState([]);
  const [showroom, setShowRoom] = useState(false);
  const [rackname, setRackName] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // For Mobile Toggle

  // Edit Office Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingOffice, setEditingOffice] = useState({ officeKey: "", officename: "" });

  const navigate = useNavigate();

  useEffect(() => {
    if (canView) fetchRacks();
  }, [canView]);

  const handleClick = async () => {
    if (!hasPermission("VIEW_RACK") || !hasPermission("UPDATE_RACK")) return;
    try {
      const RoomData = {
        officeKey: rackname.trim().toLowerCase().replace(/\s+/g, "_"),
        officename: rackname.trim(),
        creationdate: new Date().toISOString().split("T")[0],
        createby: localStorage.getItem("contact"),
      };

      const response = await API.post(`/rackinfo/${RackID}/offices`, RoomData);

      if (response.data.success) {
        toast.success("Server/Rack Added!");

        setShowRoom(false);
        setRackName("");
        fetchRacks();
      }
    } catch (error) {
      console.error("Error adding office:", error);
      toast.error(error.response?.data?.message || "Failed to add server/rack");
    }
  };

  // Open Edit Modal
  const openEditOffice = (e, office) => {
    e.stopPropagation();
    if (!hasPermission("UPDATE_RACK")) return;
    setEditingOffice({
      officeKey: office.officeKey,
      officename: office.name,
    });
    setShowEditModal(true);
  };

  // Save Office Name (PUT /api/rackinfo/:id/offices/:officeKey)
  const handleUpdateOffice = async () => {
    if (!hasPermission("VIEW_RACK") || !hasPermission("UPDATE_RACK")) return;
    if (!editingOffice.officename.trim()) {
      toast.error("Office name cannot be empty");
      return;
    }

    try {
      const response = await API.put(
        `/rackinfo/${RackID}/offices/${editingOffice.officeKey}`,
        {
          officename: editingOffice.officename.trim(),
        }
      );

      if (response.data.success) {
        toast.success("Office name updated!");
        setShowEditModal(false);
        fetchRacks();
      }
    } catch (error) {
      console.error("Error updating office:", error);
      toast.error(error.response?.data?.message || "Failed to update office");
    }
  };

  // Delete Office (DELETE /api/rackinfo/:id/offices/:officeKey)
  const handleDeleteOffice = async (e, officeKey, officename) => {
    e.stopPropagation();
    if (!hasPermission("UPDATE_RACK")) return;
    if (!window.confirm(`Are you sure you want to delete rack/office "${officename}"? This will delete all devices inside it.`)) {
      return;
    }

    try {
      const response = await API.delete(`/rackinfo/${RackID}/offices/${officeKey}`);
      if (response.data.success) {
        toast.success("Office deleted successfully!");
        fetchRacks();
        navigate("/dashboard/networkrack");
      }
    } catch (error) {
      console.error("Error deleting office:", error);
      toast.error(error.response?.data?.message || "Failed to delete office");
    }
  };

  const showRackView = (rackId, officeKey, officename) => {
    navigate("/dashboard/networkrack/rackview", {
      state: {
        rackId,
        officeKey,
        officename,
      },
    });

    setIsSidebarOpen(false);
  };

  const fetchRacks = async () => {
    try {
      const response = await API.get(`/rackinfo?partnerId=${partnerId}`);

      if (response.status !== 200) {
        throw new Error("Network response was not ok");
      }

      // If array returned, get first document, else single document
      const rack = Array.isArray(response.data?.data)
        ? response.data.data[0]
        : response.data?.data;

      if (!rack) return;
      setRackId(rack._id);

      // Convert offices object into an array
      const offices = Object.entries(rack.offices || {}).map(
        ([officeId, office]) => ({
          officeId,
          ...office,
        })
      );

      // Get office names
      const roomArray = offices.map((office) => ({
        officeKey: office.officeId,
        name: office.officename,
      }));

      setRoomArray(roomArray);
    } catch (error) {
      console.error("Error fetching racks:", error);
    }
  };

  if (!hasPermission("VIEW_RACK")) return <div className="p-4" role="alert">You do not have permission to view network racks.</div>;

  return (
    <div className="rack-dashboard-container network-RackDashBoard network-theme">
      

      {/* Top Navigation Bar */}
      <header className="rack-header">
        <div className="d-flex align-items-center gap-2">
          <button
            className="mobile-menu-btn d-lg-none"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <Server className="text-primary" size={28} />
          <div>
            <h4 className="m-0 fw-bold text-dark">Network Infrastructure</h4>
            <p className="small text-muted m-0 d-none d-sm-block">
              Rack & Server Management
            </p>
          </div>
        </div>
        <button
          disabled={!hasPermission("UPDATE_RACK")}
          onClick={() => setShowRoom(true)}
          className="btn btn-primary btn-add-room"
        >
          <Plus size={18} />
          <span>New Rack</span>
        </button>
      </header>

      <div className="dashboard-content">
        {/* Sidebar / Room List */}
        <aside className={`room-sidebar ${isSidebarOpen ? "active" : ""}`}>
          <div className="sidebar-header d-lg-none">
            <h5 className="m-0">Server Racks</h5>
            <button
              className="btn-close-sidebar"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={24} />
            </button>
          </div>

          <div className="sidebar-inner">
            <div className="sidebar-label">
              <Layout size={14} />
              <span>AVAILABLE RACKS</span>
            </div>
            <nav className="room-nav">
              {roomarray.length > 0 ? (
                roomarray.map((room) => (
                  <div
                    key={room.officeKey}
                    onClick={() => showRackView(RackID, room.officeKey, room.name)}
                    className="room-nav-item"
                  >
                    <div className="d-flex align-items-center gap-2 text-truncate">
                      <div className="status-indicator online flex-shrink-0"></div>
                      <span className="room-name text-truncate">{room.name}</span>
                    </div>

                    <div className="d-flex align-items-center gap-1 item-actions">
                      <button
                        className="btn-action edit"
                        title="Edit Name"
                        disabled={!hasPermission("UPDATE_RACK")}
                        onClick={(e) => openEditOffice(e, room)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="btn-action delete"
                        title="Delete Rack"
                        disabled={!hasPermission("UPDATE_RACK")}
                        onClick={(e) => handleDeleteOffice(e, room.officeKey, room.name)}
                      >
                        <Trash2 size={14} />
                      </button>
                      <ChevronRight size={16} className="chevron" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center p-4 text-muted small">
                  No rooms found.
                </div>
              )}
            </nav>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="rack-viewport">
          <div className="viewport-card shadow-sm">
            <Routes>
              <Route path="/" element={<RackDash />} />
              <Route path="/rackview" element={<RackView />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* New Rack Modal */}
      <Modal
        show={showroom}
        onHide={() => setShowRoom(false)}
        centered
        className="custom-rack-modal app-themed-modal network-theme"
      >
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Configure New Rack</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-0">
          <div className="p-3 bg-light rounded-3 mb-3">
            <div className="d-flex align-items-center gap-2 text-primary mb-2">
              <MapPin size={18} />
              <span className="fw-semibold">Rack Name Assignment</span>
            </div>
            <p className="small text-muted m-0">Enter Rack Name or Any Identity.</p>
          </div>
          <div className="form-group">
            <label className="form-label fw-bold small">RACK NAME</label>
            <input
              type="text"
              value={rackname}
              onChange={(e) => setRackName(e.target.value)}
              className="form-control form-control-lg"
              placeholder="Enter rack name..."
            />
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <button
            onClick={() => setShowRoom(false)}
            className="btn btn-link text-muted text-decoration-none"
          >
            Cancel
          </button>
          <button
            onClick={handleClick}
            className="btn btn-primary px-4 shadow-sm"
            disabled={!rackname.trim() || !hasPermission("UPDATE_RACK")}
          >
            Initialize Rack
          </button>
        </Modal.Footer>
      </Modal>

      {/* Edit Office Name Modal */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        centered
        className="custom-rack-modal app-themed-modal network-theme"
      >
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Edit Rack / Office Name</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-0">
          <div className="form-group">
            <label className="form-label fw-bold small">RACK / OFFICE NAME</label>
            <input
              type="text"
              value={editingOffice.officename}
              onChange={(e) =>
                setEditingOffice({ ...editingOffice, officename: e.target.value })
              }
              className="form-control form-control-lg"
              placeholder="Enter new rack name..."
            />
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <button
            onClick={() => setShowEditModal(false)}
            className="btn btn-link text-muted text-decoration-none"
          >
            Cancel
          </button>
          <button
            disabled={!hasPermission("UPDATE_RACK")} onClick={handleUpdateOffice}
            className="btn btn-primary px-4 shadow-sm"
          >
            Save Changes
          </button>
        </Modal.Footer>
      </Modal>

      
    </div>
  );
}