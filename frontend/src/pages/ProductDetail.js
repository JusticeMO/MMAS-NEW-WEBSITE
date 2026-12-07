import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShoppingCart, Check } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetchProduct();
    updateCartCount();
  }, [productId]);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
  };

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API}/products/${productId}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    if (product.stock === 0) {
      toast.error('This product is out of stock');
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`);
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.product_id === product.product_id);

    if (existingItem && existingItem.quantity + quantity > product.stock) {
      toast.error(`Only ${product.stock} items available. You already have ${existingItem.quantity} in your cart.`);
      return;
    }

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.price = product.price;
      existingItem.stock = product.stock;
    } else {
      cart.push({
        product_id: product.product_id,
        name: product.name,
        price: product.price,
        image: product.images[0]?.url || '',
        quantity: quantity,
        stock: product.stock
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    toast.success('Added to cart!');
  };

  const stockStatus = () => {
    if (product.stock === 0) return { text: 'Out of Stock', color: 'text-red-600', bgColor: 'bg-red-50' };
    if (product.stock <= product.low_stock_threshold) return { text: 'Low Stock', color: 'text-orange-600', bgColor: 'bg-orange-50' };
    return { text: 'In Stock', color: 'text-green-600', bgColor: 'bg-green-50' };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar cartCount={cartCount} />
        <div className="flex-1 flex items-center justify-center" data-testid="loading-spinner">
          <p className="text-gray-500">Loading product...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar cartCount={cartCount} />
        <div className="flex-1 flex items-center justify-center" data-testid="product-not-found">
          <div className="text-center">
            <p className="text-xl text-gray-500 mb-4">Product not found</p>
            <button onClick={() => navigate('/shop')} className="btn-primary" data-testid="back-to-shop-button">Back to Shop</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const status = stockStatus();
  const mainImage = product.images && product.images.length > 0 ? product.images[selectedImage].url : 'https://via.placeholder.com/600x600?text=No+Image';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={cartCount} />

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="aspect-square bg-[#F9F9F7] mb-4 overflow-hidden">
              <img 
                src={mainImage}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="product-main-image"
              />
            </div>
            
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image, index) => (
                  <div 
                    key={index}
                    className={`aspect-square bg-[#F9F9F7] cursor-pointer border-2 ${
                      selectedImage === index ? 'border-[#D4AF37]' : 'border-transparent'
                    } hover:border-[#E5E5E5] transition-all duration-300`}
                    onClick={() => setSelectedImage(index)}
                    data-testid={`product-thumbnail-${index}`}
                  >
                    <img src={image.url} alt={image.alt} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-2" data-testid="product-category">{product.category}</p>
              <h1 
                className="text-3xl sm:text-4xl font-bold mb-3"
                style={{fontFamily: 'Tenor Sans'}}
                data-testid="product-name"
              >
                {product.name}
              </h1>
              <p className="text-gray-600 leading-relaxed" data-testid="product-description">{product.description}</p>
            </div>

            <div className="flex items-center justify-between py-6 border-y border-[#E5E5E5]">
              <div>
                <p className="text-4xl font-bold" data-testid="product-price">KES {product.price.toLocaleString()}</p>
              </div>
              <div className={`px-4 py-2 ${status.bgColor} rounded-sm`}>
                <span className={`text-sm font-bold uppercase tracking-wider ${status.color}`} data-testid="product-stock-status">{status.text}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="quantity-label">Quantity</label>
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 border border-[#E5E5E5] hover:bg-[#F9F9F7] transition-colors"
                    data-testid="quantity-decrease"
                  >
                    -
                  </button>
                  <span className="text-xl font-bold w-12 text-center" data-testid="quantity-value">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="w-10 h-10 border border-[#E5E5E5] hover:bg-[#F9F9F7] transition-colors"
                    disabled={quantity >= product.stock}
                    data-testid="quantity-increase"
                  >
                    +
                  </button>
                  <span className="text-sm text-gray-500" data-testid="stock-available">({product.stock} available)</span>
                </div>
              </div>

              <button 
                onClick={addToCart}
                disabled={product.stock === 0}
                className="btn-primary w-full inline-flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="add-to-cart-button"
              >
                <ShoppingCart size={20} />
                <span>Add to Cart</span>
              </button>
            </div>

            <div className="bg-[#F9F9F7] p-6 space-y-3">
              <h3 className="text-lg font-bold uppercase tracking-widest mb-4" style={{fontFamily: 'Tenor Sans'}} data-testid="specifications-title">Product Details</h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">SKU:</span>
                  <span className="font-bold mono" data-testid="product-sku">{product.sku}</span>
                </div>
                
                {product.warranty && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Warranty:</span>
                    <span className="font-bold" data-testid="product-warranty">{product.warranty}</span>
                  </div>
                )}

                {product.specifications && Object.keys(product.specifications).length > 0 && (
                  <div className="pt-3 border-t border-[#E5E5E5]">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-1">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-bold" data-testid={`spec-${key}`}>{value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetail;