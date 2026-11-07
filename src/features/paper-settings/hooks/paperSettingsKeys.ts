export const paperSettingsKeys = {
  all: ['paper-settings'] as const,
  detail: (instituteId?: number) => ['paper-settings', instituteId ?? 'mine'] as const,
  options: ['paper-settings', 'options'] as const,
}
