import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Package, Plus, Loader2, Trash2, Edit, DollarSign, Calendar, Tag } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { ConfirmDialog } from './ConfirmDialog';
import { ProductModal } from './ProductModal';
import { toJalali } from '../utils/date';

export function ProductsWithSupabase() {
  const toast = useToast();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(undefined);
  const [deleteProduct, setDeleteProduct] = useState<any>(undefined);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);
      const { data, error } = await db.products.getAll();
      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      console.error('Error loading products:', error);
      toast.error('خطا در بارگذاری محصولات', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteProduct(productId: string) {
    try {
      const { error } = await db.products.delete(productId);
      if (error) throw error;
      setProducts(products.filter(p => p.id !== productId));
      toast.success('محصول با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting product:', error);
      toast.error('خطا در حذف محصول', error.message);
    }
  }

  const filteredProducts = products.filter(product => {
    if (filter === 'all') return true;
    return product.status === filter;
  });

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      active: 'badge-success',
      inactive: 'badge-neutral',
      'coming-soon': 'badge-warning',
    };
    return badges[status] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      active: 'فعال',
      inactive: 'غیرفعال',
      'coming-soon': 'به زودی',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری محصولات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>محصولات</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت محصولات و خدمات • {filteredProducts.length} محصول
          </p>
        </div>
        <button 
          onClick={() => {
            setEditingProduct(undefined);
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>محصول جدید</span>
        </button>
      </div>

      {/* Filter */}
      <div className="card p-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field w-full sm:w-auto"
        >
          <option value="all">همه محصولات</option>
          <option value="active">فعال</option>
          <option value="inactive">غیرفعال</option>
          <option value="coming-soon">به زودی</option>
        </select>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div key={product.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
            {/* Image */}
            <div className="h-48 bg-gradient-to-br from-[hsl(var(--color-primary))] to-[hsl(var(--color-accent))] flex items-center justify-center overflow-hidden">
              {product.image_url ? (
                <img 
                  src={product.image_url} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement?.classList.add('flex');
                  }}
                />
              ) : (
                <Package className="w-16 h-16 text-white/50" />
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="mb-2">{product.name}</h3>
                  <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-2">
                    {product.description}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingProduct(product);
                      setIsModalOpen(true);
                    }}
                    className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                    title="ویرایش"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteProduct(product)}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Price & Status */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`badge ${getStatusBadge(product.status)}`}>
                    {getStatusLabel(product.status)}
                  </span>
                  {product.category && (
                    <span className="badge badge-neutral text-xs">
                      {product.category}
                    </span>
                  )}
                </div>
                {product.price && (
                  <div className="flex items-center gap-1 text-[hsl(var(--color-accent))]">
                    <DollarSign className="w-4 h-4" />
                    <span>{(product.price / 1000000).toFixed(0)}M</span>
                  </div>
                )}
              </div>

              {/* Features */}
              {product.features && product.features.length > 0 && (
                <div className="pt-4 border-t border-[hsl(var(--color-border-subtle))]">
                  <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-2">ویژگی‌ها:</p>
                  <ul className="text-sm space-y-1">
                    {product.features.slice(0, 3).map((feature: string, index: number) => (
                      <li key={index} className="text-[hsl(var(--color-text-secondary))]">
                        • {feature}
                      </li>
                    ))}
                    {product.features.length > 3 && (
                      <li className="text-[hsl(var(--color-text-tertiary))]">
                        و {product.features.length - 3} مورد دیگر...
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredProducts.length === 0 && (
          <div className="col-span-full card p-12 text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
            <p className="text-[hsl(var(--color-text-secondary))]">هنوز محصولی ثبت نشده</p>
          </div>
        )}
      </div>

      {/* Product Modal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(undefined);
        }}
        onSuccess={() => {
          loadProducts();
          setIsModalOpen(false);
          setEditingProduct(undefined);
        }}
        product={editingProduct}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteProduct !== undefined}
        title="حذف محصول"
        message={`آیا مطمئن هستید که می‌خواهید محصول "${deleteProduct?.name}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteProduct) {
            handleDeleteProduct(deleteProduct.id);
          }
          setDeleteProduct(undefined);
        }}
        onCancel={() => setDeleteProduct(undefined)}
      />
    </div>
  );
}
