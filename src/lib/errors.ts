const ERROR_MESSAGES: Record<string, string> = {
  network: 'Ошибка сети. Проверьте подключение и попробуйте ещё раз.',
  'Too many results.':
    'Слишком много результатов. Уточните название фильма или сериала.',
  'Movie not found!': 'Фильмы не найдены. Попробуйте изменить запрос.',
  'Invalid API key!': 'Неверный API-ключ. Проверьте VITE_OMDB_API_KEY в .env',
  'Request limit reached!':
    'Превышен лимит запросов к OMDb. Подождите и попробуйте позже.',
  'Error!': 'Что-то пошло не так. Попробуйте ещё раз.',
};

export function getErrorMessage(code: string | null | undefined): string {
  if (!code) return 'Что-то пошло не так. Попробуйте ещё раз.';
  return ERROR_MESSAGES[code] ?? 'Ошибка API: ' + code;
}
