/**
 * Строчная первая буква для названия внутри фразы («Теория: элементы и …»).
 * Аббревиатуры и формулы не трогаем: «ДНК», «АТФ», «C₄-растения» остаются как есть,
 * как и всё, что идёт после первой буквы (фамилии, сокращения).
 */
export function lowerFirst(text: string): string {
  const [first, second] = [...text];
  if (!first || !second) return text;
  const isUpper = first !== first.toLowerCase();
  const nextIsLower = second !== second.toUpperCase();
  return isUpper && nextIsLower ? first.toLowerCase() + text.slice(first.length) : text;
}
