export function Logo({ className = "h-10", showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo Icon - Simple L shape inspired by Loris */}
      <div className="relative h-full aspect-square">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
          {/* Gradient Definitions */}
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(212, 100%, 48%)" />
              <stop offset="100%" stopColor="hsl(173, 80%, 50%)" />
            </linearGradient>
          </defs>
          
          {/* Background Circle with Gradient */}
          <circle cx="50" cy="50" r="45" fill="url(#logoGradient)" opacity="0.15" />
          
          {/* Main L Shape */}
          <path
            d="M 30 20 L 40 20 L 40 70 L 70 70 L 70 80 L 30 80 Z"
            fill="url(#logoGradient)"
          />
          
          {/* Accent Dot */}
          <circle cx="65" cy="35" r="6" fill="hsl(173, 80%, 50%)" />
        </svg>
      </div>
      
      {showText && (
        <div className="flex flex-col">
          <span className="font-semibold text-xl leading-tight tracking-tight">
            Loris Studio
          </span>
          <span className="text-xs text-[hsl(var(--color-text-secondary))] leading-tight">
            Operating System
          </span>
        </div>
      )}
    </div>
  );
}
