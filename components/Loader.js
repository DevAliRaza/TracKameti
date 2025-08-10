export default function Loader({ label = "Loading" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-6">
      <div className="relative">
        <div className="h-14 w-14 rounded-full border-4 border-brand-200 border-t-brand-500 animate-spin" />
        <div className="absolute inset-0 rounded-full animate-pulseGlow" />
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}…</p>
    </div>
  );
}
