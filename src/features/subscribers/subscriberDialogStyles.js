export const subscriberDialogStyles = `
.crm-modern-modal .modal-content {
            border-radius: 20px;
            border: none;
            box-shadow: 0 15px 50px rgba(0,0,0,0.1);
          }
          .crm-label-sm {
            font-size: 0.7rem;
            font-weight: 800;
            color: #94a3b8;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
            display: block;
          }
          .crm-input {
            border-radius: 10px;
            padding: 10px 15px;
            border: 1px solid var(--crm-border);
            font-weight: 500;
            color: var(--crm-ink);
          }
          .crm-input:focus {
            border-color: var(--crm-accent);
            box-shadow: 0 0 0 3px rgba(40, 103, 95, 0.1);
          }
          .crm-btn-gradient {
            --bs-btn-hover-bg: var(--crm-primary);
            --bs-btn-hover-color: var(--crm-surface);
            --bs-btn-active-bg: var(--crm-primary);
            --bs-btn-active-color: var(--crm-surface);
            background: var(--crm-action-bg);
            color: #f3f5f4;
            border: none;
            transition: transform 0.2s;
          }
          body .crm-modern-modal .crm-btn-gradient:is(:hover, :focus-visible, :active):not(:disabled) {
            background: var(--crm-primary);
            color: var(--crm-surface);
            border-color: var(--crm-primary);
            transform: none;
            opacity: 1;
          }
`;
