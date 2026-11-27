import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Package, Plus, Search, RefreshCw, Download, ArrowRight, CheckCircle2, Wrench, Layers, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { API } from '../../services/FirebaseConfig';
import { usePermissions } from '../../shared/permissions/PermissionProvider';
import { categories, isDevice, isCable, available, dateText, today, apiError } from './inventoryUtils';
import StockForm from './StockForm';
import ProductDetails from './ProductDetails';
import './Inventory.css';

export default function InventryDash() {
  const { hasPermission } = usePermissions();
  const canView = hasPermission('VIEW_INVENTORY'), canAdd = hasPermission('ADD_DEVICE'), canEdit = hasPermission('CHANGE_DEVICE_STATUS');
  const partnerId = localStorage.getItem('partnerId');
  const [products, setProducts] = useState([]), [makers, setMakers] = useState([]), [loading, setLoading] = useState(true), [loadError, setLoadError] = useState(''), [message, setMessage] = useState(''), [refresh, setRefresh] = useState(0);
  const [search, setSearch] = useState(''), [category, setCategory] = useState('all'), [availability, setAvailability] = useState('all'), [sort, setSort] = useState('newest'), [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null), [modal, setModal] = useState(null), [busy, setBusy] = useState(false), [saveError, setSaveError] = useState('');
  const selected = products.find(product => product._id === selectedId);
  useEffect(() => {
    if (!canView) { setLoading(false); return; }
    let active = true; setLoading(true); setLoadError('');
    if (!partnerId) { setLoadError('Your workspace is unavailable. Please sign in again.'); setLoading(false); return; }
    API.get('/inventory/', { params: { partnerId } }).then(({ data }) => { if (!Array.isArray(data)) throw new Error(); if (active) setProducts(data); }).catch(() => { if (active) setLoadError('Unable to load inventory. Please try again.'); }).finally(() => { if (active) setLoading(false); });
    API.get('/master/devicemaker', { params: { partnerId } }).then(({ data }) => { if (active && Array.isArray(data)) setMakers(data); }).catch(() => {});
    return () => { active = false; };
  }, [partnerId, refresh, canView]);
  useEffect(() => { setPage(1); }, [search, category, availability, sort]);
  const filtered = useMemo(() => products.filter(product => {
    const haystack = [product.category, product.maker, product.model, product.source, ...(product.devices || []).flatMap(device => [device.serialNumber, device.macAddress]), ...(product.cables || []).map(cable => cable.drumNumber)].join(' ').toLowerCase();
    return haystack.includes(search.toLowerCase().trim()) && (category === 'all' || product.category === category) && (availability === 'all' || (availability === 'available' ? available(product) > 0 : available(product) === 0));
  }).sort((a, b) => sort === 'name' ? `${a.maker} ${a.model}`.localeCompare(`${b.maker} ${b.model}`) : new Date(b.stockEnterDate || 0) - new Date(a.stockEnterDate || 0)), [products, search, category, availability, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10)), currentPage = Math.min(page, pageCount);
  const resetFilters = () => { setSearch(''); setCategory('all'); setAvailability('all'); };
  const replaceProduct = product => setProducts(previous => previous.some(item => item._id === product._id) ? previous.map(item => item._id === product._id ? product : item) : [...previous, product]);
  const open = (mode, product) => { setModal({ mode, product }); setSaveError(''); };
  const save = async payload => {
    if (busy) return; setBusy(true); setSaveError('');
    try {
      if (payload.devices) {
        const existing = products.flatMap(product => product.devices || []);
        if (payload.devices.some(device => existing.some(item => String(item.serialNumber).toLowerCase() === device.serialNumber.toLowerCase() || String(item.macAddress).replace(/-/g, ':').toUpperCase() === device.macAddress))) throw new Error('This serial number or MAC address is already in stock.');
      }
      if (payload.cables && modal.mode === 'stock' && payload.cables.some(cable => (modal.product.cables || []).some(item => item.drumNumber.toLowerCase() === cable.drumNumber.toLowerCase()))) throw new Error('This drum number is already in stock.');
      const response = modal.mode === 'add' ? await API.post('/inventory/add', { ...payload, partnerId }) : await API.put(`/inventory/${modal.mode === 'stock' ? 'add-stock' : 'update'}/${modal.product._id}`, payload);
      replaceProduct(response.data.product || response.data); setModal(null); setMessage(modal.mode === 'stock' ? 'Stock added successfully.' : 'Product saved successfully.');
    } catch (e) { setSaveError(e.response ? apiError(e) : e.message || apiError(e)); } finally { setBusy(false); }
  };
  const updateItem = async (product, index, payload, cable) => {
    if (busy) return; setBusy(true);
    try {
      const { data } = await API.put(`/inventory/${product._id}/${cable ? 'cable' : 'device'}/${index}`, { ...payload, performedBy: localStorage.getItem('contact'), location: 'Main Stock' });
      replaceProduct(data.product); setMessage('Stock item updated.');
    } catch (e) { throw new Error(apiError(e)); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true); setSaveError('');
    try { await API.delete(`/inventory/delete/${modal.product._id}`); setProducts(previous => previous.filter(product => product._id !== modal.product._id)); setModal(null); setSelectedId(null); setMessage('Product deleted.'); }
    catch (e) { setSaveError(e.response ? apiError(e) : e.message || apiError(e)); } finally { setBusy(false); }
  };
  const exportStock = () => {
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(filtered.map(product => ({ Category: product.category, Manufacturer: product.maker, Model: product.model, Available: available(product), Unit: isCable(product.category) ? 'metres' : 'units', 'Stock date': String(product.stockEnterDate || '').slice(0, 10), Source: product.source }))), 'Stock'); XLSX.writeFile(book, `inventory-${today()}.xlsx`);
  };
  if (!canView) return <main className="inv-workspace"><div className="inv-alert inv-alert-error" role="alert">You do not have access to inventory.</div></main>;
  return <main className="inv-workspace">
    <header className="inv-heading"><div><span className="inv-eyebrow">WORKSPACE / INVENTORY</span><h1>Inventory</h1><p>Know what’s in stock. Find the right item. Keep work moving.</p></div><div className="inv-actions"><button className="inv-button" disabled={loading || busy} onClick={() => setRefresh(value => value + 1)}><RefreshCw size={16} className={loading ? 'inv-spin' : ''}/> Refresh</button><button className="inv-button" disabled={loading || !!loadError || !filtered.length} onClick={exportStock}><Download size={16}/> Export</button>{canAdd && <button className="inv-button inv-button-primary app-modal-primary" onClick={() => open('add')}><Plus size={17}/> Add product</button>}</div></header>
    {message && <div role="status" className="inv-alert inv-alert-success">{message}<button aria-label="Dismiss notification" onClick={() => setMessage('')}>×</button></div>}
    <section className="inv-metrics" aria-label="Inventory overview">{[[Package, 'Product types', products.length, 'Across your warehouse'], [CheckCircle2, 'Available devices', products.filter(product => isDevice(product.category)).reduce((sum, product) => sum + available(product), 0), 'Ready for installation'], [Wrench, 'Under repair', products.flatMap(product => product.devices || []).filter(device => device.status === 'On Repair').length, 'Devices being serviced'], [Layers, 'Cable available', `${products.filter(product => isCable(product.category)).reduce((sum, product) => sum + available(product), 0).toLocaleString('en-IN')} m`, 'Remaining across drums']].map(([Icon, label, value, hint]) => <article key={label}><span className="inv-metric-icon"><Icon size={21}/></span><div><span>{label}</span><strong>{loading || loadError ? '—' : value}</strong><small>{hint}</small></div></article>)}</section>
    <section className="inv-panel"><div className="inv-toolbar"><label className="inv-search"><Search size={18}/><input aria-label="Search inventory" placeholder="Search product, serial, MAC or drum…" value={search} onChange={e => setSearch(e.target.value)}/></label><select aria-label="Category filter" value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select><select aria-label="Availability filter" value={availability} onChange={e => setAvailability(e.target.value)}><option value="all">Any availability</option><option value="available">In stock</option><option value="empty">Out of stock</option></select><select aria-label="Sort inventory" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="name">Name A–Z</option></select></div>
      {loading ? <div className="inv-empty" role="status"><RefreshCw className="inv-spin"/><h3>Loading inventory…</h3></div> : loadError ? <div className="inv-empty" role="alert"><Package/><h3>Inventory is unavailable</h3><p>{loadError}</p><button className="inv-button" onClick={() => setRefresh(value => value + 1)}>Try again</button></div> : !filtered.length ? <div className="inv-empty"><Package size={36}/><h3>{products.length ? 'No matching products' : 'Your inventory starts here'}</h3><p>{products.length ? 'Try a different search or clear your filters.' : 'Add your first product, then enter devices or cable drums.'}</p>{products.length ? <button className="inv-button" onClick={resetFilters}>Clear filters</button> : canAdd && <button className="inv-button inv-button-primary app-modal-primary" onClick={() => open('add')}><Plus size={16}/> Add first product</button>}</div> : <>
      <div className="inv-table-scroll"><table className="inv-table"><thead><tr><th>Product</th><th>Category</th><th>Available stock</th><th>Stock date</th><th>Supplier</th><th>Actions</th></tr></thead><tbody>{filtered.slice((currentPage - 1) * 10, currentPage * 10).map(product => <tr key={product._id}><td><button className="inv-product-link" onClick={() => setSelectedId(product._id)}><span className="inv-product-icon"><Package size={19}/></span><span><strong>{product.maker} {product.model}</strong><small>{isDevice(product.category) ? `${product.devices?.length || 0} total devices` : isCable(product.category) ? `${product.cables?.length || 0} cable drums` : 'General stock'}</small></span></button></td><td><span className="inv-category">{product.category}</span></td><td><span className={available(product) ? 'inv-stock-count' : 'inv-stock-empty'}>{available(product)} {isCable(product.category) ? 'm' : 'units'}</span><small className="inv-stock-hint">{available(product) ? 'Available' : 'Out of stock'}</small></td><td>{dateText(product.stockEnterDate)}</td><td>{product.source}</td><td><div className="inv-actions"><button className="inv-button inv-button-small" aria-label={`View ${product.model}`} onClick={() => setSelectedId(product._id)}>Details <ArrowRight size={14}/></button>{canAdd && <button className="inv-icon-button" aria-label={`Add stock to ${product.model}`} onClick={() => open('stock', product)}><Plus size={17}/></button>}{canEdit && <button className="inv-icon-button inv-danger" aria-label={`Delete ${product.model}`} disabled={(product.devices || []).some(device => device.status === 'Installed')} onClick={() => open('delete', product)}><Trash2 size={16}/></button>}</div></td></tr>)}</tbody></table></div>
      <footer className="inv-pagination"><span>{(currentPage - 1) * 10 + 1}–{Math.min(currentPage * 10, filtered.length)} of {filtered.length} products</span><div className="inv-actions"><button className="inv-button inv-button-small" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</button><span>Page {currentPage} of {pageCount}</span><button className="inv-button inv-button-small" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</button></div></footer></>}
    </section>
    <Modal className="app-themed-modal" show={!!selected && !modal} onHide={() => { if (!busy) setSelectedId(null); }} size="lg" centered scrollable contentClassName="inv-modal"><Modal.Header closeButton={!busy}><Modal.Title>Product details</Modal.Title></Modal.Header><Modal.Body>{selected && <ProductDetails key={selected._id} product={selected} canEdit={canEdit} canAdd={canAdd} busy={busy} onUpdate={updateItem} onEdit={() => open('edit', selected)} onRestock={() => open('stock', selected)}/>}</Modal.Body></Modal>
    <Modal className="app-themed-modal" show={!!modal} onHide={() => { if (!busy) setModal(null); }} size={modal?.mode === 'delete' ? undefined : 'lg'} centered scrollable backdrop={busy ? 'static' : true} keyboard={!busy} contentClassName="inv-modal"><Modal.Header closeButton={!busy}><Modal.Title>{modal?.mode === 'add' ? 'Add a product' : modal?.mode === 'stock' ? `Add stock · ${modal.product.model}` : modal?.mode === 'delete' ? 'Delete product?' : 'Edit product'}</Modal.Title></Modal.Header>{modal?.mode === 'delete' ? <><Modal.Body>{saveError && <div className="inv-alert inv-alert-error" role="alert">{saveError}</div>}Delete <strong>{modal.product.maker} {modal.product.model}</strong> and its stock history? This cannot be undone.</Modal.Body><Modal.Footer><button className="inv-button" disabled={busy} onClick={() => setModal(null)}>Keep product</button><button className="inv-button inv-button-delete" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete product'}</button></Modal.Footer></> : modal && <StockForm key={`${modal.mode}-${modal.product?._id || 'new'}`} mode={modal.mode} product={modal.product} makers={makers} busy={busy} error={saveError} onSave={save} onClose={() => setModal(null)}/>}</Modal>
  </main>;
}
