import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { categories, isCable, isDevice, today, validateRows } from './inventoryUtils';

const blankDevice = () => ({ serialNumber: '', macAddress: '' });
const blankCable = () => ({ drumNumber: '', totalLength: '' });

export default function StockForm({ mode, product, makers, busy, error, onSave, onClose }) {
  const restock = mode === 'stock', edit = mode === 'edit';
  const [form, setForm] = useState({ category: product?.category || 'ONU', maker: product?.maker || '', model: product?.model || '', source: product?.source || '', stockEnterDate: (!restock && product?.stockEnterDate?.slice(0, 10)) || today(), quantity: restock ? '' : product?.quantity || '', remarks: '' });
  const [rows, setRows] = useState([isCable(product?.category) ? blankCable() : blankDevice()]);
  const [localError, setLocalError] = useState('');
  const cable = isCable(form.category), device = isDevice(form.category);
  const change = (key, value) => setForm(previous => ({ ...previous, [key]: value }));
  const changeRow = (index, key, value) => setRows(previous => previous.map((row, i) => i === index ? { ...row, [key]: value } : row));
  const submit = event => {
    event.preventDefault(); setLocalError('');
    try {
      const payload = { ...form, maker: form.maker.trim(), model: form.model.trim(), source: form.source.trim(), performedBy: localStorage.getItem('contact'), location: 'Main Stock' };
      if (!edit && (device || cable)) payload[cable ? 'cables' : 'devices'] = validateRows(rows, cable);
      if (!device && !cable && !edit) {
        payload.quantity = Number(form.quantity);
        if (!Number.isFinite(payload.quantity) || payload.quantity <= 0 || !Number.isInteger(payload.quantity)) throw new Error('Enter a whole quantity greater than zero.');
      }
      if (edit) delete payload.quantity;
      onSave(payload);
    } catch (e) { setLocalError(e.message); }
  };
  const importRows = async event => {
    const file = event.target.files?.[0]; if (!file) return;
    setLocalError('');
    try {
      const book = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const records = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { defval: '' });
      const parsed = validateRows(records.map(row => ({ serialNumber: row['Serial Number'] ?? row.serialNumber ?? row.serial_number, macAddress: row['MAC Address'] ?? row.macAddress ?? row.mac_address })));
      setRows(parsed);
    } catch (e) { setLocalError(e.message || 'Unable to read this spreadsheet.'); }
    event.target.value = '';
  };
  const template = () => {
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet([{ 'Serial Number': 'SN-001', 'MAC Address': '00:1A:2B:3C:4D:5E' }]), 'Devices'); XLSX.writeFile(book, 'device-template.xlsx');
  };
  return <form className="inv-form" onSubmit={submit}>
    <Modal.Body>
      {(localError || error) && <div className="inv-alert inv-alert-error" role="alert">{localError || error}</div>}
      <fieldset disabled={busy}>
        {!restock && <div className="inv-form-grid">
          <label>Category<select value={form.category} disabled={edit} onChange={e => { change('category', e.target.value); setRows([isCable(e.target.value) ? blankCable() : blankDevice()]); }}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
          <label>Manufacturer<input required list="inv-makers" value={form.maker} onChange={e => change('maker', e.target.value)}/><datalist id="inv-makers">{makers.map(maker => <option key={maker._id || maker.name} value={maker.name}/>)}</datalist></label>
          <label>Model / product name<input required value={form.model} onChange={e => change('model', e.target.value)} placeholder="e.g. HG8145V5"/></label>
          <label>Supplier / source<input required value={form.source} onChange={e => change('source', e.target.value)} placeholder="e.g. Local distributor"/></label>
        </div>}
        <div className="inv-form-grid"><label>Stock date<input required type="date" value={form.stockEnterDate} onChange={e => change('stockEnterDate', e.target.value)}/></label>{!device && !cable && !edit && <label>Quantity<input required type="number" min="1" step="1" value={form.quantity} onChange={e => change('quantity', e.target.value)}/></label>}</div>
        {!edit && (device || cable) && <section className="inv-entry-section"><div className="inv-section-title"><div><h3>{cable ? 'Cable drums' : 'Device details'}</h3><p>{cable ? 'Enter each drum’s full length in metres.' : `${rows.length} ${rows.length === 1 ? 'device' : 'devices'} · Add rows or import a spreadsheet.`}</p></div>{device && <div className="inv-actions"><button type="button" className="inv-button" onClick={template}><Download size={14}/> Template</button><label className="inv-button inv-file"><Upload size={14}/> Import Excel<input type="file" accept=".xlsx,.xls" aria-label="Import devices from Excel" onChange={importRows}/></label></div>}</div>
          <div className="inv-entry-rows">{rows.map((row, index) => <div className="inv-entry-row" key={index}><span className="inv-row-number">{index + 1}</span>{cable ? <><label>Drum number<input required aria-label={`Drum number ${index + 1}`} value={row.drumNumber} onChange={e => changeRow(index, 'drumNumber', e.target.value)}/></label><label>Length (m)<input required type="number" min="0.01" step="any" aria-label={`Drum length ${index + 1}`} value={row.totalLength} onChange={e => changeRow(index, 'totalLength', e.target.value)}/></label></> : <><label>Serial number<input required aria-label={`Serial number ${index + 1}`} value={row.serialNumber} onChange={e => changeRow(index, 'serialNumber', e.target.value)}/></label><label>MAC address<input required placeholder="00:1A:2B:3C:4D:5E" aria-label={`MAC address ${index + 1}`} value={row.macAddress} onChange={e => changeRow(index, 'macAddress', e.target.value)}/></label></>}<button type="button" className="inv-icon-button" disabled={rows.length === 1} aria-label={`Remove row ${index + 1}`} onClick={() => setRows(previous => previous.filter((_, i) => i !== index))}><Trash2 size={16}/></button></div>)}</div>
          <button type="button" className="inv-button inv-add-row" onClick={() => setRows(previous => [...previous, cable ? blankCable() : blankDevice()])}><Plus size={15}/> Add {cable ? 'drum' : 'device'}</button>
        </section>}
        {!edit && <label>Notes (optional)<textarea rows={2} value={form.remarks} onChange={e => change('remarks', e.target.value)} placeholder="Delivery details or stock notes"/></label>}
      </fieldset>
    </Modal.Body><Modal.Footer><button type="button" className="inv-button" disabled={busy} onClick={onClose}>Cancel</button><button className="inv-button inv-button-primary app-modal-primary" disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : restock ? 'Add stock' : 'Create product'}</button></Modal.Footer>
  </form>;
}
