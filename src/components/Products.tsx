import { useState } from 'react';
import { mockProducts } from '../data/mockData';
import { Plus, Package, CheckCircle2, Clock, Circle } from 'lucide-react';

export function Products() {
  const [products] = useState(mockProducts);

  const getStatusBadge = (status: string) => {
    const badges = {
      concept: 'badge-info',
      development: 'badge-warning',
      testing: 'badge-warning',
      launched: 'badge-success',
    };
    return badges[status as keyof typeof badges] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      concept: 'مفهوم',
      development: 'در حال توسعه',
      testing: 'تست',
      launched: 'راه‌اندازی شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getRoadmapIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'in-progress':
        return <Clock className="w-5 h-5 text-amber-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getRoadmapLabel = (status: string) => {
    const labels = {
      completed: 'تکمیل شده',
      'in-progress': 'در حال انجام',
      planned: 'برنامه‌ریزی شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>محصولات و R&D</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت محصولات و تحقیق و توسعه
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          <span>محصول جدید</span>
        </button>
      </div>

      {/* Products */}
      <div className="space-y-6">
        {products.map((product) => (
          <div key={product.id} className="card overflow-hidden">
            <div className="p-6 border-b border-[hsl(var(--color-border))]">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[hsl(var(--color-accent-light))] rounded-lg">
                    <Package className="w-8 h-8 text-[hsl(var(--color-accent))]" />
                  </div>
                  <div>
                    <h2 className="mb-2">{product.name}</h2>
                    <p className="text-[hsl(var(--color-text-secondary))] mb-3">
                      {product.description}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${getStatusBadge(product.status)}`}>
                        {getStatusLabel(product.status)}
                      </span>
                      <span className="text-sm text-[hsl(var(--color-text-secondary))]">
                        نسخه {product.version}
                      </span>
                    </div>
                  </div>
                </div>
                <button className="btn-outline text-sm">جزئیات</button>
              </div>
            </div>

            {/* Roadmap */}
            <div className="p-6 bg-[hsl(var(--color-bg))]">
              <h4 className="mb-4">نقشه راه</h4>
              <div className="overflow-x-auto">
                <div className="flex gap-4 min-w-max lg:min-w-0">
                  {product.roadmap.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex-1 min-w-[200px] lg:min-w-0"
                    >
                      <div className="card p-4">
                        <div className="flex items-center gap-2 mb-2">
                          {getRoadmapIcon(item.status)}
                          <span className="text-sm">{getRoadmapLabel(item.status)}</span>
                        </div>
                        <h5 className="text-sm mb-2">{item.title}</h5>
                        <p className="text-xs text-[hsl(var(--color-text-secondary))]">
                          {item.dueDate}
                        </p>
                      </div>
                      {index < product.roadmap.length - 1 && (
                        <div className="hidden lg:block h-px bg-[hsl(var(--color-border))] mt-4" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
