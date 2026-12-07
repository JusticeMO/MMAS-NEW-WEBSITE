import { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Search, CheckCircle, Clock, Truck, Package, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TrackOrder = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [cartCount, setCartCount] = useState(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!orderId.trim()) {
      toast.error('Please enter an order ID');
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const response = await axios.get(`${API}/orders/track/${encodeURIComponent(orderId.trim())}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error tracking order:', error);
      if (error.response?.status === 404) {
        toast.error('Order not found');
      } else {
        toast.error('Failed to track order');
      }
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <Clock size={48} className="text-orange-600" />;
      case 'Paid':
        return <CheckCircle size={48} className="text-green-600" />;
      case 'Shipped':
        return <Truck size={48} className="text-blue-600" />;
      case 'Delivered':
        return <Package size={48} className="text-green-600" />;
      case 'Cancelled':
        return <XCircle size={48} className="text-red-600" />;
      default:
        return <Clock size={48} className="text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'text-orange-600 bg-orange-50';
      case 'Paid':
        return 'text-green-600 bg-green-50';
      case 'Shipped':
        return 'text-blue-600 bg-blue-50';
      case 'Delivered':
        return 'text-green-600 bg-green-50';
      case 'Cancelled':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={cartCount} />

      <div className="bg-[#0A0A0A] text-white py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 
            className="text-4xl sm:text-5xl font-bold uppercase tracking-widest text-center"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="track-order-title"
          >
            Track Your Order
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 md:px-12 py-12">
        <form onSubmit={handleSearch} className="mb-12">
          <div className="bg-white border border-[#E5E5E5] p-8">
            <label className="block text-sm font-bold mb-4 uppercase tracking-widest" data-testid="order-id-label">
              Enter Your Order ID
            </label>
            <div className="flex space-x-4">
              <input 
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g., ORD-12345678"
                className="flex-1 bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                data-testid="order-id-input"
              />
              <button 
                type="submit"
                disabled={loading}
                className="btn-primary inline-flex items-center space-x-2 disabled:opacity-50"
                data-testid="track-order-button"
              >
                <Search size={16} />
                <span>{loading ? 'Searching...' : 'Track Order'}</span>
              </button>
            </div>
          </div>
        </form>

        {loading && (
          <div className="text-center py-12" data-testid="loading-spinner">
            <p className="text-gray-500">Searching for your order...</p>
          </div>
        )}

        {!loading && searched && !order && (
          <div className="text-center py-12 bg-[#F9F9F7] p-8" data-testid="order-not-found">
            <p className="text-xl text-gray-500">Order not found. Please check your Order ID and try again.</p>
          </div>
        )}

        {order && (
          <div className="space-y-8" data-testid="order-details">
            <div className="bg-[#F9F9F7] p-8 text-center">
              <div className="mb-6">
                {getStatusIcon(order.status)}
              </div>
              <p className="text-sm text-gray-600 mb-2">Order ID</p>
              <p className="text-3xl font-bold mono mb-4" data-testid="order-id-display">{order.order_id}</p>
              <div className={`inline-block px-6 py-2 ${getStatusColor(order.status)}`}>
                <span className="text-lg font-bold uppercase tracking-widest" data-testid="order-status">{order.status}</span>
              </div>
              <p className="text-sm text-gray-600 mt-4" data-testid="order-date">
                Order placed on {new Date(order.created_at).toLocaleDateString('en-GB', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </div>

            <div className="bg-white border border-[#E5E5E5] p-8">
              <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="order-items-title">Order Items</h2>
              
              <div className="space-y-4 mb-6">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm pb-4 border-b border-[#E5E5E5]" data-testid={`order-item-${index}`}>
                    <div>
                      <p className="font-bold">{item.product_name}</p>
                      <p className="text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-bold">KES {(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between text-xl font-bold pt-4 border-t-2 border-[#0A0A0A]">
                <span>Total:</span>
                <span data-testid="order-total">KES {order.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-white border border-[#E5E5E5] p-8">
              <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="delivery-info-title">Delivery Information</h2>
              
              <div className="space-y-2 text-sm">
                <p><strong>Name:</strong> <span data-testid="customer-name">{order.customer_info.full_name}</span></p>
                <p><strong>Email:</strong> <span data-testid="customer-email">{order.customer_info.email}</span></p>
                <p><strong>Phone:</strong> <span data-testid="customer-phone">{order.customer_info.phone}</span></p>
                <p><strong>Address:</strong> <span data-testid="customer-address">{order.customer_info.address}</span></p>
                <p><strong>City:</strong> <span data-testid="customer-city">{order.customer_info.city}</span></p>
              </div>
            </div>

            {order.status === 'Pending' && (
              <div className="bg-[#F0F0EB] border-l-4 border-[#D4AF37] p-6" data-testid="payment-reminder">
                <h3 className="font-bold mb-2 uppercase tracking-widest text-sm">Payment Pending</h3>
                <p className="text-sm text-gray-700">Please complete your payment using the M-Pesa Paybill details sent to your email.</p>
                <div className="mt-4 space-y-2">
                  <p className="text-sm"><strong>Paybill:</strong> 523456</p>
                  <p className="text-sm"><strong>Account:</strong> {order.order_id}</p>
                  <p className="text-sm"><strong>Amount:</strong> KES {order.total.toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default TrackOrder;
