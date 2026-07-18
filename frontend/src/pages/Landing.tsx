import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h1 className="max-w-2xl text-4xl font-bold text-slate-900 sm:text-5xl">
          Ask your PDFs anything.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">
          Upload a document and chat with it. DocMind AI reads your PDF and answers
          questions grounded in its actual content.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            to="/register"
            className="rounded-md bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="rounded-md border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
          >
            Log in
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Landing;
