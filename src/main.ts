import { ExercisePlayer, type Sex } from './player'

interface Muscle { name: string; share: number }
interface Mistake { id: string; region: string; label: string }
interface Exercise { id: string; name: string; muscles: Muscle[]; mistakes: Mistake[] }

/** The lifts in Compound, by their names there. One body per lift, alternating. */
const LIFTS: [name: string, id: string, sex: Sex][] = [
  ['Squat', 'barbell-squat', 'female'],
  ['Bench press', 'barbell-bench-press', 'male'],
  ['Deadlift', 'barbell-deadlift', 'female'],
  ['Barbell row', 'barbell-bent-over-row', 'male'],
  ['Overhead press', 'barbell-overhead-press', 'female'],
  ['Dumbbell reverse lunge', 'dumbbell-reverse-lunge', 'male'],
  ['One-arm dumbbell row', 'dumbbell-single-arm-row', 'female'],
  ['Dumbbell bench press', 'dumbbell-bench-press', 'male'],
  ['Dumbbell Romanian deadlift', 'dumbbell-stiff-leg-deadlift', 'female'],
  ['Dumbbell curl', 'dumbbell-curl', 'male'],
  ['Overhead triceps extension', 'dumbbell-seated-overhead-tricep-extension', 'female'],
]

const $ = (id: string) => document.getElementById(id)!
const data = `${import.meta.env.BASE_URL}data`
let exercises: Exercise[] = []
let current = 0
let muscle = 0
let mistake: Mistake | null = null
let wrong = true

const player = new ExercisePlayer($('stage') as HTMLCanvasElement, {
  data,
  accent: 0xf2682a,
  background: null,
  onMuscle: (picked) => {
    muscle = picked
    press()
  },
})

function chip(text: string, onClick: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = text
  button.onclick = onClick
  return button
}

function press() {
  ;[...$('lifts').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)))
  ;[...$('muscles').children].forEach((b, i) => b.setAttribute('aria-pressed', String(muscle === i)))
  ;[...$('mistakes').children].forEach((b, i) => {
    const item = exercise()?.mistakes[i - 1]
    b.setAttribute('aria-pressed', String(i === 0 ? mistake === null : mistake?.id === item?.id))
  })
  $('forms').hidden = mistake === null
  for (const b of document.querySelectorAll<HTMLElement>('[data-form]')) {
    b.setAttribute('aria-pressed', String((b.dataset.form === 'wrong') === wrong))
  }
}

const exercise = () => exercises.find((e) => e.id === LIFTS[current][1])

function show(next: Mistake | null, asWrong: boolean) {
  mistake = next
  wrong = asWrong
  player.compare(next, asWrong)
  press()
}

async function open(index: number) {
  current = index
  const [name, id, sex] = LIFTS[index]
  const item = exercise()
  muscle = 0
  mistake = null
  wrong = true
  $('name').textContent = name
  document.title = `${name} · Compound lift guides`
  $('status').textContent = 'Loading…'
  if (!item) {
    $('status').textContent = 'This lift is missing. Try reloading the page.'
    return
  }
  $('muscles').replaceChildren(
    chip('All muscles', () => pick(0)),
    ...item.muscles.map((m, i) => chip(m.name, () => pick(muscle === i + 1 ? 0 : i + 1))),
  )
  $('mistakes').replaceChildren(
    chip('Good form', () => show(null, true)),
    ...item.mistakes.map((m) => chip(m.label, () => (mistake?.id === m.id ? show(null, true) : show(m, true)))),
  )
  press()
  history.replaceState(null, '', `#${id}`)
  try {
    await player.load(id, sex, item.muscles.map((m) => m.share))
    if (current === index) $('status').textContent = ''
  } catch (error) {
    if (current !== index || (error instanceof DOMException && error.name === 'AbortError')) return
    console.error(error)
    $('status').textContent = 'This lift could not be loaded. Check your connection and try again.'
  }
}

function pick(next: number) {
  muscle = next
  player.select(next)
  press()
}

for (const b of document.querySelectorAll<HTMLElement>('[data-form]')) {
  b.onclick = () => mistake && show(mistake, b.dataset.form === 'wrong')
}
$('lifts').replaceChildren(...LIFTS.map(([name], i) => chip(name, () => open(i))))

fetch(`${data}/catalog.json`)
  .then((response) => {
    if (!response.ok) throw new Error(String(response.status))
    return response.json() as Promise<Exercise[]>
  })
  .then((list) => {
    exercises = list
    const start = LIFTS.findIndex(([, id]) => id === location.hash.slice(1))
    return open(start < 0 ? 0 : start)
  })
  .catch((error) => {
    console.error(error)
    $('status').textContent = 'The guides could not be loaded. Check your connection and try again.'
  })
