import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mt-6 space-y-3 text-center">
      <div className="text-5xl">🧐</div>
      <h1 className="text-xl font-extrabold">No encontramos esto</h1>
      <p className="text-muted">Puede que no exista o que no seas parte de ese grupo.</p>
      <Link href="/" className="btn-primary w-full">
        Ir a mis grupos
      </Link>
    </div>
  );
}
