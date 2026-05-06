import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getClient } from '@/lib/db/clients'
import { getPhotosByClient } from '@/lib/db/photos'
import { getConsumablesByClient } from '@/lib/db/consumables'
import { getTonerLevelsByClient } from '@/lib/db/toner'
import DeleteClientButton from './DeleteClientButton'
import ConsumablesSection from '@/components/clients/ConsumablesSection'
import TonerSection from '@/components/clients/TonerSection'

export const dynamic = 'force-dynamic'

function Field({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div className="py-2">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-sm text-gray-900">{value}</dd>
    </div>
  )
}

export default function ClientDetailPage({ params }: { params: { id: string } }) {
  const client = getClient(Number(params.id))
  if (!client) notFound()

  const photos = getPhotosByClient(client.id)
  const consumables = getConsumablesByClient(client.id)
  const tonerLevels = getTonerLevelsByClient(client.id)

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">{client.company_name}</h1>
          {client.contact_name && (
            <p className="text-sm text-gray-600">
              {client.contact_name}
              {client.title ? ` (${client.title})` : ''}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/clients/${client.id}/edit`}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            編集
          </Link>
          <DeleteClientButton clientId={client.id} />
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <dl className="divide-y divide-gray-100">
          <Field label="電話番号" value={client.phone} />
          <Field label="メールアドレス" value={client.email} />
          <Field label="住所" value={client.address} />
          <Field label="取引開始日" value={client.started_at} />
        </dl>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-semibold text-gray-700">印刷情報</h2>
        <dl className="divide-y divide-gray-100">
          <Field label="印刷の用途" value={client.print_purpose} />
          <Field label="よく使う用紙" value={client.preferred_paper} />
          <Field label="よく使う印刷仕様" value={client.common_specs} />
          <Field label="予算感" value={client.budget_range} />
          <Field label="導入印刷機（メーカー・型番）" value={client.printing_machines} />
        </dl>
      </div>

      {client.notes && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">備考</h2>
          <p className="whitespace-pre-wrap text-sm text-gray-700">{client.notes}</p>
        </div>
      )}

      <ConsumablesSection clientId={client.id} initialItems={consumables} />

      <TonerSection clientId={client.id} initialItems={tonerLevels} />

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">写真 ({photos.length}枚)</h2>
          <Link
            href={`/scan?clientId=${client.id}`}
            className="text-xs text-blue-600 hover:underline"
          >
            + 追加
          </Link>
        </div>
        {photos.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <div key={p.id} className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/uploads/${p.filename}`}
                  alt="得意先写真"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">写真がありません</p>
        )}
      </div>

      <p className="text-center text-xs text-gray-400">
        登録: {new Date(client.created_at).toLocaleDateString('ja-JP')} /
        更新: {new Date(client.updated_at).toLocaleDateString('ja-JP')}
      </p>
    </div>
  )
}
