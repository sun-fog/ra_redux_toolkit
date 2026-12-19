const CYRILLIC_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu',
  я: 'ya', і: 'i', ї: 'yi', є: 'ye', ґ: 'g',
};

export function hasCyrillic(text: string): boolean {
  return /[а-яёіїєґ]/i.test(text);
}

export function transliterate(text: string): string {
  return text.replace(/[А-Яа-яЁёІіЇїЄєҐґ]/g, (char) => {
    const lower = char.toLowerCase();
    const sub = CYRILLIC_MAP[lower] ?? '';
    if (char === lower) return sub;
    return sub.charAt(0).toUpperCase() + sub.slice(1);
  });
}
