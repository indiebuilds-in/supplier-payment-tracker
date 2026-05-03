import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format, subDays, subMonths, isSameDay, isSameMonth } from 'date-fns';
import './Dashboard.css';

const StatCard = ({ title, value, icon, trend, color }) => (
  <div className="stat-card glass-panel animate-fade-in">
    <div className="stat-icon" style={{ backgroundColor: `${color}20`, color: color }}>
      {icon}
    </div>
    <div className="stat-info">
      <h3>{title}</h3>
      <div className="stat-value">{value}</div>
      <div className="stat-trend" style={{ color: trend.startsWith('+') ? 'var(--success)' : 'var(--danger)' }}>
        {trend} from last month
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { stats, invoices, payments } = useAppContext();

  const [timeRange, setTimeRange] = useState('7');
  const [customRange, setCustomRange] = useState({ 
    from: format(subMonths(new Date(), 3), 'yyyy-MM-dd'), 
    to: format(new Date(), 'yyyy-MM-dd') 
  });
  const [selectedBar, setSelectedBar] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const recentInvoices = invoices.slice(-5).reverse();

  const getChartData = () => {
    if (timeRange === 'monthly') {
      const currentYear = new Date().getFullYear();
      return Array.from({ length: 12 }).map((_, i) => {
        const date = new Date(currentYear, i, 1);
        const groupedPayments = payments.filter(p => {
          const d = new Date(p.date);
          return d.getFullYear() === currentYear && d.getMonth() === i;
        });
        const total = groupedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        return { label: format(date, 'MMM'), fullDate: format(date, 'MMMM yyyy'), total, groupedPayments };
      });
    } else if (timeRange === 'quarterly') {
      const currentYear = new Date().getFullYear();
      return Array.from({ length: 4 }).map((_, i) => {
        const groupedPayments = payments.filter(p => {
          const d = new Date(p.date);
          return d.getFullYear() === currentYear && Math.floor(d.getMonth() / 3) === i;
        });
        const total = groupedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        return { label: `Q${i + 1}`, fullDate: `Quarter ${i + 1}, ${currentYear}`, total, groupedPayments };
      });
    } else if (timeRange === 'yearly') {
      const currentYear = new Date().getFullYear();
      return Array.from({ length: 5 }).map((_, i) => {
        const year = currentYear - 4 + i;
        const groupedPayments = payments.filter(p => new Date(p.date).getFullYear() === year);
        const total = groupedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        return { label: year.toString(), fullDate: `Year ${year}`, total, groupedPayments };
      });
    } else if (timeRange === 'custom') {
      const fromD = new Date(customRange.from);
      const toD = new Date(customRange.to);
      toD.setHours(23, 59, 59, 999);
      if (isNaN(fromD.getTime()) || isNaN(toD.getTime()) || fromD > toD) return [];

      const months = [];
      let current = new Date(fromD.getFullYear(), fromD.getMonth(), 1);
      const end = new Date(toD.getFullYear(), toD.getMonth(), 1);
      
      while (current <= end) {
        months.push(new Date(current));
        current.setMonth(current.getMonth() + 1);
      }

      return months.map(date => {
        const groupedPayments = payments.filter(p => {
             const pd = new Date(p.date);
             if (pd < fromD || pd > toD) return false;
             return pd.getFullYear() === date.getFullYear() && pd.getMonth() === date.getMonth();
        });
        const total = groupedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        return { label: format(date, 'MMM yy'), fullDate: format(date, 'MMMM yyyy'), total, groupedPayments };
      });
    } else {
      const days = parseInt(timeRange);
      return Array.from({ length: days }).map((_, i) => {
        const date = subDays(new Date(), (days - 1) - i);
        const groupedPayments = payments.filter(p => isSameDay(new Date(p.date), date));
        const total = groupedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        
        let label = '';
        if (days <= 7) label = format(date, 'EEE');
        else if (days <= 15) label = format(date, 'dd MMM');
        else if (i % Math.ceil(days / 6) === 0 || i === days - 1) label = format(date, 'dd MMM');
        
        return { label, fullDate: format(date, 'MMMM do, yyyy'), total, groupedPayments };
      });
    }
  };

  const chartData = getChartData();
  const maxTotal = Math.max(...chartData.map(d => d.total), 1);

  return (
    <div className="dashboard-view">
      <div className="dashboard-grid">
        <StatCard 
          title="Total Outstanding" 
          value={`$${stats.totalOutstanding.toLocaleString()}`} 
          icon={<Clock size={24} />} 
          trend={stats.totalOutstanding > 0 ? "+12%" : "0%"} 
          color="#6366f1" 
        />
        <StatCard 
          title="Total Paid" 
          value={`$${stats.totalPaid.toLocaleString()}`} 
          icon={<CheckCircle size={24} />} 
          trend={stats.totalPaid > 0 ? "+8%" : "0%"} 
          color="#10b981" 
        />
        <StatCard 
          title="Suppliers" 
          value={stats.supplierCount} 
          icon={<TrendingUp size={24} />} 
          trend={stats.supplierCount > 0 ? "+2" : "0"} 
          color="#f59e0b" 
        />
        <StatCard 
          title="Pending Invoices" 
          value={stats.pendingInvoices} 
          icon={<AlertCircle size={24} />} 
          trend={stats.pendingInvoices > 0 ? "-3%" : "0%"} 
          color="#ef4444" 
        />
      </div>

      <div className="dashboard-content">
        <div className="recent-activity glass-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="panel-header">
            <h2>Recent Invoices</h2>
            <button className="view-all">View All</button>
          </div>
          <div className="invoice-list">
            {recentInvoices.length > 0 ? (
              recentInvoices.map(inv => (
                <div key={inv.id} className="invoice-item">
                  <div className="inv-info">
                    <span className="inv-supplier">{inv.supplierName}</span>
                    <span className="inv-number">{inv.invoiceNumber}</span>
                  </div>
                  <div className="inv-amount">${Number(inv.amount).toLocaleString()}</div>
                  <div className={`inv-status ${inv.status.toLowerCase()}`}>{inv.status}</div>
                </div>
              ))
            ) : (
              <div className="empty-state">No recent invoices</div>
            )}
          </div>
        </div>

        <div className="payment-chart glass-panel animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="panel-header" style={{ alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1rem', margin: 0, flex: 1 }}>Payment Overview</h2>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {timeRange === 'custom' && (
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <input 
                    type="date" 
                    value={customRange.from}
                    onChange={(e) => setCustomRange({...customRange, from: e.target.value})}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      outline: 'none'
                    }}
                  />
                  <span style={{color: 'var(--text-muted)', fontSize: '0.8rem'}}>to</span>
                  <input 
                    type="date" 
                    value={customRange.to}
                    onChange={(e) => setCustomRange({...customRange, to: e.target.value})}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      outline: 'none'
                    }}
                  />
                </div>
              )}
              <select 
                value={timeRange} 
                onChange={(e) => setTimeRange(e.target.value)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="7">7 Days</option>
                <option value="14">14 Days</option>
                <option value="monthly">Month</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          <div className="chart-placeholder" style={{ position: 'relative', height: '300px', display: 'flex', paddingTop: '40px', paddingBottom: '40px' }}>
            
            {/* Grid Lines */}
            <div style={{ position: 'absolute', left: '60px', right: 0, top: '40px', bottom: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', zIndex: 0 }}>
              {[1, 0.75, 0.5, 0.25, 0].map((perc, i) => (
                <div key={i} style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', height: 0, width: '100%', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '-50px', top: '-10px', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}>
                    ${((maxTotal * perc) / 1000).toFixed(1)}k
                  </span>
                </div>
              ))}
            </div>



            {/* Bars Area */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', position: 'relative', zIndex: 2, marginLeft: '60px' }}>
              {chartData.map((d, i) => {
                const isHovered = hoveredBar === d;
                const ratio = d.total / maxTotal;
                const totalBlocks = 8;
                let activeBlocks = Math.ceil(ratio * totalBlocks);
                if (activeBlocks === 0 && d.total > 0) activeBlocks = 1;
                
                return (
                  <div 
                    key={i} 
                    style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', cursor: 'pointer', flex: 1, position: 'relative' }}
                    onClick={() => setSelectedBar(d)}
                    onMouseMove={(e) => {
                      setHoveredBar(d);
                      setMousePos({ x: e.clientX, y: e.clientY });
                    }}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {/* Blocks Wrapper */}
                    <div style={{ height: `${Math.max(ratio * 100, 2)}%`, width: '100%', display: 'flex', flexDirection: 'column-reverse', gap: '4px', alignItems: 'center' }}>
                       {Array.from({ length: activeBlocks }).map((_, bIdx) => (
                         <div key={bIdx} style={{ 
                           width: 'min(100%, 28px)', 
                           flex: 1,
                           minHeight: '12px',
                           borderRadius: '6px', 
                           background: isHovered 
                              ? (bIdx === activeBlocks - 1 ? '#c4b5fd' : '#8b5cf6') 
                              : (bIdx === activeBlocks - 1 ? '#60a5fa' : '#3b82f6'),
                           opacity: d.total === 0 ? 0 : 1,
                           position: 'relative',
                           transition: 'all 0.2s'
                         }}>
                            {isHovered && bIdx === activeBlocks - 1 && (
                              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '4px', height: '4px', borderRadius: '50%', background: '#4c1d95' }}></div>
                            )}
                         </div>
                       ))}
                    </div>

                    {/* X-Axis Label */}
                    <div style={{
                       position: 'absolute',
                       bottom: '-32px',
                       fontSize: '0.75rem',
                       color: isHovered ? 'white' : 'var(--text-muted)',
                       background: isHovered ? '#8b5cf6' : 'transparent',
                       padding: '4px 8px',
                       borderRadius: '6px',
                       whiteSpace: 'nowrap',
                       fontWeight: isHovered ? 'bold' : 'normal',
                       transition: 'all 0.2s',
                       pointerEvents: 'none'
                    }}>{d.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {selectedBar && (
        <div className="modal-overlay" onClick={() => setSelectedBar(null)}>
          <div className="modal glass-panel animate-fade-in" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
              <div>
                <h2 style={{ margin: 0 }}>Payments for {selectedBar.fullDate}</h2>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Total: <strong style={{ color: 'var(--text-primary)' }}>${selectedBar.total.toLocaleString()}</strong>
                </div>
              </div>
              <button onClick={() => setSelectedBar(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
            </div>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {selectedBar.groupedPayments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedBar.groupedPayments.map((pay, idx) => {
                    const relatedInvoice = invoices.find(inv => inv.id === pay.invoiceId);
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div>
                          <div style={{ fontWeight: '600' }}>{relatedInvoice ? relatedInvoice.supplierName : 'Unknown'}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(pay.date).toLocaleDateString()} &bull; Method: {pay.method}</div>
                        </div>
                        <div style={{ fontWeight: '700', color: 'var(--success)' }}>
                          +${Number(pay.amount).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  No payments found in this period.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
