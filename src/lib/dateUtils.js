const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const BR_DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/
const ISO_SLASH_DATE_REGEX = /^\d{4}\/\d{2}\/\d{2}$/

const WEEKDAYS_PT_BR = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

const pad2 = (value) => String(value).padStart(2, '0')

const normalizeWeekdayLabel = (value) =>
  value
    ? value
        .toString()
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    : ''

const createLocalDate = (year, month, day) => new Date(Number(year), Number(month) - 1, Number(day))

export function parseDateLocal(value) {
  if (!value) {
    return null
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime())
  }

  if (typeof value !== 'string') {
    return null
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }

  const datePart = trimmed.split('T')[0].split(' ')[0]

  if (ISO_DATE_REGEX.test(datePart)) {
    const [year, month, day] = datePart.split('-')
    return createLocalDate(year, month, day)
  }

  if (BR_DATE_REGEX.test(datePart)) {
    const [day, month, year] = datePart.split('/')
    return createLocalDate(year, month, day)
  }

  if (ISO_SLASH_DATE_REGEX.test(datePart)) {
    const [year, month, day] = datePart.split('/')
    return createLocalDate(year, month, day)
  }

  const parsed = new Date(trimmed)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function parseEventDate(value) {
  return parseDateLocal(value) ?? new Date(0)
}

export function formatDatePtBr(value) {
  const date = parseDateLocal(value)
  if (!date) {
    return ''
  }

  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`
}

export function formatDateToIso(value) {
  const date = parseDateLocal(value)
  if (!date) {
    return ''
  }

  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function getWeekdayPtBr(value) {
  const date = parseDateLocal(value)
  if (!date) {
    return ''
  }

  return WEEKDAYS_PT_BR[date.getDay()]
}

export function getDisplayWeekday(dateValue, providedWeekday) {
  const computedWeekday = getWeekdayPtBr(dateValue)

  if (!computedWeekday) {
    return providedWeekday || ''
  }

  if (!providedWeekday) {
    return computedWeekday
  }

  const normalizedProvided = normalizeWeekdayLabel(providedWeekday)
  const normalizedComputed = normalizeWeekdayLabel(computedWeekday)

  return normalizedProvided === normalizedComputed ? providedWeekday : computedWeekday
}
