'use client'
import { useState, FormEvent } from 'react'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import type { ClientFormData } from '@/lib/types'

interface ClientFormProps {
  initialData?: Partial<ClientFormData>
  onSubmit: (data: ClientFormData) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}

const EMPTY: ClientFormData = {
  company_name: '',
  contact_name: '',
  title: '',
  phone: '',
  email: '',
  address: '',
  print_purpose: '',
  preferred_paper: '',
  common_specs: '',
  budget_range: '',
  printing_machines: '',
  notes: '',
  started_at: '',
}

export default function ClientForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = '保存する',
}: ClientFormProps) {
  const [data, setData] = useState<ClientFormData>({ ...EMPTY, ...initialData })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key: keyof ClientFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [key]: e.target.value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!data.company_name.trim()) {
      setError('会社名は必須です')
      return
    }
    setLoading(true)
    setError('')
    try {
      await onSubmit(data)
    } catch {
      setError('保存に失敗しました。もう一度お試しください。')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          基本情報
        </h2>
        <div className="space-y-3">
          <Input
            id="company_name"
            label="会社名 *"
            value={data.company_name}
            onChange={set('company_name')}
            placeholder="株式会社〇〇"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="contact_name"
              label="担当者名"
              value={data.contact_name ?? ''}
              onChange={set('contact_name')}
              placeholder="山田 太郎"
            />
            <Input
              id="title"
              label="役職"
              value={data.title ?? ''}
              onChange={set('title')}
              placeholder="部長"
            />
          </div>
          <Input
            id="phone"
            label="電話番号"
            type="tel"
            value={data.phone ?? ''}
            onChange={set('phone')}
            placeholder="03-1234-5678"
          />
          <Input
            id="email"
            label="メールアドレス"
            type="email"
            value={data.email ?? ''}
            onChange={set('email')}
            placeholder="yamada@example.co.jp"
          />
          <Textarea
            id="address"
            label="住所"
            value={data.address ?? ''}
            onChange={set('address')}
            placeholder="〒000-0000 東京都〇〇区..."
            rows={2}
          />
          <Input
            id="started_at"
            label="取引開始日"
            type="date"
            value={data.started_at ?? ''}
            onChange={set('started_at')}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          印刷情報
        </h2>
        <div className="space-y-3">
          <Input
            id="print_purpose"
            label="印刷の用途"
            value={data.print_purpose ?? ''}
            onChange={set('print_purpose')}
            placeholder="チラシ、カタログ、名刺など"
          />
          <Input
            id="preferred_paper"
            label="よく使う用紙"
            value={data.preferred_paper ?? ''}
            onChange={set('preferred_paper')}
            placeholder="コート紙135kg、マット紙など"
          />
          <Textarea
            id="common_specs"
            label="よく使う印刷仕様"
            value={data.common_specs ?? ''}
            onChange={set('common_specs')}
            placeholder="A4両面4色、1000部など"
            rows={2}
          />
          <Input
            id="budget_range"
            label="予算感"
            value={data.budget_range ?? ''}
            onChange={set('budget_range')}
            placeholder="月30万円程度"
          />
          <Textarea
            id="printing_machines"
            label="導入印刷機（メーカー・型番）"
            value={data.printing_machines ?? ''}
            onChange={set('printing_machines')}
            placeholder="リョービ MHI-272H&#10;ハイデルベルグ SM52-2"
            rows={3}
          />
        </div>
      </section>

      <section>
        <Textarea
          id="notes"
          label="備考"
          value={data.notes ?? ''}
          onChange={set('notes')}
          placeholder="特記事項など"
          rows={3}
        />
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} size="lg" className="flex-1">
          {loading ? '保存中...' : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
            キャンセル
          </Button>
        )}
      </div>
    </form>
  )
}
