import { Component, type ErrorInfo, type ReactNode } from 'react'
import { logError } from '@/services/error-reporting'
import { ErrorFallback } from './ErrorFallback'

interface AppErrorBoundaryState {
  failed: boolean
  error: unknown
}

/**
 * The last resort, for errors the router's boundaries can't catch: those in the providers above it
 * (auth, queries). Without it React unmounts the whole app and leaves a blank page.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { failed: false, error: null }

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return { failed: true, error }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    logError(error, { componentStack: info.componentStack })
  }

  render() {
    return this.state.failed ? <ErrorFallback error={this.state.error} fullScreen /> : this.props.children
  }
}
