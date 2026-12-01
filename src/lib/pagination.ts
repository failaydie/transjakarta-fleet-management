export const getOffsetFromLink = (link?: string): number | null => {
  if (!link) return null;
  const match = decodeURIComponent(link).match(/page\[offset\]=(\d+)/);
  return match ? Number(match[1]) : null;
};
