import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar';
import { Package, ShoppingBag, AlertTriangle, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchDashboardStats();
  }, [navigate]);

  const fetchDashboardStats = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin/login');
      } else {
        toast.error('Failed to load dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <AdminSidebar activePage="dashboard" />
        <div className="flex-1 p-12">
          <div className="text-center" data-testid="loading-spinner">
            <p className="text-gray-500">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar activePage="dashboard" />
      
      <div className="flex-1 bg-[#F9F9F7]">
        <div className="p-12">
          <h1 
            className="text-4xl font-bold mb-8 uppercase tracking-widest"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="dashboard-title"
          >
            Dashboard
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-white p-6 border-l-4 border-[#D4AF37]" data-testid="stat-total-products">
              <div className="flex items-center justify-between mb-4">
                <Package size={32} className="text-[#D4AF37]" />
                <span className="text-3xl font-bold">{stats?.total_products || 0}</span>
              </div>
              <p className="text-sm text-gray-600 uppercase tracking-widest font-bold">Total Products</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-blue-600" data-testid="stat-total-orders">
              <div className="flex items-center justify-between mb-4">
                <ShoppingBag size={32} className="text-blue-600" />
                <span className="text-3xl font-bold">{stats?.total_orders || 0}</span>
              </div>
              <p className="text-sm text-gray-600 uppercase tracking-widest font-bold">Total Orders</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-orange-600" data-testid="stat-low-stock">
              <div className="flex items-center justify-between mb-4">
                <AlertTriangle size={32} className="text-orange-600" />
                <span className="text-3xl font-bold">{stats?.low_stock_products || 0}</span>
              </div>
              <p className="text-sm text-gray-600 uppercase tracking-widest font-bold">Low Stock Alerts</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-green-600" data-testid="stat-total-revenue">
              <div className="flex items-center justify-between mb-4">
                <DollarSign size={32} className="text-green-600" />
                <span className="text-2xl font-bold">KES {stats?.total_revenue.toLocaleString() || 0}</span>
              </div>
              <p className="text-sm text-gray-600 uppercase tracking-widest font-bold">Total Revenue</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-8">
              <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="recent-orders-title">Recent Orders</h2>
              
              {stats?.recent_orders && stats.recent_orders.length > 0 ? (
                <div className="space-y-4">
                  {stats.recent_orders.map((order) => (
                    <div key={order.order_id} className="flex justify-between items-center pb-4 border-b border-[#E5E5E5]" data-testid={`recent-order-${order.order_id}`}>
                      <div>
                        <p className="font-bold mono text-sm">{order.order_id}</p>
                        <p className="text-xs text-gray-600">{order.customer_info.full_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">KES {order.total.toLocaleString()}</p>
                        <span className={`text-xs px-2 py-1 ${
                          order.status === 'Pending' ? 'bg-orange-50 text-orange-600' :
                          order.status === 'Paid' ? 'bg-green-50 text-green-600' :
                          order.status === 'Shipped' ? 'bg-blue-50 text-blue-600' :
                          'bg-gray-50 text-gray-600'
                        }`}>{order.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8" data-testid="no-orders">No orders yet</p>
              )}

              <button 
                onClick={() => navigate('/admin/orders')}
                className="btn-secondary w-full mt-6"
                data-testid="view-all-orders-button"
              >
                View All Orders
              </button>
            </div>

            <div className="bg-white p-8">
              <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="quick-actions-title">Quick Actions</h2>
              
              <div className="space-y-4">
                <button 
                  onClick={() => navigate('/admin/products?action=add')}
                  className="btn-primary w-full"
                  data-testid="add-product-button"
                >
                  Add New Product
                </button>
                <button 
                  onClick={() => navigate('/admin/orders')}
                  className="btn-secondary w-full"
                  data-testid="manage-orders-button"
                >
                  Manage Orders
                </button>
                <button 
                  onClick={() => navigate('/admin/reports')}
                  className="btn-secondary w-full"
                  data-testid="view-reports-button"
                >
                  View Sales Reports
                </button>
              </div>

              {stats?.pending_orders > 0 && (
                <div className="mt-6 bg-orange-50 border-l-4 border-orange-600 p-4" data-testid="pending-orders-alert">
                  <p className="text-sm font-bold text-orange-900">You have {stats.pending_orders} pending order(s)</p>
                  <p className="text-xs text-orange-700 mt-1">Review and update payment status</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;