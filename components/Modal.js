export default function Modal({ open, title, description, primaryText = "OK", onPrimary, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 animate-fadeIn" onClick={onClose} />
      <div className="relative z-10 w-[90%] max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-floating animate-scaleIn">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">✕</button>
        </div>
        {description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">{description}</p>
        )}
        <div className="flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm">Close</button>
          <button onClick={onPrimary} className="btn-primary px-5 py-2 rounded-lg text-white text-sm">{primaryText}</button>
        </div>
      </div>
    </div>
  );
}
