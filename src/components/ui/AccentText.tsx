type AccentTextProps = {
  value: string
  word: string
  tone?: 'light' | 'dark'
}

export function AccentText({ value, word, tone = 'light' }: AccentTextProps) {
  const start = value.lastIndexOf(word)
  if (start < 0) return <span data-no-translate>{value}</span>

  return <span data-no-translate>
    {value.slice(0, start)}<em className={tone === 'dark' ? 'accent-word accent-word--dark' : 'accent-word'}>{word}</em>{value.slice(start + word.length)}
  </span>
}
