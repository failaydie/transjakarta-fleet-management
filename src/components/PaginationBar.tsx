import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PaginationBarProps {
  page: number;
  size: number;
  total: number;
  totalPages: number;
  pageSizeOptions: readonly number[];
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  disabled?: boolean;
}

const getPageNumbers = (current: number, total: number): (number | "ellipsis")[] => {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];

  if (current > 3) pages.push("ellipsis");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);

  return pages;
};

export function PaginationBar({
  page,
  size,
  total,
  totalPages,
  pageSizeOptions,
  onPageChange,
  onSizeChange,
  disabled = false,
}: PaginationBarProps) {
  const startItem = total === 0 ? 0 : (page - 1) * size + 1;
  const endItem = Math.min(page * size, total);
  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Kiri: info rentang data + pilihan jumlah per halaman */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span>
          Menampilkan{" "}
          <strong className="font-medium text-foreground">
            {startItem}-{endItem}
          </strong>{" "}
          dari <strong className="font-medium text-foreground">{total}</strong> data
        </span>

        <div className="flex items-center gap-2">
          <span>Per halaman</span>
          <Select
            value={String(size)}
            onValueChange={(val) => onSizeChange(Number(val))}
            disabled={disabled}
          >
            <SelectTrigger size="sm" aria-label="Jumlah data per halaman">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {pageSizeOptions.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Kanan: info jumlah halaman + tombol navigasi */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs text-muted-foreground">
          Halaman <strong className="font-medium text-foreground">{page}</strong> dari{" "}
          <strong className="font-medium text-foreground">{totalPages}</strong>
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
        >
          Sebelumnya
        </Button>

        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers.map((item, idx) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-muted-foreground">
                ...
              </span>
            ) : (
              <Button
                key={item}
                variant={item === page ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(item)}
                disabled={disabled}
                aria-current={item === page ? "page" : undefined}
                className="min-w-8 px-2"
              >
                {item}
              </Button>
            ),
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
        >
          Berikutnya
        </Button>
      </div>
    </div>
  );
}
