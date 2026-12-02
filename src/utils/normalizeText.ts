// "Máy ảnh" -> "may anh": bỏ dấu tiếng Việt để tìm kiếm
export function normalizeText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}
