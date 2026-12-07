import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#0A0A0A] text-white mt-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-2xl font-bold mb-4" style={{fontFamily: 'Tenor Sans'}}>MMAS INTERNATIONAL LIMITED</h3>
            <p className="text-gray-400 text-sm leading-relaxed">Home of Quality House Fittings. Your trusted partner for premium door locks and security hardware.</p>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}}>Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="text-gray-400 hover:text-[#D4AF37] transition-colors" data-testid="footer-home">Home</a></li>
              <li><a href="/shop" className="text-gray-400 hover:text-[#D4AF37] transition-colors" data-testid="footer-shop">Shop</a></li>
              <li><a href="/track-order" className="text-gray-400 hover:text-[#D4AF37] transition-colors" data-testid="footer-track-order">Track Order</a></li>
              <li><a href="/admin/login" className="text-gray-400 hover:text-[#D4AF37] transition-colors" data-testid="footer-admin">Admin Portal</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4 uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}}>Contact Us</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center space-x-2" data-testid="footer-email">
                <Mail size={16} className="text-[#D4AF37]" />
                <span>info@mmasinternational.com</span>
              </li>
              <li className="flex items-center space-x-2" data-testid="footer-phone">
                <Phone size={16} className="text-[#D4AF37]" />
                <span>+254 700 000 000</span>
              </li>
              <li className="flex items-center space-x-2" data-testid="footer-address">
                <MapPin size={16} className="text-[#D4AF37]" />
                <span>Nairobi, Kenya</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm text-gray-500">
          <p>&copy; 2025 MMAS INTERNATIONAL LIMITED. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;