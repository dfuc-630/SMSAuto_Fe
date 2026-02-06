import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex flex-col h-screen w-full items-center justify-center relative text-center bg-white">
      <h1 className="text-[9rem] font-extrabold tracking-widest text-gray-900 m-0">
        404
      </h1>

      <div className="absolute top-1/2 -translate-y-1/2 rotate-12 rounded bg-orange-500 px-2 py-1 text-sm text-white">
        Page Not Found
      </div>

      <Link
        to="/"
        className="mt-5 relative inline-block text-sm font-medium text-white group"
      >
        <span className="absolute inset-0 transform translate-x-0.5 translate-y-0.5 bg-orange-500 transition-transform group-hover:translate-x-0 group-hover:translate-y-0 z-0" />
        <span className="relative border border-current px-8 py-3 z-10">
          Go Home
        </span>
      </Link>
    </main>
  );
}
