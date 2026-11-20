// The parts of Sentry the app uses, loaded on demand by error-reporting.ts. Importing them by name,
// rather than the whole package, keeps session replay, the feedback widget and the rest out of the bundle.
export { captureException, init, setTag, setUser } from '@sentry/react'
