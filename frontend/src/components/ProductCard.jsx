import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const mainImage = product.images && product.images.length > 0 ? product.images[0].url : 'https://via.placeholder.com/400x400?text=No+Image';

  const stockStatus = () => {
    if (product.stock === 0) return { text: 'Out of Stock', color: 'text-red-600' };
    if (product.stock <= product.low_stock_threshold) return { text: 'Low Stock', color: 'text-orange-600' };
    return { text: 'In Stock', color: 'text-green-600' };
  };

  const status = stockStatus();

  return (
    <div 
      className="group bg-white border border-transparent hover:border-[#E5E5E5] transition-all duration-300 p-4 cursor-pointer product-card"
      onClick={() => navigate(`/product/${product.product_id}`)}
      data-testid={`product-card-${product.product_id}`}
    >
      <div className="aspect-square overflow-hidden mb-4 bg-[#F9F9F7]">
        <img 
          src={mainImage} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          data-testid="product-image"
        />
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-gray-500" data-testid="product-category">{product.category}</p>
        <h3 className="text-lg font-bold" style={{fontFamily: 'Tenor Sans'}} data-testid="product-name">{product.name}</h3>
        <p className="text-sm text-gray-600 line-clamp-2" data-testid="product-description">{product.description}</p>
        
        <div className="flex items-center justify-between pt-2">
          <p className="text-2xl font-bold" data-testid="product-price">KES {product.price.toLocaleString()}</p>
          <span className={`text-xs font-bold uppercase tracking-wider ${status.color}`} data-testid="product-stock-status">{status.text}</span>
        </div>

        <p className="text-xs text-gray-500 mono" data-testid="product-sku">SKU: {product.sku}</p>
      </div>
    </div>
  );
};

export default ProductCard;