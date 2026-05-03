import React from 'react';
import { useAppContext } from '../context/AppContext';
import { CreditCard, Calendar, ArrowRight } from 'lucide-react';
import './Payments.css';

const Payments = () => {
  const { payments, invoices, formatCurrency } = useAppContext();

  return (
    <div className="payments-view">
      <div className="page-header">
        <h1>Payment History</h1>
      </div>

      <div className="payments-list glass-panel animate-fade-in">
        <div className="history-timeline">
          {payments.length > 0 ? (
            payments.slice().reverse().map(payment => {
              const invoice = invoices.find(inv => inv.id === payment.invoiceId);
              return (
                <div key={payment.id} className="payment-card">
                  <div className="payment-date">
                    <Calendar size={16} />
                    <span>{new Date(payment.date).toLocaleDateString()}</span>
                  </div>
                  <div className="payment-main">
                    <div className="payment-icon">
                      <CreditCard size={20} />
                    </div>
                    <div className="payment-details">
                      <div className="payment-recipient">
                        {invoice ? invoice.supplierName : 'Unknown'}
                      </div>
                      <div className="payment-desc">
                        Payment for Invoice #{invoice ? invoice.invoiceNumber : 'N/A'}
                      </div>
                    </div>
                    <div className="payment-amount">
                      <ArrowRight size={16} className="arrow" />
                      <span>{formatCurrency(payment.amount)}</span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state">No payment history found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Payments;
