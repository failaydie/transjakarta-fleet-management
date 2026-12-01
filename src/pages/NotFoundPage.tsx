import { Link, useLocation, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <title>404 - Halaman Tidak Ditemukan</title>

      <div className="flex max-w-md flex-col items-center rounded-xl border bg-card px-8 py-10 shadow-xs">
        <Badge variant="secondary" className="mb-3 font-mono text-xs">
          Error 404
        </Badge>

        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Halaman Tidak Ditemukan
        </h1>

        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Halaman dengan alamat{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            {location.pathname}
          </code>{" "}
          tidak tersedia atau sudah dipindahkan.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            ← Halaman Sebelumnya
          </Button>
          <Button asChild size="sm">
            <Link to="/">Kembali ke Daftar Armada</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
