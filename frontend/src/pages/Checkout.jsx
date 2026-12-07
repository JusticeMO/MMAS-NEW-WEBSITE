import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Checkout = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    city: ''
  });

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const cartData = JSON.parse(localStorage.getItem('cart') || '[]');
    if (cartData.length === 0) {
      navigate('/cart');
      return;
    }
    setCart(cartData);
    setCartCount(cartData.reduce((sum, item) => sum + item.quantity, 0));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.full_name || !formData.email || !formData.phone || !formData.address || !formData.city) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    try {
      const orderData = {
        customer_info: formData,
        // Prices and the total are worked out by the server from current product data.
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        })),
        payment_method: 'paybill'
      };

      const response = await axios.post(`${API}/orders`, orderData);
      
      localStorage.removeItem('cart');
      toast.success('Order placed successfully!');
      
      // Pass the full order along: the public tracking endpoint only returns masked customer details.
      navigate(`/order-confirmation/${response.data.order_id}`, { state: { order: response.data } });
    } catch (error) {
      console.error('Error placing order:', error);
      if (error.response?.data?.detail) {
        toast.error(error.response.data.detail);
      } else {
        toast.error('Failed to place order. Please try again.');
      }
    } finally {
      setSubmitting(false);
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
            data-testid="checkout-title"
          >
            Checkout
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white border border-[#E5E5E5] p-8">
                <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="customer-info-title">Customer Information</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="full-name-label">Full Name *</label>
                    <input 
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                      className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                      required
                      data-testid="full-name-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="email-label">Email Address *</label>
                    <input 
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                      required
                      data-testid="email-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="phone-label">Phone Number *</label>
                    <input 
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                      required
                      data-testid="phone-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="address-label">Delivery Address *</label>
                    <input 
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                      required
                      data-testid="address-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="city-label">City *</label>
                    <input 
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                      required
                      data-testid="city-input"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#F9F9F7] border-l-4 border-[#D4AF37] p-8">
                <h2 className="text-2xl font-bold mb-4 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="payment-instructions-title">Payment Instructions</h2>
                
                <div className="space-y-4 text-sm">
                  <p className="text-gray-700" data-testid="payment-intro">After placing your order, please complete payment using M-Pesa Paybill:</p>
                  
                  <div className="bg-white p-6 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 font-bold">Paybill Number:</span>
                      <span className="text-2xl font-bold mono" data-testid="paybill-number">523456</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 font-bold">Account Number:</span>
                      <span className="text-lg font-bold" data-testid="account-number-info">Your Order ID</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 font-bold">Amount:</span>
                      <span className="text-2xl font-bold text-[#D4AF37]" data-testid="payment-amount">KES {getTotal().toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="bg-[#0A0A0A] text-white p-4">
                    <p className="text-xs" data-testid="payment-note">After completing payment, you will receive an order confirmation email with your Order ID. Please reply to that email with your M-Pesa transaction code for verification.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#F9F9F7] p-8 h-fit space-y-6">
              <h2 className="text-2xl font-bold uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="order-summary-title">Order Summary</h2>
              
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.product_id} className="flex justify-between text-sm" data-testid={`summary-item-${item.product_id}`}>
                    <span className="text-gray-600">{item.name} x{item.quantity}</span>
                    <span className="font-bold">KES {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#E5E5E5] pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span data-testid="checkout-total">KES {getTotal().toLocaleString()}</span>
                </div>
              </div>

              <button 
                type="submit"
                disabled={submitting}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="place-order-button"
              >
                {submitting ? 'Placing Order...' : 'Place Order'}
              </button>

              <p className="text-xs text-gray-600 text-center" data-testid="checkout-disclaimer">
                By placing your order, you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default Checkout;