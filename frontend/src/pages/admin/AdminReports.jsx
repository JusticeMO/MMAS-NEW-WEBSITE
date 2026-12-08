import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar';
import { Download, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminReports = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('daily');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
  }, [navigate]);

  const fetchReport = async (selectedPeriod) => {
    setLoading(true);
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/admin/reports/sales?period=${selectedPeriod}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReportData(response.data);
    } catch (error) {
      console.error('Error fetching report:', error);
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    fetchReport(newPeriod);
  };

  const exportToCSV = () => {
    if (!reportData || !reportData.orders.length) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Order ID', 'Customer Name', 'Email', 'Total', 'Status', 'Date'];
    const rows = reportData.orders.map(order => [
      order.order_id,
      order.customer_info.full_name,
      order.customer_info.email,
      order.total,
      order.status,
      new Date(order.created_at).toLocaleDateString()
    ]);

    // Quote every cell (names can contain commas or quotes) and neutralise
    // values that a spreadsheet would run as a formula (=, +, -, @).
    const toCell = (value) => {
      let text = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    let csv = headers.map(toCell).join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(toCell).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${period}-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Report exported successfully!');
  };

  useEffect(() => {
    fetchReport('daily');
  }, []);

  return (
    <div className="flex min-h-screen">
      <AdminSidebar activePage="reports" />
      
      <div className="flex-1 bg-[#F9F9F7]">
        <div className="p-12">
          <div className="flex justify-between items-center mb-8">
            <h1 
              className="text-4xl font-bold uppercase tracking-widest"
              style={{fontFamily: 'Tenor Sans'}}
              data-testid="reports-title"
            >
              Sales Reports
            </h1>
            <button 
              onClick={exportToCSV}
              disabled={!reportData || !reportData.orders.length}
              className="btn-primary inline-flex items-center space-x-2 disabled:opacity-50"
              data-testid="export-csv-button"
            >
              <Download size={20} />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="mb-8">
            <div className="flex space-x-3">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  onClick={() => handlePeriodChange(p)}
                  className={`px-6 py-2 uppercase tracking-widest text-xs font-bold transition-all duration-300 ${
                    period === p
                      ? 'bg-[#0A0A0A] text-white'
                      : 'bg-white text-[#0A0A0A] hover:bg-[#E5E5E5]'
                  }`}
                  data-testid={`period-${p}-button`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12" data-testid="loading-spinner">
              <p className="text-gray-500">Loading report...</p>
            </div>
          ) : reportData ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 border-l-4 border-[#D4AF37]" data-testid="stat-period">
                  <div className="flex items-center justify-between mb-4">
                    <TrendingUp size={32} className="text-[#D4AF37]" />
                  </div>
                  <p className="text-sm text-gray-600 uppercase tracking-widest font-bold mb-2">Period</p>
                  <p className="text-3xl font-bold capitalize">{reportData.period}</p>
                </div>

                <div className="bg-white p-8 border-l-4 border-blue-600" data-testid="stat-total-orders">
                  <p className="text-sm text-gray-600 uppercase tracking-widest font-bold mb-2">Total Orders</p>
                  <p className="text-3xl font-bold">{reportData.total_orders}</p>
                </div>

                <div className="bg-white p-8 border-l-4 border-green-600" data-testid="stat-total-sales">
                  <p className="text-sm text-gray-600 uppercase tracking-widest font-bold mb-2">Total Sales</p>
                  <p className="text-3xl font-bold">KES {reportData.total_sales.toLocaleString()}</p>
                </div>
              </div>

              {reportData.orders.length > 0 ? (
                <div className="bg-white">
                  <div className="p-6 border-b border-[#E5E5E5]">
                    <h2 className="text-2xl font-bold uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="orders-list-title">
                      Orders in this Period
                    </h2>
                  </div>
                  <table className="w-full">
                    <thead className="bg-[#F9F9F7]">
                      <tr>
                        <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Order ID</th>
                        <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Customer</th>
                        <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Date</th>
                        <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Total</th>
                        <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.orders.map((order) => (
                        <tr key={order.order_id} className="border-b border-[#E5E5E5]" data-testid={`report-order-${order.order_id}`}>
                          <td className="p-4">
                            <p className="mono font-bold text-sm">{order.order_id}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-bold">{order.customer_info.full_name}</p>
                          </td>
                          <td className="p-4">
                            <p className="text-sm">
                              {new Date(order.created_at).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </p>
                          </td>
                          <td className="p-4">
                            <p className="font-bold">KES {order.total.toLocaleString()}</p>
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 text-xs font-bold ${
                              order.status === 'Pending' ? 'bg-orange-50 text-orange-600' :
                              order.status === 'Paid' ? 'bg-green-50 text-green-600' :
                              order.status === 'Shipped' ? 'bg-blue-50 text-blue-600' :
                              order.status === 'Delivered' ? 'bg-green-50 text-green-600' :
                              'bg-gray-50 text-gray-600'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-white p-12 text-center" data-testid="no-orders">
                  <p className="text-gray-500">No orders in this period</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;