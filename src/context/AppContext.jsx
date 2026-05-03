import React, { createContext, useContext, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useLocalStorage('spt_user', {
    name: 'John Doe',
    role: 'Finance Manager',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    department: 'Finance & Accounting',
    location: 'New York, NY',
    avatarText: 'JD'
  });
  const [suppliers, setSuppliers] = useLocalStorage('spt_suppliers', []);
  const [invoices, setInvoices] = useLocalStorage('spt_invoices', []);
  const [payments, setPayments] = useLocalStorage('spt_payments', []);

  const stats = useMemo(() => {
    const totalOutstanding = invoices
      .filter(inv => inv.status !== 'Paid')
      .reduce((sum, inv) => sum + Number(inv.amount), 0);
    
    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const supplierCount = suppliers.length;
    const pendingInvoices = invoices.filter(inv => inv.status === 'Pending').length;

    return {
      totalOutstanding,
      totalPaid,
      supplierCount,
      pendingInvoices
    };
  }, [suppliers, invoices, payments]);

  const addSupplier = (supplier) => {
    setSuppliers([...suppliers, { ...supplier, id: Date.now().toString() }]);
  };

  const addSuppliers = (newSuppliers) => {
    const suppliersWithIds = newSuppliers.map(s => ({
      ...s,
      id: Math.random().toString(36).substr(2, 9) + Date.now().toString()
    }));
    setSuppliers([...suppliers, ...suppliersWithIds]);
  };

  const addInvoice = (invoice) => {
    setInvoices([...invoices, { ...invoice, id: Date.now().toString(), status: 'Pending' }]);
  };

  const markAsPaid = (invoiceId, paymentDetails) => {
    setInvoices(invoices.map(inv => 
      inv.id === invoiceId ? { ...inv, status: 'Paid' } : inv
    ));
    setPayments([...payments, { ...paymentDetails, invoiceId, id: Date.now().toString(), date: new Date().toISOString() }]);
  };

  const updateUser = (newUserData) => {
    setUser({ ...user, ...newUserData });
  };

  const value = {
    user,
    updateUser,
    suppliers,
    invoices,
    payments,
    stats,
    addSupplier,
    addSuppliers,
    addInvoice,
    markAsPaid
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
