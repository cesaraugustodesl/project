export function getListingsVisibilityThresholdIso(referenceDate = new Date()) {
  return new Date(
    Date.UTC(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate(),
      0,
      0,
      0,
      0
    )
  ).toISOString();
}

export function toEventDateTimeIso(dateInput: string) {
  return new Date(`${dateInput}T23:59:59-03:00`).toISOString();
}

export function toEventDateInputValue(dateTimeIso?: string | null) {
  if (!dateTimeIso) return '';

  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(dateTimeIso));
}

export function getTodayDateInputValue(referenceDate = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
  }).format(referenceDate);
}
