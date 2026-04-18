import Link from 'next/link'
import { listClients } from '@/lib/db/clients'
import ClientCard from '@/components/clients/ClientCard'
import Button from '@/components/ui/Button'

export const dynamic = 'force-dynamic'

export default function ClientsPage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const q = searchParams.q?.trim()
  const clients = listClients(q)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">得意先一覧</h1>
        <Link href="/clients/new">
          <Button size="sm">+ 新規登録</Button>
        </Link>
      </div>

      <form method="get" className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="会社名・担当者名で検索"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          検索
        </button>
      </form>

      {clients.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <span className="text-5xl">📋</span>
          <p className="text-gray-500">
            {q ? `「${q}」に一致する得意先が見つかりません` : 'まだ得意先が登録されていません'}
          </p>
          <Link href="/scan">
            <Button>写真からスキャン登録</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {clients.map((c) => (
            <ClientCard key={c.id} client={c} />
          ))}
          <p className="text-center text-xs text-gray-400">{clients.length}件</p>
        </div>
      )}
    </div>
  )
}
