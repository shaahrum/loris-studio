import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'تایید',
  cancelText = 'لغو',
  variant = 'danger',
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: 'text-red-400',
      iconBg: 'bg-red-500/10',
      border: 'border-red-500/30',
      button: 'bg-red-500 hover:bg-red-600 text-white'
    },
    warning: {
      icon: 'text-yellow-400',
      iconBg: 'bg-yellow-500/10',
      border: 'border-yellow-500/30',
      button: 'bg-yellow-500 hover:bg-yellow-600 text-white'
    },
    info: {
      icon: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10',
      border: 'border-cyan-500/30',
      button: 'bg-cyan-500 hover:bg-cyan-600 text-white'
    }
  };

  const style = variantStyles[variant];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="card max-w-md w-full animate-scale-in"
        style={{
          animation: 'scaleIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
        }}
      >
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start gap-4">
            <div className={`flex-shrink-0 w-12 h-12 ${style.iconBg} ${style.icon} rounded-full flex items-center justify-center border ${style.border}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="mb-2">{title}</h3>
              <p className="text-[hsl(var(--color-text-secondary))] leading-relaxed">
                {message}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 pt-0">
          <button
            onClick={onCancel}
            className="btn-outline flex-1"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`${style.button} flex-1 px-5 py-3 rounded-xl font-medium transition-all duration-200 active:scale-95 shadow-lg`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
