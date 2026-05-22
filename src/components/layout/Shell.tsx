import type { PropsWithChildren, ReactNode } from 'react'

export function Shell({
  children,
  insetTopClass = '',
}: PropsWithChildren<{ insetTopClass?: string }>) {
  return (
    <div className={`mx-auto min-h-dvh max-w-[390px] px-5 ${insetTopClass}`}>
      {children}
    </div>
  )
}

export function Screen({
  header,
  children,
}: {
  header?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="pb-28 pt-4">
      {header}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </div>
  )
}
