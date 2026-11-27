import { fetchSubscriberUsers } from '../../services/subscriberUsers';
import React, { useEffect, useState } from "react";
import "./SmallModal.css";
import { ref } from "firebase/database";
import { API, mobile_api } from "../../services/FirebaseConfig";
import axios from "axios";
import { toast } from "react-toastify";

const SmallModal = ({ show, ticketno, closeModal }) => {
  const partnerId = localStorage.getItem("partnerId");
  const [arrayemp, setEmpArray] = useState([]);
  const [assignemp, setAssignEmp] = useState("");
  const [description, setDescription] = useState("");
  const fetchEmp = async () => {
    try {
      const response = await fetchSubscriberUsers(partnerId);
      const data = response.data;
      setEmpArray(Array.isArray(data) && data.length > 0 ? data : []);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    if (show) {
      fetchEmp();
      setDescription(ticketno?.Description || "");
    }
  }, [show, ticketno]);

  const assignTicket = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${mobile_api}/updateticket/${ticketno._id}`,
        {
          assignto: assignemp,
          partnerId: partnerId,
          description: description, // send updated description if needed
        }
      );

      if (response.status !== 200) {
        return toast.error("Failed to Update Ticket");
      }

      toast.success("Ticket Closed Successfully");
      closeModal();
    } catch (e) {
      console.log(e);
      toast.error("Something went wrong!");
    }
  };

  if (!show) return null;

  return (
    <div className="modal-background app-modal-overlay">
      
      <div className="modal-data app-modal-surface">
        <div className="d-flex align-items-center app-modal-header">
          <h4 style={{ flex: "1" }}>
            Assign Ticket to Technician
          </h4>
          <button onClick={closeModal} className="btn-close" aria-label="Close ticket assignment"></button>
        </div>

        <p style={{ color: "blue" }}>{`Ticket Id : ${ticketno?.Ticketno}`}</p>

        <div>
          <label className="form-label">Employee Names</label>
          <select
            onChange={(e) => setAssignEmp(e.target.value)}
            className="form-select mb-3"
          >
            <option value="">Choose...</option>
            {arrayemp.length > 0 ? (
              arrayemp.map(({ empname, empmobile }, index) => (
                <option key={index} value={empmobile}>
                  {empname}
                </option>
              ))
            ) : (
              <option value="">No Data Available!</option>
            )}
          </select>
        </div>

        <div className="col-md">
          <label className="form-label">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="form-control"
            type="text"
          />
        </div>

        <button className="btn btn-success mt-3" onClick={assignTicket}>
          Assign Ticket
        </button>
      </div>
    </div>
  );
};

export default SmallModal;
