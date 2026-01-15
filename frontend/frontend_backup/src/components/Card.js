export default function Card({ title, right, children }) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}
