import { isAxiosError } from "axios";

export class ApiError extends Error {
  status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "Permintaan melebihi batas waktu. Silakan coba lagi.";
    }

    if (!error.response) {
      return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
    }

    switch (error.response.status) {
      case 400:
        return "Permintaan tidak valid. Periksa kembali filter yang dipilih.";
      case 403:
        return "API key tidak valid atau tidak memiliki izin akses.";
      case 404:
        return "Data kendaraan tidak ditemukan atau sudah tidak aktif.";
      case 429:
        return "Terlalu banyak permintaan ke server. Tunggu beberapa saat lalu coba lagi.";
      default:
        if (error.response.status >= 500) {
          return "Server MBTA sedang mengalami gangguan. Silakan coba lagi nanti.";
        }
    }
  }

  return "Terjadi kesalahan yang tidak terduga. Silakan coba lagi.";
};

export const toApiError = (error: unknown): ApiError => {
  const status = isAxiosError(error) ? (error.response?.status ?? null) : null;
  return new ApiError(getErrorMessage(error), status);
};

// Retry hanya untuk gangguan sementara (jaringan/timeout/5xx), bukan 4xx yang pasti gagal lagi.
export const isRetryableError = (error: unknown): boolean => {
  if (!(error instanceof ApiError)) return true;
  return error.status === null || error.status >= 500;
};
