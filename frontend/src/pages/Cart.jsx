import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Trash2, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const cartData = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(cartData);
    setCartCount(cartData.reduce((sum, item) => sum + item.quantity, 0));
  };

  const updateQuantity = (productId, newQuantity) => {
    const item = cart.find(i => i.product_id === productId);
    
    if (newQuantity > item.stock) {
      toast.error(`Only ${item.stock} items available`);
      return;
    }

    if (newQuantity < 1) return;

    const updatedCart = cart.map(item => 
      item.product_id === productId ? { ...item, quantity: newQuantity } : item
    );
    
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    loadCart();
  };

  const removeItem = (productId) => {
    const updatedCart = cart.filter(item => item.product_id !== productId);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    loadCart();
    toast.success('Item removed from cart');
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar cartCount={cartCount} />
        <div className="flex-1 flex items-center justify-center" data-testid="empty-cart">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4" style={{fontFamily: 'Tenor Sans'}}>Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some products to get started</p>
            <button onClick={() => navigate('/shop')} className="btn-primary" data-testid="continue-shopping-button">Continue Shopping</button>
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
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 
            className="text-4xl sm:text-5xl font-bold uppercase tracking-widest text-center"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="cart-title"
          >
            Shopping Cart
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div 
                key={item.product_id}
                className="bg-white border border-[#E5E5E5] p-6 flex items-center space-x-6"
                data-testid={`cart-item-${item.product_id}`}
              >
                <img 
                  src={item.image || 'https://via.placeholder.com/150x150?text=No+Image'}
                  alt={item.name}
                  className="w-24 h-24 object-cover bg-[#F9F9F7]"
                  data-testid="cart-item-image"
                />

                <div className="flex-1">
                  <h3 className="text-lg font-bold mb-2" style={{fontFamily: 'Tenor Sans'}} data-testid="cart-item-name">{item.name}</h3>
                  <p className="text-xl font-bold" data-testid="cart-item-price">KES {item.price.toLocaleString()}</p>
                </div>

                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                    className="w-8 h-8 border border-[#E5E5E5] hover:bg-[#F9F9F7] transition-colors flex items-center justify-center"
                    data-testid="cart-item-decrease"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center font-bold" data-testid="cart-item-quantity">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                    className="w-8 h-8 border border-[#E5E5E5] hover:bg-[#F9F9F7] transition-colors flex items-center justify-center"
                    data-testid="cart-item-increase"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button 
                  onClick={() => removeItem(item.product_id)}
                  className="text-red-600 hover:text-red-800 transition-colors"
                  data-testid="cart-item-remove"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-[#F9F9F7] p-8 h-fit space-y-6">
            <h2 className="text-2xl font-bold uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="order-summary-title">Order Summary</h2>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-bold" data-testid="cart-subtotal">KES {getTotal().toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Items:</span>
                <span className="font-bold" data-testid="cart-items-count">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
            </div>

            <div className="border-t border-[#E5E5E5] pt-4">
              <div className="flex justify-between text-xl font-bold">
                <span>Total:</span>
                <span data-testid="cart-total">KES {getTotal().toLocaleString()}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full"
              data-testid="proceed-to-checkout-button"
            >
              Proceed to Checkout
            </button>

            <button 
              onClick={() => navigate('/shop')}
              className="btn-secondary w-full"
              data-testid="continue-shopping-button"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Cart;