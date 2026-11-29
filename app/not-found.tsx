import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-20">
      <div className="max-w-md w-full bg-white border border-[#1d1e1c14] p-10 text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#d44c0c] font-semibold">
          404
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#1f1e1d]">
          Page not found
        </h1>
        <p className="text-sm text-[#666662] leading-relaxed">
          The page you are looking for may have moved or does not exist.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/books"
            className="px-5 py-2.5 border border-[#1d1e1c14] text-sm text-[#1f1e1d] hover:bg-[#f9f9f9] transition-colors"
          >
            Browse Books
          </Link>
        </div>
      </div>
    </div>
  );
}
