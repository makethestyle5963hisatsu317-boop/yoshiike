import Link from 'next/link'
import type { Client } from '@/lib/types'

export default function ClientCard({ client }: { client: Client }) {
  const updated = new Date(client.updated_at).toLocaleDateString('ja-JP')

  return (
    <Link
      href={`/clients/${client.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md active:bg-gray-50"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-bold text-gray-900">{client.company_name}</h3>
          {client.contact_name && (
            <p className="mt-0.5 text-sm text-gray-600">
              {client.contact_name}
              {client.title ? ` (${client.title})` : ''}
            </p>
          )}
          {client.phone && (
            <p className="mt-1 text-sm text-gray-500">{client.phone}</p>
          )}
        </div>
        <span className="shrink-0 text-xs text-gray-400">{updated}</span>
      </div>
      {client.print_purpose && (
        <p className="mt-2 truncate text-xs text-blue-600">{client.print_purpose}</p>
      )}
    </Link>
  )
}
