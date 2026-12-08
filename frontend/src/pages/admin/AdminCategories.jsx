import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminCategories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    image_url: '',
    description: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchCategories();
  }, [navigate]);

  const fetchCategories = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_token');

    const categoryData = {
      ...formData,
      slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-')
    };

    try {
      if (editingCategory) {
        await axios.put(`${API}/categories/${editingCategory.category_id}`, categoryData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Category updated successfully!');
      } else {
        await axios.post(`${API}/categories`, categoryData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Category added successfully!');
      }
      
      setShowModal(false);
      setEditingCategory(null);
      resetForm();
      fetchCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error(error.response?.data?.detail || 'Failed to save category');
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      image_url: category.image_url || '',
      description: category.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      await axios.delete(`${API}/categories/${categoryId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Category deleted successfully!');
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      image_url: '',
      description: ''
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    resetForm();
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar activePage="categories" />
      
      <div className="flex-1 bg-[#F9F9F7]">
        <div className="p-12">
          <div className="flex justify-between items-center mb-8">
            <h1 
              className="text-4xl font-bold uppercase tracking-widest"
              style={{fontFamily: 'Tenor Sans'}}
              data-testid="categories-title"
            >
              Categories
            </h1>
            <button 
              onClick={() => setShowModal(true)}
              className="btn-primary inline-flex items-center space-x-2"
              data-testid="add-category-button"
            >
              <Plus size={20} />
              <span>Add Category</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12" data-testid="loading-spinner">
              <p className="text-gray-500">Loading categories...</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white p-12 text-center" data-testid="no-categories">
              <p className="text-gray-500 mb-4">No categories yet</p>
              <button onClick={() => setShowModal(true)} className="btn-primary" data-testid="add-first-category-button">
                Add Your First Category
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => (
                <div 
                  key={category.category_id}
                  className="bg-white border border-[#E5E5E5] overflow-hidden"
                  data-testid={`category-card-${category.category_id}`}
                >
                  {category.image_url && (
                    <div className="h-48 overflow-hidden bg-[#F9F9F7]">
                      <img 
                        src={category.image_url}
                        alt={category.name}
                        className="w-full h-full object-cover"
                        data-testid="category-image"
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2" style={{fontFamily: 'Tenor Sans'}} data-testid="category-name">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1 mono" data-testid="category-slug">
                      Slug: {category.slug}
                    </p>
                    {category.description && (
                      <p className="text-sm text-gray-600 mb-4" data-testid="category-description">
                        {category.description}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-2 pt-4 border-t border-[#E5E5E5]">
                      <button 
                        onClick={() => handleEdit(category)}
                        className="flex-1 btn-secondary text-xs inline-flex items-center justify-center space-x-1"
                        data-testid="edit-category-button"
                      >
                        <Edit size={16} />
                        <span>Edit</span>
                      </button>
                      <button 
                        onClick={() => handleDelete(category.category_id)}
                        className="flex-1 bg-red-600 text-white hover:bg-red-700 transition-colors text-xs inline-flex items-center justify-center space-x-1 py-3 px-4 uppercase tracking-widest font-bold"
                        data-testid="delete-category-button"
                      >
                        <Trash2 size={16} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6" data-testid="category-modal">
          <div className="bg-white max-w-2xl w-full">
            <div className="bg-[#0A0A0A] text-white p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold uppercase tracking-widest" style={{fontFamily: 'Tenor Sans'}} data-testid="modal-title">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button onClick={closeModal} className="hover:text-[#D4AF37] transition-colors" data-testid="close-modal-button">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="name-label">Category Name *</label>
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
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="slug-label">Slug</label>
                <input 
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({...formData, slug: e.target.value})}
                  placeholder="Auto-generated if left empty"
                  className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                  data-testid="slug-input"
                />
                <p className="text-xs text-gray-500 mt-1">Leave empty to auto-generate from name</p>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="image-label">Image URL</label>
                <input 
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="https://example.com/image.jpg"
                  className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none px-0 py-3 outline-none transition-colors"
                  data-testid="image-input"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="description-label">Description</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-transparent border border-[#E5E5E5] focus:border-[#D4AF37] p-3 outline-none transition-colors"
                  rows="3"
                  data-testid="description-input"
                />
              </div>

              <div className="flex space-x-4 pt-6">
                <button 
                  type="submit"
                  className="btn-primary flex-1"
                  data-testid="save-category-button"
                >
                  {editingCategory ? 'Update Category' : 'Add Category'}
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

export default AdminCategories;
