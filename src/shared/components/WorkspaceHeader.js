import React from 'react';
import './WorkspaceHeader.css';

export default function WorkspaceHeader({ title, description, icon: Icon, actions }) {
  return <header className="workspace-page-header">
    <div className="workspace-page-heading">
      {Icon && <span className="workspace-page-icon"><Icon size={23} /></span>}
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    </div>
    {actions && <div className="workspace-page-actions">{actions}</div>}
  </header>;
}
