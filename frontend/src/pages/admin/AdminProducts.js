import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminProducts = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sku: '',
    category: '',
    stock: '',
    low_stock_threshold: '10',
    warranty: '',
    images: [{ url: '', alt: '' }],
    specifications: {}
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchProducts();
    fetchCategories();

    if (searchParams.get('action') === 'add') {
      setShowModal(true);
      setSearchParams({});
    }
  }, [navigate, searchParams, setSearchParams]);

  const fetchCategories = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = () => {
    setFormData({
      ...formData,
      images: [...formData.images, { url: '', alt: '' }]
    });
  };

  const handleImageChange = (index, field, value) => {
    const newImages = [...formData.images];
    newImages[index][field] = value;
    setFormData({ ...formData, images: newImages });
  };

  const handleRemoveImage = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_token');

    const validImages = formData.images.filter(img => img.url.trim() !== '');

    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      low_stock_threshold: parseInt(formData.low_stock_threshold),
      images: validImages
    };

    try {
      if (editingProduct) {
        await axios.put(`${API}/products/${editingProduct.product_id}`, productData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Product updated successfully!');
      } else {
        await axios.post(`${API}/products`, productData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Product added successfully!');
      }
      
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error(error.response?.data?.detail || 'Failed to save product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      sku: product.sku,
      category: product.category,
      stock: product.stock.toString(),
      low_stock_threshold: product.low_stock_threshold.toString(),
      warranty: product.warranty || '',
      images: product.images.length > 0 ? product.images : [{ url: '', alt: '' }],
      specifications: product.specifications || {}
    });
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      await axios.delete(`${API}/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Product deleted successfully!');
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      sku: '',
      category: '',
      stock: '',
      low_stock_threshold: '10',
      warranty: '',
      images: [{ url: '', alt: '' }],
      specifications: {}
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    resetForm();
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar activePage="products" />
      
      <div className="flex-1 bg-[#F9F9F7]">
        <div className="p-12">
          <div className="flex justify-between items-center mb-8">
            <h1 
              className="text-4xl font-bold uppercase tracking-widest"
              style={{fontFamily: 'Tenor Sans'}}
              data-testid="products-title"
            >
              Products
            </h1>
            <button 
              onClick={() => setShowModal(true)}
              className="btn-primary inline-flex items-center space-x-2"
              data-testid="add-product-button"
            >
              <Plus size={20} />
              <span>Add Product</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12" data-testid="loading-spinner">
              <p className="text-gray-500">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white p-12 text-center" data-testid="no-products">
              <p className="text-gray-500 mb-4">No products yet</p>
              <button onClick={() => setShowModal(true)} className="btn-primary" data-testid="add-first-product-button">
                Add Your First Product
              </button>
            </div>
          ) : (
            <div className="bg-white">
              <table className="w-full">
                <thead className="bg-[#0A0A0A] text-white">
                  <tr>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Image</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Name</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SKU</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Category</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Price</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Stock</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.product_id} className="border-b border-[#E5E5E5]" data-testid={`product-row-${product.product_id}`}>
                      <td className="p-4">
                        <img 
                          src={product.images[0]?.url || 'https://via.placeholder.com/60x60?text=No+Image'}
                          alt={product.name}
                          className="w-16 h-16 object-cover bg-[#F9F9F7]"
                          data-testid="product-image"
                        />
                      </td>
                      <td className="p-4">
                        <p className="font-bold" data-testid="product-name">{product.name}</p>
                      </td>
                      <td className="p-4">
                        <p className="mono text-sm" data-testid="product-sku">{product.sku}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-sm" data-testid="product-category">{product.category}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold" data-testid="product-price">KES {product.price.toLocaleString()}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-xs font-bold ${
                          product.stock === 0 ? 'bg-red-50 text-red-600' :
                          product.stock <= product.low_stock_threshold ? 'bg-orange-50 text-orange-600' :
                          'bg-green-50 text-green-600'
                        }`} data-testid="product-stock">
                          {product.stock}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleEdit(product)}
                            className="p-2 hover:bg-[#F9F9F7] transition-colors"
                            data-testid="edit-product-button"
                          >
                            <Edit size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(product.product_id)}
                            className="p-2 hover:bg-red-50 text-red-600 transition-colors"
                            data-testid="delete-product-button"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6" data-testid="product-modal">
          <div className="bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#0A0A0A] text-white p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="modal-title">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={closeModal} className="hover:text-[#D4AF37] transition-colors" data-testid="close-modal-button">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="name-label">Product Name *</label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                  required
                  data-testid="name-input"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="description-label">Description *</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-transparent border border-[#E5E5E5] focus:border-[#D4AF37] p-3 outline-none transition-colors"
                  rows="4"
                  required
                  data-testid="description-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="price-label">Price (KES) *</label>
                  <input 
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                    required
                    data-testid="price-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="sku-label">SKU *</label>
                  <input 
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                    required
                    data-testid="sku-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="category-label">Category *</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                    required
                    data-testid="category-input"
                  >
                    <option value="">Select Category</option>
                    <option value="Smart Locks">Smart Locks</option>
                    <option value="Padlocks">Padlocks</option>
                    <option value="Deadbolts">Deadbolts</option>
                    <option value="Door Handles">Door Handles</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="stock-label">Stock Quantity *</label>
                  <input 
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                    required
                    data-testid="stock-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="threshold-label">Low Stock Threshold</label>
                  <input 
                    type="number"
                    value={formData.low_stock_threshold}
                    onChange={(e) => setFormData({...formData, low_stock_threshold: e.target.value})}
                    className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                    data-testid="threshold-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="warranty-label">Warranty</label>
                  <input 
                    type="text"
                    value={formData.warranty}
                    onChange={(e) => setFormData({...formData, warranty: e.target.value})}
                    placeholder="e.g., 2 years"
                    className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                    data-testid="warranty-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-4 uppercase tracking-widest" data-testid="images-label">Product Images</label>
                {formData.images.map((image, index) => (
                  <div key={index} className="flex space-x-4 mb-4" data-testid={`image-input-${index}`}>
                    <input 
                      type="url"
                      value={image.url}
                      onChange={(e) => handleImageChange(index, 'url', e.target.value)}
                      placeholder="Image URL"
                      className="flex-1 bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                      data-testid={`image-url-${index}`}
                    />
                    {formData.images.length > 1 && (
                      <button 
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="text-red-600 hover:text-red-800"
                        data-testid={`remove-image-${index}`}
                      >
                        <X size={20} />
                      </button>
                    )}
                  </div>
                ))}
                <button 
                  type="button"
                  onClick={handleAddImage}
                  className="btn-secondary text-sm"
                  data-testid="add-image-button"
                >
                  Add Another Image
                </button>
              </div>

              <div className="flex space-x-4 pt-6">
                <button 
                  type="submit"
                  className="btn-primary flex-1"
                  data-testid="save-product-button"
                >
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </button>
                <button 
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary flex-1"
                  data-testid="cancel-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
