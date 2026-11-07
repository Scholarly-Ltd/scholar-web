export const paperKeys = {
  all: ['papers'] as const,
  list: (search: string) => [...paperKeys.all, 'list', search] as const,
}
