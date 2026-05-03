import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Search, Mail, Phone, MoreVertical, Upload } from 'lucide-react';
import './Suppliers.css';

const Suppliers = () => {
  const { suppliers, addSupplier, addSuppliers, invoices, payments, formatCurrency } = useAppContext();
  const [showModal, setShowModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', paymentTerms: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef(null);

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBulkUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        let newSuppliers = [];
        
        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(content);
          newSuppliers = Array.isArray(parsed) ? parsed : [parsed];
        } else if (file.name.toLowerCase().endsWith('.csv')) {
          const lines = content.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
          
          for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue;
            const values = lines[i].split(',').map(v => v.trim());
            const supplier = {};
            headers.forEach((h, index) => {
              if (['name', 'email', 'phone', 'paymentterms'].includes(h)) {
                const key = h === 'paymentterms' ? 'paymentTerms' : h;
                supplier[key] = values[index] || '';
              }
            });
            if (supplier.name) newSuppliers.push(supplier);
          }
        } else {
          alert('Please upload a JSON or CSV file.');
          return;
        }
        
        if (newSuppliers.length > 0) {
          addSuppliers(newSuppliers);
          alert(`Successfully added ${newSuppliers.length} suppliers.`);
        } else {
          alert('No valid suppliers found in the file.');
        }
      } catch (err) {
        alert('Error parsing file. Please check the format.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    event.target.value = null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addSupplier(formData);
    setFormData({ name: '', email: '', phone: '', paymentTerms: '' });
    setShowModal(false);
  };

  const getSupplierStats = (supplier) => {
    if (!supplier) return null;
    const supInvoices = invoices.filter(inv => inv.supplierId === supplier.id || inv.supplierName === supplier.name);
    const supPayments = payments.filter(pay => supInvoices.some(inv => inv.id === pay.invoiceId));
    
    const totalInvoiced = supInvoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
    const totalPaid = supPayments.reduce((sum, pay) => sum + Number(pay.amount), 0);
    const totalDue = totalInvoiced - totalPaid;
    const pendingCount = supInvoices.filter(inv => inv.status !== 'Paid').length;
    
    return { supInvoices, supPayments, totalInvoiced, totalPaid, totalDue, pendingCount };
  };

  const stats = getSupplierStats(selectedSupplier);

  return (
    <div className="suppliers-view">
      <div className="page-header">
        <h1>Suppliers</h1>
        <div className="header-actions">
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            accept=".csv,.json" 
            onChange={handleBulkUpload} 
          />
          <button className="action-btn-outline" onClick={() => fileInputRef.current?.click()}>
            <Upload size={20} /> Bulk Upload
          </button>
          <button className="add-btn" onClick={() => setShowModal(true)}>
            <Plus size={20} /> Add Supplier
          </button>
        </div>
      </div>

      <div className="suppliers-list glass-panel animate-fade-in">
        <div className="list-search">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search suppliers..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <table className="suppliers-table">
          <thead>
            <tr>
              <th>Supplier Name</th>
              <th>Contact Info</th>
              <th>Payment Terms</th>
              <th>Total Orders</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredSuppliers.map(s => (
              <tr key={s.id}>
                <td className="supplier-name-cell" onClick={() => setSelectedSupplier(s)} style={{ cursor: 'pointer' }}>
                  <div className="supplier-avatar">{s.name.charAt(0)}</div>
                  <span className="supplier-name-link">{s.name}</span>
                </td>
                <td data-label="Contact Info">
                  <div className="contact-info">
                    <span><Mail size={14} /> {s.email}</span>
                    <span><Phone size={14} /> {s.phone}</span>
                  </div>
                </td>
                <td data-label="Payment Terms">{s.paymentTerms || 'Net 30'}</td>
                <td data-label="Total Orders">{invoices.filter(inv => inv.supplierId === s.id || inv.supplierName === s.name).length}</td>
                <td data-label=""><button className="action-btn"><MoreVertical size={18} /></button></td>
              </tr>
            ))}
            {filteredSuppliers.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-row">
                  {suppliers.length === 0 
                    ? "No suppliers found. Add your first supplier to get started." 
                    : "No suppliers match your search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal glass-panel animate-fade-in">
            <h2>Add New Supplier</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Supplier Name</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    required 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})} 
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input 
                    type="tel" 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Payment Terms</label>
                <select 
                  value={formData.paymentTerms} 
                  onChange={e => setFormData({...formData, paymentTerms: e.target.value})}
                >
                  <option value="">Select Terms</option>
                  <option value="Net 15">Net 15</option>
                  <option value="Net 30">Net 30</option>
                  <option value="Net 60">Net 60</option>
                  <option value="Due on Receipt">Due on Receipt</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="submit-btn">Add Supplier</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedSupplier && stats && (
        <div className="modal-overlay" onClick={() => setSelectedSupplier(null)}>
          <div className="modal glass-panel animate-fade-in supplier-details-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="supplier-name-cell" style={{ border: 'none', padding: 0, margin: 0 }}>
                <div className="supplier-avatar" style={{ width: 48, height: 48, fontSize: '1.2rem' }}>{selectedSupplier.name.charAt(0)}</div>
                <div>
                  <h2 style={{ marginBottom: 0 }}>{selectedSupplier.name}</h2>
                  <div className="contact-info" style={{ flexDirection: 'row', gap: '12px', textAlign: 'left', marginTop: '4px' }}>
                    <span><Mail size={14} /> {selectedSupplier.email}</span>
                    <span><Phone size={14} /> {selectedSupplier.phone}</span>
                  </div>
                </div>
              </div>
              <button className="close-btn" onClick={() => setSelectedSupplier(null)}>✕</button>
            </div>
            
            <div className="supplier-stats-grid">
              <div className="stat-box">
                <span className="stat-label">Total Invoiced</span>
                <span className="stat-val">{formatCurrency(stats.totalInvoiced)}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Total Paid</span>
                <span className="stat-val text-success">{formatCurrency(stats.totalPaid)}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Total Due</span>
                <span className="stat-val text-warning">{formatCurrency(stats.totalDue)}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Pending Invoices</span>
                <span className="stat-val">{stats.pendingCount}</span>
              </div>
            </div>

            <div className="supplier-recent-invoices">
              <h3>Recent Invoices</h3>
              {stats.supInvoices.length > 0 ? (
                <div className="mini-invoice-list">
                  {stats.supInvoices.slice(-3).reverse().map(inv => (
                    <div key={inv.id} className="mini-invoice-item">
                      <div className="mini-inv-left">
                        <span className="mini-inv-num">#{inv.invoiceNumber}</span>
                        <span className="mini-inv-date">{new Date(inv.dueDate).toLocaleDateString()}</span>
                      </div>
                      <div className="mini-inv-right">
                        <span className="mini-inv-amount">{formatCurrency(inv.amount)}</span>
                        <span className={`inv-status ${inv.status.toLowerCase()}`}>{inv.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>No invoices recorded for this supplier.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
