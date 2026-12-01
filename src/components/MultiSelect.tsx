import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface MultiSelectProps {
  placeholder: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
}

export function MultiSelect({
  placeholder,
  searchPlaceholder = "Cari...",
  emptyMessage = "Tidak ada data ditemukan.",
  options,
  selected,
  onChange,
  disabled = false,
  isLoading = false,
  isError = false,
  errorMessage = "Gagal memuat opsi.",
  onRetry,
  hasNextPage = false,
  isFetchingNextPage = false,
  onLoadMore,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  // Simpan callback terbaru di ref agar observer tidak perlu dibuat ulang saat parent re-render
  const onLoadMoreRef = useRef(onLoadMore);
  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  // Ref callback (React 19) dengan cleanup. Identitasnya hanya berubah saat status fetching berubah,
  // sehingga observer dipasang ulang tepat saat batch selesai dimuat. Jika sentinel masih terlihat
  // (daftar pendek), batch berikutnya otomatis dimuat.
  const sentinelRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el || isFetchingNextPage) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) onLoadMoreRef.current?.();
        },
        { threshold: 0.1 },
      );
      observer.observe(el);
      return () => observer.disconnect();
    },
    [isFetchingNextPage],
  );

  const toggleValue = (value: string) => {
    if (selectedSet.has(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="h-9 min-w-52 justify-between gap-2 font-normal"
        >
          <span className="truncate">
            {selected.length > 0 ? (
              <span className="flex items-center gap-1.5">
                <span>{placeholder}</span>
                <Badge variant="secondary" className="px-1.5">
                  {selected.length} dipilih
                </Badge>
              </span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </span>
          <HugeiconsIcon
            icon={UnfoldMoreIcon}
            strokeWidth={2}
            className="size-3.5 shrink-0 opacity-60"
          />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-72 p-0 sm:w-80">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />

          <CommandList className="max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-1 py-1">
                    <Skeleton className="size-4 rounded-sm" />
                    <Skeleton className="h-4 flex-1" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center gap-2 p-4 text-center">
                <p className="text-xs text-destructive">{errorMessage}</p>
                {onRetry && (
                  <Button variant="outline" size="sm" onClick={onRetry}>
                    Coba Lagi
                  </Button>
                )}
              </div>
            ) : (
              <>
                <CommandEmpty className="px-3 py-4 text-center">
                  <p className="text-xs text-muted-foreground">{emptyMessage}</p>
                  {hasNextPage && (
                    <div className="mt-2 space-y-1.5">
                      <p className="text-[0.6875rem] text-muted-foreground">
                        Baru {options.length} opsi dimuat. Data mungkin ada di halaman berikutnya.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => onLoadMore?.()}
                        disabled={isFetchingNextPage}
                      >
                        {isFetchingNextPage ? "Memuat..." : "Muat lebih banyak"}
                      </Button>
                    </div>
                  )}
                </CommandEmpty>
                <CommandGroup>
                  {options.map((option) => {
                    const isSelected = selectedSet.has(option.value);
                    return (
                      <CommandItem
                        key={option.value}
                        value={`${option.label} ${option.description ?? ""} ${option.value}`}
                        onSelect={() => toggleValue(option.value)}
                        className="flex items-start gap-2 py-2"
                      >
                        <Checkbox
                          checked={isSelected}
                          tabIndex={-1}
                          className="pointer-events-none mt-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">{option.label}</p>
                          {option.description && (
                            <p className="truncate text-[0.6875rem] text-muted-foreground">
                              {option.description}
                            </p>
                          )}
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>

                {hasNextPage && (
                  <div ref={sentinelRef} className="p-2">
                    {isFetchingNextPage ? (
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    ) : (
                      <p className="text-center text-[0.6875rem] text-muted-foreground">
                        Scroll untuk memuat lagi...
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </CommandList>
        </Command>

        {selected.length > 0 && (
          <>
            <Separator />
            <div className="p-1.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange([])}
                className="h-7 w-full text-xs text-muted-foreground"
              >
                Hapus pilihan ({selected.length})
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
