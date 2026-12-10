import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// One-off exporter: reads characters, questions and answers from Supabase PostgREST
// using the public read-only anon key and writes the offline fallback JSON.

const root = resolve(import.meta.dirname, '..')

function loadEnvLocal() {
  const envPath = resolve(root, '.env.local')
  if (!existsSync(envPath)) return {}
  const values = {}
  for (const rawLine of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    const value = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2')
    if (key) values[key] = value
  }
  return values
}

const fileEnv = loadEnvLocal()
const supabaseUrl = (process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || fileEnv.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY (set in environment or .env.local).')
  process.exit(1)
}

const headers = {
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
  Accept: 'application/json',
}

async function fetchTable(query) {
  const response = await fetch(`${supabaseUrl}/rest/v1/${query}`, { headers })
  if (!response.ok) {
    throw new Error(`Supabase request failed (${response.status} ${response.statusText}) for ${query}`)
  }
  return response.json()
}

const [characters, questions, answers] = await Promise.all([
  fetchTable('characters?select=id,sort_order&order=sort_order.asc,id.asc'),
  fetchTable('questions?select=id,kind,character_id,sort_order,bg,en&order=kind.asc,character_id.asc.nullslast,sort_order.asc,id.asc'),
  fetchTable('answers?select=id,question_id,character_id,bg,bg_tip,en,en_tip&order=question_id.asc,id.asc'),
])

const counts = {
  characters: characters.length,
  questions: questions.length,
  answers: answers.length,
}

if (counts.characters !== 20 || counts.questions !== 132 || counts.answers !== 156) {
  console.error(`Unexpected row counts from Supabase: expected 20/132/156, got ${counts.characters}/${counts.questions}/${counts.answers}`)
  process.exit(1)
}

const outPath = resolve(root, 'src/data/guessAnswers.json')
writeFileSync(outPath, `${JSON.stringify({ characters, questions, answers }, null, 2)}\n`, 'utf8')
console.log(`Wrote ${outPath} (${counts.characters} characters, ${counts.questions} questions, ${counts.answers} answers).`)
