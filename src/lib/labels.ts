const TYPE_LABELS: Record<string, string> = {
  movie: 'Фильм',
  series: 'Сериал',
  episode: 'Эпизод',
  game: 'Игра',
};

export function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? type;
}
