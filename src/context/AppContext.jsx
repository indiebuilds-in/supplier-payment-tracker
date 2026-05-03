import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, doc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth } from '../firebase';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [suppliers, setSuppliers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.phoneNumber || 'User',
          email: firebaseUser.email || '',
          phone: firebaseUser.phoneNumber || '',
          role: 'Finance Manager',
          department: 'Finance & Accounting',
          location: 'HQ',
          avatarText: (firebaseUser.displayName || 'U').substring(0, 2).toUpperCase()
        });
      } else {
        setUser(null);
        setSuppliers([]);
        setInvoices([]);
        setPayments([]);
      }
      setLoadingAuth(false);
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    // Scope everything to the specific user's document
    const userDocRef = doc(db, 'users', user.uid);

    const unsubSuppliers = onSnapshot(collection(userDocRef, 'suppliers'), (snapshot) => {
      setSuppliers(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });
    
    const unsubInvoices = onSnapshot(collection(userDocRef, 'invoices'), (snapshot) => {
      setInvoices(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });

    const unsubPayments = onSnapshot(collection(userDocRef, 'payments'), (snapshot) => {
      setPayments(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });

    return () => {
      unsubSuppliers();
      unsubInvoices();
      unsubPayments();
    };
  }, [user?.uid]);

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

  const addSupplier = async (supplier) => {
    if (!user) return;
    try {
      await addDoc(collection(doc(db, 'users', user.uid), 'suppliers'), supplier);
    } catch (err) {
      console.error("Error adding supplier: ", err);
    }
  };

  const addSuppliers = async (newSuppliers) => {
    if (!user) return;
    try {
      for (const s of newSuppliers) {
        await addDoc(collection(doc(db, 'users', user.uid), 'suppliers'), s);
      }
    } catch (err) {
      console.error("Error adding suppliers: ", err);
    }
  };

  const addInvoice = async (invoice) => {
    if (!user) return;
    try {
      await addDoc(collection(doc(db, 'users', user.uid), 'invoices'), { ...invoice, status: 'Pending' });
    } catch (err) {
      console.error("Error adding invoice: ", err);
    }
  };

  const markAsPaid = async (invoiceId, paymentDetails) => {
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(doc(userRef, 'invoices', invoiceId), { status: 'Paid' });
      await addDoc(collection(userRef, 'payments'), { 
        ...paymentDetails, 
        invoiceId, 
        date: new Date().toISOString() 
      });
    } catch (err) {
      console.error("Error processing payment: ", err);
    }
  };

  const updateUser = async (newUserData) => {
    // Optional: save to firestore as well
    setUser({ ...user, ...newUserData });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const value = {
    user,
    loadingAuth,
    updateUser,
    logout,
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
