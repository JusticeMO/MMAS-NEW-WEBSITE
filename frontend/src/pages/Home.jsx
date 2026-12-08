import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { ArrowRight } from 'lucide-react';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetchProducts();
    updateCartCount();
  }, []);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data.slice(0, 6));
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    {
      name: 'Smart Locks',
      image: 'https://images.pexels.com/photos/7522609/pexels-photo-7522609.jpeg',
      slug: 'Smart Locks'
    },
    {
      name: 'Padlocks',
      image: 'https://images.unsplash.com/photo-1765568183720-a8a5e50b6086?crop=entropy&cs=srgb&fm=jpg&q=85',
      slug: 'Padlocks'
    },
    {
      name: 'Door Handles',
      image: 'https://images.pexels.com/photos/34968702/pexels-photo-34968702.jpeg',
      slug: 'Door Handles'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={cartCount} />

      <section 
        className="relative h-[600px] flex items-center justify-center bg-cover bg-center noise-texture"
        style={{
          backgroundImage: 'linear-gradient(rgba(10, 10, 10, 0.6), rgba(10, 10, 10, 0.6)), url(https://images.unsplash.com/photo-1767713421795-ca09a9d05c38?crop=entropy&cs=srgb&fm=jpg&q=85)'
        }}
        data-testid="hero-section"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center text-white">
          <h1 
            className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 uppercase tracking-widest"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="hero-title"
          >
            Secure Your World
          </h1>
          <p className="text-lg sm:text-xl mb-8 max-w-2xl mx-auto" data-testid="hero-subtitle">
            Premium door locks and security hardware for homes and businesses. Quality you can trust.
          </p>
          <button 
            onClick={() => navigate('/shop')}
            className="btn-primary inline-flex items-center space-x-2"
            data-testid="hero-cta-button"
          >
            <span>Explore Products</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl sm:text-4xl font-bold mb-4 uppercase tracking-widest"
              style={{fontFamily: 'Tenor Sans'}}
              data-testid="categories-title"
            >
              Shop by Category
            </h2>
            <p className="text-gray-600" data-testid="categories-subtitle">Discover our range of quality security products</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((category, index) => (
              <div 
                key={index}
                className="group relative h-80 overflow-hidden cursor-pointer"
                onClick={() => navigate(`/shop?category=${category.slug}`)}
                data-testid={`category-card-${category.slug}`}
              >
                <img 
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent flex items-end p-8">
                  <h3 
                    className="text-2xl font-bold text-white uppercase tracking-widest"
                    style={{fontFamily: 'Tenor Sans'}}
                    data-testid="category-name"
                  >
                    {category.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#F9F9F7]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl sm:text-4xl font-bold mb-4 uppercase tracking-widest"
              style={{fontFamily: 'Tenor Sans'}}
              data-testid="featured-products-title"
            >
              Featured Products
            </h2>
            <p className="text-gray-600" data-testid="featured-products-subtitle">Our most popular security solutions</p>
          </div>

          {loading ? (
            <div className="text-center py-12" data-testid="loading-spinner">
              <p className="text-gray-500">Loading products...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-x-8 md:gap-y-16">
              {products.map((product) => (
                <ProductCard key={product.product_id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <button 
              onClick={() => navigate('/shop')}
              className="btn-secondary"
              data-testid="view-all-products-button"
            >
              View All Products
            </button>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#0A0A0A] text-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div data-testid="feature-quality">
              <div className="w-16 h-16 bg-[#D4AF37] rounded-sm mx-auto mb-6 flex items-center justify-center">
                <span className="text-3xl font-bold text-[#0A0A0A]">★</span>
              </div>
              <h3 className="text-xl font-bold mb-3 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}}>Premium Quality</h3>
              <p className="text-gray-400 text-sm">Only the finest materials and craftsmanship in every product</p>
            </div>

            <div data-testid="feature-warranty">
              <div className="w-16 h-16 bg-[#D4AF37] rounded-sm mx-auto mb-6 flex items-center justify-center">
                <span className="text-3xl font-bold text-[#0A0A0A]">✓</span>
              </div>
              <h3 className="text-xl font-bold mb-3 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}}>Warranty Protected</h3>
              <p className="text-gray-400 text-sm">Comprehensive warranty coverage on all products</p>
            </div>

            <div data-testid="feature-support">
              <div className="w-16 h-16 bg-[#D4AF37] rounded-sm mx-auto mb-6 flex items-center justify-center">
                <span className="text-3xl font-bold text-[#0A0A0A]">⚡</span>
              </div>
              <h3 className="text-xl font-bold mb-3 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}}>Expert Support</h3>
              <p className="text-gray-400 text-sm">Dedicated customer service for all your security needs</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;