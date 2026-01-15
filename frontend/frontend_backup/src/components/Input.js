export default function Input({ label, error, className = "", ...props }) {
  return (
    <div className={className}>
      {label ? <label className="text-sm">{label}</label> : null}
      <input
        {...props}
        className={`mt-1 w-full rounded-xl border p-3 outline-none focus:ring-2 focus:ring-black/10 ${
          error ? "border-red-500" : ""
        }`}
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
