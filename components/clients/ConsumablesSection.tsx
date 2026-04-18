'use client'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import type { ClientConsumable, ConsumableFormData } from '@/lib/types'

const CATEGORIES = ['インク', 'ブランケット', '刷版', '洗浄液', 'ローラー', 'その他']

const EMPTY: ConsumableFormData = {
  category: '',
  maker: '',
  model_number: '',
  machine_name: '',
  notes: '',
}

function ConsumableRow({
  item,
  onDelete,
  onUpdate,
}: {
  item: ClientConsumable
  onDelete: (id: number) => void
  onUpdate: (id: number, data: Partial<ConsumableFormData>) => void
}) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<ConsumableFormData>({
    category: item.category,
    maker: item.maker ?? '',
    model_number: item.model_number,
    machine_name: item.machine_name ?? '',
    notes: item.notes ?? '',
  })

  async function save() {
    await fetch(`/api/consumables/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    onUpdate(item.id, form)
    setEditing(false)
  }

  if (editing) {
    return (
      <tr className="bg-blue-50">
        <td className="p-2">
          <select
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </td>
        <td className="p-2">
          <input
            value={form.maker}
            onChange={(e) => setForm((f) => ({ ...f, maker: e.target.value }))}
            className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
            placeholder="メーカー"
          />
        </td>
        <td className="p-2">
          <input
            value={form.model_number}
            onChange={(e) => setForm((f) => ({ ...f, model_number: e.target.value }))}
            className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
            placeholder="型番"
          />
        </td>
        <td className="p-2">
          <input
            value={form.machine_name}
            onChange={(e) => setForm((f) => ({ ...f, machine_name: e.target.value }))}
            className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
            placeholder="対応機種"
          />
        </td>
        <td className="p-2">
          <div className="flex gap-1">
            <Button size="sm" onClick={save}>保存</Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>取消</Button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <tr className="border-t border-gray-100 hover:bg-gray-50">
      <td className="px-3 py-2 text-sm">
        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
          {item.category}
        </span>
      </td>
      <td className="px-3 py-2 text-sm text-gray-700">{item.maker ?? '—'}</td>
      <td className="px-3 py-2 font-mono text-sm font-medium text-gray-900">{item.model_number}</td>
      <td className="px-3 py-2 text-sm text-gray-500">{item.machine_name ?? '共通'}</td>
      <td className="px-3 py-2">
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>編集</Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              if (confirm('削除しますか？')) onDelete(item.id)
            }}
            className="text-red-500 hover:bg-red-50"
          >
            削除
          </Button>
        </div>
      </td>
    </tr>
  )
}

export default function ConsumablesSection({
  clientId,
  initialItems,
}: {
  clientId: number
  initialItems: ClientConsumable[]
}) {
  const [items, setItems] = useState(initialItems)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState<ConsumableFormData>(EMPTY)
  const [saving, setSaving] = useState(false)

  async function handleAdd() {
    if (!form.category || !form.model_number) return
    setSaving(true)
    const res = await fetch(`/api/clients/${clientId}/consumables`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      const created: ClientConsumable = await res.json()
      setItems((prev) => [...prev, created])
      setForm(EMPTY)
      setAdding(false)
    }
    setSaving(false)
  }

  function handleDelete(id: number) {
    fetch(`/api/consumables/${id}`, { method: 'DELETE' })
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function handleUpdate(id: number, data: Partial<ConsumableFormData>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)))
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">
          消耗品一覧 ({items.length}件)
        </h2>
        {!adding && (
          <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>
            + 追加
          </Button>
        )}
      </div>

      {items.length > 0 || adding ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left">
            <thead>
              <tr className="border-b border-gray-200">
                {['種類', 'メーカー', '型番', '対応機種', ''].map((h) => (
                  <th key={h} className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <ConsumableRow
                  key={item.id}
                  item={item}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}

              {adding && (
                <tr className="border-t border-gray-100 bg-green-50">
                  <td className="p-2">
                    <select
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                    >
                      <option value="">選択...</option>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      value={form.maker}
                      onChange={(e) => setForm((f) => ({ ...f, maker: e.target.value }))}
                      className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      placeholder="メーカー"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      value={form.model_number}
                      onChange={(e) => setForm((f) => ({ ...f, model_number: e.target.value }))}
                      className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      placeholder="型番 *"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      value={form.machine_name}
                      onChange={(e) => setForm((f) => ({ ...f, machine_name: e.target.value }))}
                      className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      placeholder="対応機種"
                    />
                  </td>
                  <td className="p-2">
                    <div className="flex gap-1">
                      <Button size="sm" onClick={handleAdd} disabled={saving || !form.model_number || !form.category}>
                        追加
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setAdding(false); setForm(EMPTY) }}>
                        取消
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-gray-400">消耗品が登録されていません</p>
      )}
    </div>
  )
}
