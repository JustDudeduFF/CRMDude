import React from 'react';
import { Server } from 'lucide-react';
import './NetworkTheme.css';

export default function RackDash() {
  return <section className="network-rack-overview">
    <span className="network-rack-overview-icon"><Server size={32} aria-hidden="true" /></span>
    <h2>Network racks</h2>
    <p>Select a rack to view its devices, ports, and connections.</p>
  </section>;
}
