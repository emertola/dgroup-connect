"use client"

import dynamic from "next/dynamic"

const GroupMap = dynamic(() => import('@/components/map').then(mod => ({
  default: mod.GroupMap
})), { ssr: false, loading: () => (
  <div className="flex h-full items-center justify-center bg-muted">
    <p className="text-sm text-muted-foreground">Loading map...</p>
  </div>
)})


export default function Page() {
  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="border-b bg-background px-4 py-3 sm:px-6">
        <h1 className="text-lg font-semibold">Small Group Connect</h1>
        <p className="text-sm text-muted-foreground">
          Find a small group near you
        </p>
      </header>

      {/* Map */}
      <main className="flex-1">
        <GroupMap className="h-full w-full" />
      </main>
    </div>
  )
}
