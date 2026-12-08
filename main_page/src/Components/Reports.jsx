import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';
import { useDispatch } from 'react-redux';
import { fetchReportsAction } from '../Services/Actions/cashBankActions';

function Reports({ businessId }) {
  const dispatch = useDispatch();
  const [report, setReport] = useState({ totalSales: 0, totalPurchases: 0, totalParties: 0, recentInvoices: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!businessId) return;
    dispatch(fetchReportsAction(businessId))
      .then((data) => {
        if (data?.success) setReport(data.report);
      })
      .finally(() => setLoading(false));
  }, [businessId]);

  return (
    <div className="form-stack">
      <div className="dash-grid-3">
        <div className="dash-card">
          <div className="form-summary-text">Total Sales (In)</div>
          <div className="form-summary-total">₹{Number(report.totalSales || 0).toFixed(2)}</div>
        </div>
        <div className="dash-card">
          <div className="form-summary-text">Total Purchases (Out)</div>
          <div className="form-summary-total">₹{Number(report.totalPurchases || 0).toFixed(2)}</div>
        </div>
        <div className="dash-card">
          <div className="form-summary-text">Total Parties</div>
          <div className="form-summary-total">{report.totalParties || 0}</div>
        </div>
      </div>

      <div className="form-card table-wrap">
        <h4 className="form-card-title">📊 Daybook / Recent Sale Report</h4>
        {loading ? (
          <p className="form-summary-text">Loading reports...</p>
        ) : (
          <table className="vyapar-table">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {report.recentInvoices?.length === 0 ? (
                <tr><td colSpan="4" className="table-empty-cell">No transactions found.</td></tr>
              ) : (
                report.recentInvoices?.map((inv) => (
                  <tr key={inv.id}>
                    <td className="td-bold">{inv.invoice_no}</td>
                    <td>{inv.customer_name}</td>
                    <td>{inv.customer_phone}</td>
                    <td className="td-total">₹{Number(inv.grand_total || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Reports;
