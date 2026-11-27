import './MasterData.css';
import React from "react";
import { Route, Routes, useNavigate, useLocation, NavLink } from "react-router-dom";
import {
  FaWifi,
  FaBuilding,
  FaMicrochip,
  FaUserTag,
  FaTicketAlt,
  FaRegMoneyBillAlt,
  FaHistory,
  FaGlobe,
  FaMapMarkedAlt,
  FaLayerGroup,
  FaCogs,
  FaArrowLeft,
  FaPlusCircle
} from "react-icons/fa";

import BroadBandPlans from "./BroadBandPlans";
import ISP from "./ISP";
import Offices from "./Offices";
import DeviceMakers from "./DeviceMakers";
import Designation from "./Designation";
import Company from "./Company";
import Colony from "./Colony";
import TicketConcerns from "./TicketConcerns";
import DebitCreditNotesConcern from "./DebitCreditNotesConcern";
import RemarksFollow from "./RemarksFollow";
import PlanProvider from "./PlanProvider";
import AllowanceandDeduction from "./AllowanceandDeduction";

export default function MasterDash() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: "BroadBand Plans", path: "broadbandplan", icon: <FaWifi /> },
    { name: "ISPs", path: "isps", icon: <FaGlobe /> },
    { name: "Offices", path: "offices", icon: <FaBuilding /> },
    { name: "Device Maker", path: "dmaker", icon: <FaMicrochip /> },
    { name: "Plan Provider", path: "planprovider", icon: <FaLayerGroup /> },
    { name: "Designations", path: "designation", icon: <FaUserTag /> },
    { name: "Tickets Concerns", path: "ticketconcern", icon: <FaTicketAlt /> },
    { name: "Companies", path: "company", icon: <FaBuilding /> },
    { name: "Colony", path: "colony", icon: <FaMapMarkedAlt /> },
    {
      name: "Debit or Credit",
      path: "dbparticular",
      icon: <FaRegMoneyBillAlt />,
    },
    { name: "Remark or Follow UP", path: "remarkfollow", icon: <FaHistory /> },
    { name:"Allowance or Deduction", path:"allowancededuction", icon:<FaPlusCircle /> }
  ];

  const currentItem = menuItems.find(item => location.pathname.endsWith("/" + item.path));

  return (
    <div className="master-admin-wrapper master-MasterDash">
      {/* Sidebar Navigation */}
      <aside className="master-sidebar">
        <div className="sidebar-brand">
          <button type="button" aria-label="Back to dashboard" onClick={() => navigate("/dashboard")} className="back-icon">
            <FaArrowLeft />
          </button>
          <div className="brand-icon">
            <FaCogs />
          </div>
          <div className="brand-text">
            <span>Master data</span>
            <small>Workspace settings</small>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Master data sections">
          <ul className="nav-menu">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={`/dashboard/master/${item.path}`}
                  className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                >
                  <span className="icon">{item.icon}</span>
                  <span className="label">{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Stage */}
      <main className="master-workspace">

        <div className="workspace-body">
          {!currentItem && <section className="master-overview">
            <h1>Master data</h1>
            <p>Manage the records used across your workspace.</p>
            <div className="master-overview-grid">
              {menuItems.map(item => <NavLink key={item.path} to={`/dashboard/master/${item.path}`}>
                <span>{item.icon}</span><strong>{item.name}</strong>
              </NavLink>)}
            </div>
          </section>}
          <Routes>
            <Route path="broadbandplan" element={<BroadBandPlans />} />
            <Route path="isps" element={<ISP />} />
            <Route path="offices" element={<Offices />} />
            <Route path="dmaker" element={<DeviceMakers />} />
            <Route path="designation" element={<Designation />} />
            <Route path="company" element={<Company />} />
            <Route path="colony" element={<Colony />} />
            <Route path="ticketconcern" element={<TicketConcerns />} />
            <Route path="dbparticular" element={<DebitCreditNotesConcern />} />
            <Route path="remarkfollow" element={<RemarksFollow />} />
            <Route path="planprovider" element={<PlanProvider />} />
            <Route path="allowancededuction" element={<AllowanceandDeduction />} />
          </Routes>
        </div>
      </main>

      
    </div>
  );
}
