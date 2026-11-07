import { Outlet } from 'react-router'

export function AuthLayout() {
  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  )
}
