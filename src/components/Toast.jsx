import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext({
  showToast: () => {},
});

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50 dark:fill-emerald-950/20" />,
    error: <XCircle className="w-5 h-5 text-rose-500 fill-rose-50 dark:fill-rose-950/20" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-500 fill-amber-50 dark:fill-amber-950/20" />,
    info: <Info className="w-5 h-5 text-sky-500 fill-sky-50 dark:fill-sky-950/20" />,
  };

  const bgColors = {
    success: "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-900 text-emerald-800 dark:text-emerald-350 shadow-emerald-500/5",
    error: "bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:border-rose-900 text-rose-800 dark:text-rose-350 shadow-rose-500/5",
    warning: "bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:border-amber-900 text-amber-800 dark:text-amber-350 shadow-amber-500/5",
    info: "bg-sky-50 border-sky-200 dark:bg-sky-950/50 dark:border-sky-900 text-sky-800 dark:text-sky-350 shadow-sky-500/5",
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Portal Container */}
      <div className="fixed top-4 right-4 left-4 md:left-auto z-50 flex flex-col gap-2 pointer-events-none max-w-sm ml-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 border rounded-2xl shadow-xl transition-all duration-300 animate-slide-in ${bgColors[toast.type]}`}
          >
            <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
            <p className="flex-1 text-sm font-semibold leading-snug">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg p-0.5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);

// Add custom slide-in animation styles for Toast
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes slideIn {
    from { transform: translateY(-1rem); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  .animate-slide-in {
    animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
`;
document.head.appendChild(styleSheet);
