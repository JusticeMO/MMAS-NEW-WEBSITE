import { useNavigate } from 'react-router-dom';
import { Home, Package, ShoppingBag, BarChart3, LogOut, FolderOpen } from 'lucide-react';

const AdminSidebar = ({ activePage }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_email');
    navigate('/admin/login');
  };

  const menuItems = [
    { name: 'Dashboard', icon: Home, path: '/admin/dashboard', key: 'dashboard' },
    { name: 'Products', icon: Package, path: '/admin/products', key: 'products' },
    { name: 'Categories', icon: FolderOpen, path: '/admin/categories', key: 'categories' },
    { name: 'Orders', icon: ShoppingBag, path: '/admin/orders', key: 'orders' },
    { name: 'Reports', icon: BarChart3, path: '/admin/reports', key: 'reports' }
  ];

  return (
    <div className="bg-[#0A0A0A] text-white w-64 min-h-screen p-6 flex flex-col">
      <div className="mb-8">
        <img 
          src="https://customer-assets.emergentagent.com/job_43274871-7289-485b-897a-481ec8cdbdc0/artifacts/tg5inmx9_MMAS%20LOGO%20WHITE.png"
          alt="MMAS International"
          className="h-12 mb-2"
        />
        <p className="text-xs text-gray-400 uppercase tracking-widest">Admin Portal</p>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.key;
          
          return (
            <button
              key={item.key}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-4 py-3 transition-colors ${
                isActive ? 'bg-[#D4AF37] text-[#0A0A0A]' : 'hover:bg-[#1A1A1A]'
              }`}
              data-testid={`sidebar-${item.key}`}
            >
              <Icon size={20} />
              <span className="font-bold uppercase tracking-widest text-xs">{item.name}</span>
            </button>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center space-x-3 px-4 py-3 hover:bg-[#1A1A1A] transition-colors"
        data-testid="sidebar-logout"
      >
        <LogOut size={20} />
        <span className="font-bold uppercase tracking-widest text-xs">Logout</span>
      </button>
    </div>
  );
};

export default AdminSidebar;