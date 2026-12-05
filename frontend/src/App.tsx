export default function App() {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-xl shadow-md p-6 space-y-4 border border-slate-200">
        <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full">
          Tailwind CSS v4 Active
        </span>

        <h1 className="text-2xl font-bold text-slate-900">
          Setup Verified
        </h1>

        <p className="text-slate-600 text-sm leading-relaxed">
          If you see a centered white card, a light gray background, and styled typography, Tailwind is compiling properly.
        </p>

        <button
          type="button"
          className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:scale-95 transition text-white font-medium rounded-lg cursor-pointer"
        >
          Hover & Click Me
        </button>
      </div>
    </div>
  );
}