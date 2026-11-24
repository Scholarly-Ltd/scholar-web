import { UserRound } from 'lucide-react'
import { formatDate } from '@/utils/format'
import type { IdCard } from '../services/idCards.service'

const orDash = (value: string | null | undefined) => value?.trim() || '—'

/**
 * A printable student ID card (the MVC app's design): institute header, photo, details and a
 * signature strip. A fixed width, so every card prints the same size.
 */
export function IdCardView({ card }: { card: IdCard }) {
  const instituteName = card.instituteName ?? ''
  const classLine = [card.className && `Class ${card.className}`, card.section && `Section ${card.section}`].filter(Boolean).join(' · ')

  const details: Array<[label: string, value: string]> = [
    ['Roll No', orDash(card.rollNumber)],
    ['Admission No', orDash(card.admissionNumber)],
    ['Father', orDash(card.fatherName)],
    ['Date of Birth', formatDate(card.dateOfBirth)],
    ['Blood Group', orDash(card.bloodGroup)],
    ['Contact', orDash(card.phoneNumber ?? card.guardianPhone)],
  ]

  return (
    <article
      aria-label={`ID card: ${card.studentName}`}
      className="surface-paper w-[340px] overflow-hidden rounded-xl border border-gray-300 bg-white text-gray-900 shadow-md break-inside-avoid print:shadow-none"
    >
      <header className="flex items-center gap-3 bg-brand-600 px-4 py-3 text-white print:[print-color-adjust:exact]">
        {card.instituteLogoUrl ? (
          <img src={card.instituteLogoUrl} alt="" className="size-10 shrink-0 rounded bg-white object-contain p-0.5" />
        ) : (
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded bg-white/20 text-sm font-bold">
            {instituteName.charAt(0) || 'S'}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm leading-tight font-semibold">{instituteName}</p>
          {card.instituteAddress && <p className="truncate text-[11px] leading-tight text-white/80">{card.instituteAddress}</p>}
        </div>
      </header>

      <div className="px-4 py-4">
        <div className="flex flex-col items-center">
          {card.photoUrl ? (
            <img src={card.photoUrl} alt="" className="size-24 rounded-lg border border-gray-200 object-cover" />
          ) : (
            <span
              aria-hidden
              className="flex size-24 items-center justify-center rounded-lg border border-gray-200 bg-gray-100 text-gray-400"
            >
              <UserRound className="size-12" strokeWidth={1.5} />
            </span>
          )}
          <p className="mt-2 text-center text-base font-semibold text-gray-900">{card.studentName}</p>
          {classLine && <p className="text-center text-xs text-gray-500">{classLine}</p>}
        </div>

        <dl className="mt-4 space-y-1.5 text-[13px]">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-2">
              <dt className="shrink-0 text-gray-500">{label}</dt>
              <dd className="truncate font-medium text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>

        {card.address && (
          <p className="mt-3 border-t border-gray-100 pt-2 text-[11px] leading-snug text-gray-500">
            <span className="font-medium text-gray-600">Address:</span> {card.address}
          </p>
        )}
      </div>

      <footer className="flex items-center justify-between bg-gray-50 px-4 py-2 text-[10px] text-gray-500 print:[print-color-adjust:exact]">
        <span>{card.cardId ? `Card ID: ${card.cardId}` : 'Student ID Card'}</span>
        <span>Authorised Signature</span>
      </footer>
    </article>
  )
}
