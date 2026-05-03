import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Filter, Download } from 'lucide-react';
import './Invoices.css';

const Invoices = () => {
  const { invoices, suppliers, addInvoice, markAsPaid, formatCurrency } = useAppContext();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ supplierId: '', invoiceNumber: '', amount: '', dueDate: '' });
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredInvoices = invoices.filter(inv => {
    if (filterStatus === 'All') return true;
    return inv.status === filterStatus;
  });

  const handleExport = () => {
    if (filteredInvoices.length === 0) {
      alert("No invoices to export.");
      return;
    }

    const headers = ['Invoice #', 'Supplier', 'Due Date', 'Amount', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredInvoices.map(inv => [
        inv.invoiceNumber,
        `"${inv.supplierName}"`,
        new Date(inv.dueDate).toLocaleDateString(),
        inv.amount,
        inv.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'invoices_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const supplier = suppliers.find(s => s.id === formData.supplierId);
    addInvoice({ 
      ...formData, 
      supplierName: supplier ? supplier.name : 'Unknown Supplier',
      status: 'Pending'
    });
    setFormData({ supplierId: '', invoiceNumber: '', amount: '', dueDate: '' });
    setShowModal(false);
  };

  const handlePay = (invoice) => {
    if (confirm(`Mark invoice ${invoice.invoiceNumber} as paid?`)) {
      markAsPaid(invoice.id, { amount: invoice.amount, method: 'Manual' });
    }
  };

  return (
    <div className="invoices-view">
      <div className="page-header">
        <h1>Invoices</h1>
        <div className="header-actions">
          <select 
            className="secondary-btn" 
            style={{ appearance: 'auto', cursor: 'pointer' }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
          <button className="secondary-btn" onClick={handleExport}><Download size={18} /> Export</button>
          <button className="add-btn" onClick={() => setShowModal(true)}>
            <Plus size={20} /> New Invoice
          </button>
        </div>
      </div>

      <div className="invoices-list glass-panel animate-fade-in">
        <table className="invoices-table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Supplier</th>
              <th>Due Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map(inv => (
              <tr key={inv.id}>
                <td data-label="Invoice #" className="inv-num">#{inv.invoiceNumber}</td>
                <td data-label="Supplier">{inv.supplierName}</td>
                <td data-label="Due Date">{new Date(inv.dueDate).toLocaleDateString()}</td>
                <td data-label="Amount" className="inv-amount-cell">{formatCurrency(inv.amount)}</td>
                <td data-label="Status">
                  <span className={`inv-status ${inv.status.toLowerCase()}`}>{inv.status}</span>
                </td>
                <td data-label="">
                  {inv.status !== 'Paid' && (
                    <button className="pay-btn" onClick={() => handlePay(inv)}>Pay Now</button>
                  )}
                </td>
              </tr>
            ))}
            {filteredInvoices.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-row">No invoices found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal glass-panel animate-fade-in">
            <h2>Record New Invoice</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Supplier</label>
                <select 
                  required 
                  value={formData.supplierId} 
                  onChange={e => setFormData({...formData, supplierId: e.target.value})}
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Invoice Number</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.invoiceNumber} 
                    onChange={e => setFormData({...formData, invoiceNumber: e.target.value})} 
                  />
                </div>
                <div className="form-group">
                  <label>Amount ($)</label>
                  <input 
                    type="number" 
                    required 
                    value={formData.amount} 
                    onChange={e => setFormData({...formData, amount: e.target.value})} 
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input 
                  type="date" 
                  required 
                  value={formData.dueDate} 
                  onChange={e => setFormData({...formData, dueDate: e.target.value})} 
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="submit-btn">Save Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
