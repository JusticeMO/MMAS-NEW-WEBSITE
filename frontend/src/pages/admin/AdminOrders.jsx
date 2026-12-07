import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [paymentProof, setPaymentProof] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchOrders();
  }, [navigate]);

  const fetchOrders = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!newStatus) {
      toast.error('Please select a status');
      return;
    }

    const token = localStorage.getItem('admin_token');
    try {
      await axios.put(
        `${API}/orders/${selectedOrder.order_id}/status`,
        { status: newStatus, payment_proof: paymentProof || null },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Order status updated!');
      setSelectedOrder(null);
      setNewStatus('');
      setPaymentProof('');
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-orange-50 text-orange-600';
      case 'Paid':
        return 'bg-green-50 text-green-600';
      case 'Shipped':
        return 'bg-blue-50 text-blue-600';
      case 'Delivered':
        return 'bg-green-50 text-green-600';
      case 'Cancelled':
        return 'bg-red-50 text-red-600';
      default:
        return 'bg-gray-50 text-gray-600';
    }
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar activePage="orders" />
      
      <div className="flex-1 bg-[#F9F9F7]">
        <div className="p-12">
          <h1 
            className="text-4xl font-bold mb-8 uppercase tracking-widest"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="orders-title"
          >
            Orders
          </h1>

          {loading ? (
            <div className="text-center py-12" data-testid="loading-spinner">
              <p className="text-gray-500">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white p-12 text-center" data-testid="no-orders">
              <p className="text-gray-500">No orders yet</p>
            </div>
          ) : (
            <div className="bg-white">
              <table className="w-full">
                <thead className="bg-[#0A0A0A] text-white">
                  <tr>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Order ID</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Customer</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Date</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Total</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Status</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.order_id} className="border-b border-[#E5E5E5]" data-testid={`order-row-${order.order_id}`}>
                      <td className="p-4">
                        <p className="mono font-bold text-sm" data-testid="order-id">{order.order_id}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold" data-testid="customer-name">{order.customer_info.full_name}</p>
                        <p className="text-xs text-gray-600" data-testid="customer-email">{order.customer_info.email}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-sm" data-testid="order-date">
                          {new Date(order.created_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold" data-testid="order-total">KES {order.total.toLocaleString()}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 text-xs font-bold ${getStatusColor(order.status)}`} data-testid="order-status">
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => {
                            setSelectedOrder(order);
                            setNewStatus(order.status);
                          }}
                          className="btn-secondary text-xs"
                          data-testid="update-status-button"
                        >
                          Update Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6" data-testid="order-modal">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0A0A0A] text-white p-6">
              <h2 className="text-2xl font-bold uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="modal-title">
                Update Order Status
              </h2>
              <p className="text-sm text-gray-400 mt-2 mono" data-testid="modal-order-id">{selectedOrder.order_id}</p>
            </div>

            <div className="p-8 space-y-6">
              <div className="bg-[#F9F9F7] p-6">
                <h3 className="font-bold mb-4 uppercase tracking-widest text-sm" data-testid="customer-info-title">Customer Information</h3>
                <div className="space-y-2 text-sm">
                  <p><strong>Name:</strong> {selectedOrder.customer_info.full_name}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer_info.email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer_info.phone}</p>
                  <p><strong>Address:</strong> {selectedOrder.customer_info.address}, {selectedOrder.customer_info.city}</p>
                </div>
              </div>

              <div className="bg-[#F9F9F7] p-6">
                <h3 className="font-bold mb-4 uppercase tracking-widest text-sm" data-testid="order-items-title">Order Items</h3>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{item.product_name} x{item.quantity}</span>
                      <span className="font-bold">KES {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-[#E5E5E5] pt-2 mt-2 flex justify-between font-bold">
                    <span>Total:</span>
                    <span data-testid="modal-order-total">KES {selectedOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="status-label">Order Status *</label>
                <select 
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                  data-testid="status-select"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="payment-proof-label">M-Pesa Transaction Code (Optional)</label>
                <input 
                  type="text"
                  value={paymentProof}
                  onChange={(e) => setPaymentProof(e.target.value)}
                  placeholder="e.g., QA12BC3456"
                  className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                  data-testid="payment-proof-input"
                />
              </div>

              <div className="flex space-x-4">
                <button 
                  onClick={handleStatusUpdate}
                  className="btn-primary flex-1"
                  data-testid="save-status-button"
                >
                  Update Status
                </button>
                <button 
                  onClick={() => {
                    setSelectedOrder(null);
                    setNewStatus('');
                    setPaymentProof('');
                  }}
                  className="btn-secondary flex-1"
                  data-testid="cancel-button"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;