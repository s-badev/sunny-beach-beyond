import { useEffect, useSyncExternalStore } from 'react'
import type { Language } from '../i18n/translations'
import fallbackJson from './guessAnswers.json'

export type GuessCharacterRow = {
  id: string
  sort_order: number
}

export type GuessQuestionRow = {
  id: string
  kind: 'character' | 'general'
  character_id: string | null
  sort_order: number
  bg: string
  en: string
}

export type GuessAnswerRow = {
  id: number
  question_id: string
  character_id: string
  bg: string
  bg_tip: string | null
  en: string
  en_tip: string | null
}

export type GuessDataset = {
  characters: readonly GuessCharacterRow[]
  questions: readonly GuessQuestionRow[]
  answers: readonly GuessAnswerRow[]
}

export type GuessAnswer = {
  text: string
  tip: string
}

export type GuessDataSource = 'fallback' | 'supabase'

export type GuessDataSnapshot = {
  data: GuessDataset
  source: GuessDataSource
  isSlowLoading: boolean
}

export type FetchGuessDataOptions = {
  url?: string
  anonKey?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
  fallback?: GuessDataset
  warn?: (message: string) => void
}

const DEFAULT_TIMEOUT_MS = 4000
const SLOW_LOADING_DELAY_MS = 300

export const fallbackGuessData: GuessDataset = fallbackJson as GuessDataset

function isValidDataset(value: unknown): value is GuessDataset {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  if (!Array.isArray(candidate.characters) || candidate.characters.length === 0) return false
  if (!Array.isArray(candidate.questions) || candidate.questions.length === 0) return false
  if (!Array.isArray(candidate.answers) || candidate.answers.length === 0) return false

  const validCharacters = candidate.characters.every(
    item => item && typeof item === 'object' && typeof (item as GuessCharacterRow).id === 'string',
  )
  const validQuestions = candidate.questions.every(
    item =>
      item &&
      typeof item === 'object' &&
      typeof (item as GuessQuestionRow).id === 'string' &&
      ((item as GuessQuestionRow).kind === 'character' || (item as GuessQuestionRow).kind === 'general') &&
      typeof (item as GuessQuestionRow).bg === 'string' &&
      typeof (item as GuessQuestionRow).en === 'string',
  )
  const validAnswers = candidate.answers.every(
    item =>
      item &&
      typeof item === 'object' &&
      typeof (item as GuessAnswerRow).question_id === 'string' &&
      typeof (item as GuessAnswerRow).character_id === 'string' &&
      typeof (item as GuessAnswerRow).bg === 'string' &&
      typeof (item as GuessAnswerRow).en === 'string',
  )
  return validCharacters && validQuestions && validAnswers
}

function readEnv(key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'): string {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
  return env?.[key]?.trim() ?? ''
}

export async function fetchGuessData(
  options: FetchGuessDataOptions = {},
): Promise<{ data: GuessDataset; source: GuessDataSource }> {
  const fallback = options.fallback ?? fallbackGuessData
  const warn = options.warn ?? ((message: string) => console.warn(message))
  const baseUrl = (options.url ?? readEnv('VITE_SUPABASE_URL')).replace(/\/+$/, '')
  const anonKey = options.anonKey ?? readEnv('VITE_SUPABASE_ANON_KEY')
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS

  if (!baseUrl || !anonKey) {
    warn('[guessData] Supabase env vars are missing; using bundled JSON fallback.')
    return { data: fallback, source: 'fallback' }
  }

  if (typeof fetchImpl !== 'function') {
    warn('[guessData] fetch is unavailable; using bundled JSON fallback.')
    return { data: fallback, source: 'fallback' }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const headers: HeadersInit = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    Accept: 'application/json',
  }

  const fetchTable = async (query: string) => {
    const response = await fetchImpl(`${baseUrl}/rest/v1/${query}`, {
      headers,
      signal: controller.signal,
    })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${query}`)
    }
    return response.json() as Promise<unknown>
  }

  try {
    const [characters, questions, answers] = await Promise.all([
      fetchTable('characters?select=id,sort_order&order=sort_order.asc,id.asc'),
      fetchTable('questions?select=id,kind,character_id,sort_order,bg,en&order=kind.asc,character_id.asc.nullslast,sort_order.asc,id.asc'),
      fetchTable('answers?select=id,question_id,character_id,bg,bg_tip,en,en_tip&order=question_id.asc,id.asc'),
    ])
    const dataset = { characters, questions, answers }
    if (!isValidDataset(dataset)) {
      warn('[guessData] Supabase returned an empty or invalid dataset; using bundled JSON fallback.')
      return { data: fallback, source: 'fallback' }
    }
    return { data: dataset, source: 'supabase' }
  } catch (error) {
    const reason =
      error instanceof DOMException && error.name === 'AbortError'
        ? `timed out after ${timeoutMs}ms`
        : error instanceof Error
          ? error.message
          : 'request failed'
    warn(`[guessData] Supabase fetch ${reason}; using bundled JSON fallback.`)
    return { data: fallback, source: 'fallback' }
  } finally {
    clearTimeout(timer)
  }
}

let snapshot: GuessDataSnapshot = {
  data: fallbackGuessData,
  source: 'fallback',
  isSlowLoading: false,
}
let loadPromise: Promise<GuessDataSnapshot> | null = null
const listeners = new Set<() => void>()

function emit(next: GuessDataSnapshot) {
  snapshot = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getGuessDataSnapshot(): GuessDataSnapshot {
  return snapshot
}

export function currentGuessData(): GuessDataset {
  return snapshot.data
}

export function ensureGuessDataLoaded(): Promise<GuessDataSnapshot> {
  if (loadPromise) return loadPromise

  const hasConfig = Boolean(readEnv('VITE_SUPABASE_URL') && readEnv('VITE_SUPABASE_ANON_KEY'))
  let slowTimer: ReturnType<typeof setTimeout> | null = null
  if (hasConfig) {
    slowTimer = setTimeout(() => {
      if (!snapshot.isSlowLoading) {
        emit({ ...snapshot, isSlowLoading: true })
      }
    }, SLOW_LOADING_DELAY_MS)
  }

  loadPromise = fetchGuessData().then(result => {
    if (slowTimer !== null) clearTimeout(slowTimer)
    emit({
      data: result.data,
      source: result.source,
      isSlowLoading: false,
    })
    return snapshot
  })

  return loadPromise
}

export function useGuessData(): GuessDataSnapshot {
  const current = useSyncExternalStore(subscribe, getGuessDataSnapshot, getGuessDataSnapshot)
  useEffect(() => {
    void ensureGuessDataLoaded()
  }, [])
  return current
}

export function getCharacterQuestions(
  characterId: string,
  data: GuessDataset = currentGuessData(),
): GuessQuestionRow[] {
  return data.questions
    .filter(question => question.kind === 'character' && question.character_id === characterId)
    .sort((a, b) => a.sort_order - b.sort_order)
}

export function getGeneralQuestions(
  data: GuessDataset = currentGuessData(),
): GuessQuestionRow[] {
  return data.questions
    .filter(question => question.kind === 'general')
    .sort((a, b) => a.sort_order - b.sort_order)
}

export function findGeneralQuestionRow(
  questionId: string | null,
  data: GuessDataset = currentGuessData(),
): GuessQuestionRow | null {
  if (!questionId) return null
  return data.questions.find(question => question.kind === 'general' && question.id === questionId) ?? null
}

export function getGeneralQuestionAnswers(
  questionId: string,
  data: GuessDataset = currentGuessData(),
): GuessAnswerRow[] {
  return data.answers
    .filter(answer => answer.question_id === questionId)
    .sort((a, b) => a.id - b.id)
}

export function getAnswer(
  questionId: string,
  characterId: string,
  language: Language,
  data: GuessDataset = currentGuessData(),
): GuessAnswer | null {
  const row = data.answers.find(
    answer => answer.question_id === questionId && answer.character_id === characterId,
  )
  if (!row) return null
  const text = (language === 'bg' ? row.bg : row.en).trim()
  if (!text) return null
  const tip = ((language === 'bg' ? row.bg_tip : row.en_tip) ?? '').trim()
  return { text, tip }
}
