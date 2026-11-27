export const masterListStyles = `
.dc-container {
          padding: 1.5rem;
          background: var(--crm-background);
          min-height: 100vh;
        }

        /* Header Styling */
        .dc-header-card {
          background: #f3f5f4;
          padding: 1.5rem;
          border-radius: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
          border-left: 6px solid #10b981;
        }

        .dc-title-section { display: flex; align-items: center; gap: 1rem; }
        .dc-icon-circle {
          width: 45px; height: 45px; background: #ecfdf5; color: #10b981;
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem;
        }

        .dc-main-title { margin: 0; font-weight: 800; color: var(--crm-ink); font-size: 1.1rem; }
        .dc-subtitle { margin: 0; font-size: 0.85rem; color: var(--crm-muted); }

        .dc-add-btn {
          background: #10b981; color: #f3f5f4; border: none; padding: 10px 20px;
          border-radius: 10px; font-weight: 600; display: flex; align-items: center;
          gap: 8px; transition: 0.2s;
        }
        .dc-add-btn:hover { background: #059669; transform: translateY(-1px); }

        /* Table Styling */
        .dc-table-wrapper {
          background: #f3f5f4;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .dc-custom-table { width: 100%; border-collapse: collapse; }
        .dc-custom-table thead th {
          background: #e8eeea; padding: 1rem 1.5rem; text-align: left;
          font-size: 0.8rem; text-transform: uppercase; color: #475569; letter-spacing: 0.5px;
        }

        .dc-custom-table tbody td {
          padding: 1.2rem 1.5rem; border-bottom: 1px solid #e8eeea;
          font-size: 0.95rem; color: #334155;
        }

        .dc-particular-link { color: #2563eb; font-weight: 600; text-decoration: underline; cursor: pointer; }
        .dc-sn-cell { color: var(--crm-muted); font-weight: 500; }
        .dc-date-cell { color: #475569; font-weight: 500; }

        .mobile-label { display: none; }

        .dc-empty-state { text-align: center; padding: 3rem !important; color: #94a3b8; font-style: italic; }

        /* Responsive Breakpoints */
        @media (max-width: 768px) {
          .dc-container { padding: 10px; }
          .dc-header-card { flex-direction: column; gap: 1rem; align-items: stretch; text-align: center; }
          .dc-title-section { flex-direction: column; }
          .dc-add-btn { justify-content: center; width: 100%; padding: 15px; }

          /* Force table to not be a table */
          .dc-custom-table thead { display: none; }
          .dc-custom-table, .dc-custom-table tbody, .dc-custom-table tr, .dc-custom-table td {
            display: block; width: 100%;
          }

          .dc-custom-table tr {
            margin-bottom: 15px; border: 1px solid var(--crm-border); border-radius: 12px;
            padding: 10px; background: #f3f5f4;
          }

          .dc-custom-table td {
            display: flex; justify-content: space-between; align-items: center;
            border: none; padding: 8px 10px; text-align: right;
          }

          .mobile-label {
            display: block; font-weight: 700; color: var(--crm-muted);
            text-transform: uppercase; font-size: 0.75rem;
          }
        }
`;
