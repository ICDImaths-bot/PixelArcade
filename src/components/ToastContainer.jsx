import { AnimatePresence, motion } from 'framer-motion';
import { Award, Sparkles, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useArcade();

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto arcade-glass rounded-lg border px-4 py-3 shadow-2xl flex items-start gap-3"
            style={{
              borderColor: `${toast.accent}70`,
              boxShadow: `0 0 22px ${toast.accent}25`,
            }}
          >
            <div
              className="mt-0.5 p-1.5 rounded border shrink-0"
              style={{
                borderColor: `${toast.accent}60`,
                backgroundColor: `${toast.accent}18`,
                color: toast.accent,
              }}
            >
              {toast.type === 'achievement' ? (
                <Award className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="font-pixel text-[10px] leading-relaxed"
                style={{ color: toast.accent }}
              >
                {toast.title}
              </p>
              <p className="text-xs text-[#F1F5F9]/85 mt-1 leading-snug">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
