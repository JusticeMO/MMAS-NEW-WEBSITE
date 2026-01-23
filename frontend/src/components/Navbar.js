import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Navbar = ({ cartCount = 0 }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isAdmin = localStorage.getItem('admin_token');

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  return (
    <nav className="bg-[#0A0A0A] text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center space-x-3" data-testid="logo-link">
            <img 
              src="https://customer-assets.emergentagent.com/job_43274871-7289-485b-897a-481ec8cdbdc0/artifacts/tg5inmx9_MMAS%20LOGO%20WHITE.png" 
              alt="MMAS International" 
              className="h-12"
            />
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="hover:text-[#D4AF37] transition-colors duration-300 uppercase tracking-widest text-xs font-bold" data-testid="nav-home">Home</Link>
            <Link to="/shop" className="hover:text-[#D4AF37] transition-colors duration-300 uppercase tracking-widest text-xs font-bold" data-testid="nav-shop">Shop</Link>
            <Link to="/track-order" className="hover:text-[#D4AF37] transition-colors duration-300 uppercase tracking-widest text-xs font-bold" data-testid="nav-track-order">Track Order</Link>
            {isAdmin ? (
              <>
                <Link to="/admin/dashboard" className="hover:text-[#D4AF37] transition-colors duration-300 uppercase tracking-widest text-xs font-bold" data-testid="nav-admin-dashboard">Dashboard</Link>
                <button onClick={handleLogout} className="hover:text-[#D4AF37] transition-colors duration-300 uppercase tracking-widest text-xs font-bold" data-testid="nav-logout">Logout</button>
              </>
            ) : (
              <Link to="/admin/login" className="hover:text-[#D4AF37] transition-colors duration-300 uppercase tracking-widest text-xs font-bold" data-testid="nav-admin-login">Admin</Link>
            )}
            <Link to="/cart" className="relative hover:text-[#D4AF37] transition-colors duration-300" data-testid="nav-cart">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#D4AF37] text-[#0A0A0A] rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold" data-testid="cart-count">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          <button 
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-button"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden pb-4" data-testid="mobile-menu">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="hover:text-[#D4AF37] transition-colors uppercase tracking-widest text-xs font-bold" data-testid="mobile-nav-home">Home</Link>
              <Link to="/shop" className="hover:text-[#D4AF37] transition-colors uppercase tracking-widest text-xs font-bold" data-testid="mobile-nav-shop">Shop</Link>
              <Link to="/track-order" className="hover:text-[#D4AF37] transition-colors uppercase tracking-widest text-xs font-bold" data-testid="mobile-nav-track-order">Track Order</Link>
              {isAdmin ? (
                <>
                  <Link to="/admin/dashboard" className="hover:text-[#D4AF37] transition-colors uppercase tracking-widest text-xs font-bold" data-testid="mobile-nav-admin-dashboard">Dashboard</Link>
                  <button onClick={handleLogout} className="text-left hover:text-[#D4AF37] transition-colors uppercase tracking-widest text-xs font-bold" data-testid="mobile-nav-logout">Logout</button>
                </>
              ) : (
                <Link to="/admin/login" className="hover:text-[#D4AF37] transition-colors uppercase tracking-widest text-xs font-bold" data-testid="mobile-nav-admin-login">Admin</Link>
              )}
              <Link to="/cart" className="flex items-center space-x-2 hover:text-[#D4AF37] transition-colors" data-testid="mobile-nav-cart">
                <ShoppingCart size={20} />
                <span className="uppercase tracking-widest text-xs font-bold">Cart ({cartCount})</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;