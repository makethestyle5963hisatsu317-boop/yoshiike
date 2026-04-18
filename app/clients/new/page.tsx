'use client'
import { useRouter } from 'next/navigation'
import ClientForm from '@/components/clients/ClientForm'
import type { ClientFormData } from '@/lib/types'

export default function NewClientPage() {
  const router = useRouter()

  async function handleSubmit(data: ClientFormData) {
    const res = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed')
    const client = await res.json()
    router.push(`/clients/${client.id}`)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">新規得意先登録</h1>
      <ClientForm onSubmit={handleSubmit} onCancel={() => router.back()} />
    </div>
  )
}
