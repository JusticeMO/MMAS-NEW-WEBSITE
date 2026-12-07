import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { CheckCircle, Clock, Truck, Package } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const placedOrder = location.state?.order?.order_id === orderId ? location.state.order : null;
  const [order, setOrder] = useState(placedOrder);
  const [loading, setLoading] = useState(!placedOrder);
  const [cartCount] = useState(0);

  useEffect(() => {
    if (placedOrder) return;
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`${API}/orders/track/${encodeURIComponent(orderId)}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Failed to load order details');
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
      default:
        return <Clock size={48} className="text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar cartCount={cartCount} />
        <div className="flex-1 flex items-center justify-center" data-testid="loading-spinner">
          <p className="text-gray-500">Loading order details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar cartCount={cartCount} />
        <div className="flex-1 flex items-center justify-center" data-testid="order-not-found">
          <div className="text-center">
            <p className="text-xl text-gray-500 mb-4">Order not found</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={cartCount} />

      <div className="bg-[#0A0A0A] text-white py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <CheckCircle size={64} className="mx-auto mb-4 text-[#D4AF37]" />
          <h1 
            className="text-4xl sm:text-5xl font-bold uppercase tracking-widest mb-4"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="confirmation-title"
          >
            Order Placed Successfully!
          </h1>
          <p className="text-gray-400" data-testid="confirmation-subtitle">Thank you for your order. We've sent a confirmation email to {order.customer_info.email}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 md:px-12 py-12">
        <div className="space-y-8">
          <div className="bg-[#F9F9F7] p-8 text-center">
            <div className="mb-6">
              {getStatusIcon(order.status)}
            </div>
            <p className="text-sm text-gray-600 mb-2">Order ID</p>
            <p className="text-3xl font-bold mono mb-4" data-testid="order-id">{order.order_id}</p>
            <div className="inline-block px-6 py-2 bg-white border-2 border-[#D4AF37]">
              <span className="text-lg font-bold uppercase tracking-widest" data-testid="order-status">{order.status}</span>
            </div>
          </div>

          <div className="bg-white border border-[#E5E5E5] p-8">
            <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="payment-instructions-title">Complete Your Payment</h2>
            
            <div className="bg-[#F0F0EB] border-l-4 border-[#D4AF37] p-6 mb-6">
              <h3 className="font-bold mb-4 uppercase tracking-widest text-sm">M-Pesa Paybill Instructions:</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">1. Go to M-Pesa Menu</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">2. Select Lipa na M-Pesa → Pay Bill</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">3. Enter Business Number:</span>
                  <span className="text-2xl font-bold mono" data-testid="paybill-number">523456</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">4. Enter Account Number:</span>
                  <span className="text-xl font-bold" data-testid="account-number">{order.order_id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">5. Enter Amount:</span>
                  <span className="text-2xl font-bold text-[#D4AF37]" data-testid="payment-amount">KES {order.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">6. Enter your M-Pesa PIN and confirm</span>
                </div>
              </div>
            </div>

            <div className="bg-[#0A0A0A] text-white p-6">
              <p className="text-sm" data-testid="payment-confirmation-note">
                <strong>Important:</strong> After completing the payment, please reply to the order confirmation email with your M-Pesa transaction code (e.g., QA12BC3456). This helps us verify your payment quickly.
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E5E5E5] p-8">
            <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="order-details-title">Order Details</h2>
            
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
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default OrderConfirmation;