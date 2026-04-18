'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ClientForm from '@/components/clients/ClientForm'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import type { Client, ClientFormData } from '@/lib/types'

export default function EditClientPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [client, setClient] = useState<Client | null>(null)

  useEffect(() => {
    fetch(`/api/clients/${params.id}`)
      .then((r) => r.json())
      .then(setClient)
  }, [params.id])

  async function handleSubmit(data: ClientFormData) {
    const res = await fetch(`/api/clients/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed')
    router.push(`/clients/${params.id}`)
  }

  if (!client) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">得意先を編集</h1>
      <ClientForm
        initialData={client}
        onSubmit={handleSubmit}
        submitLabel="更新する"
        onCancel={() => router.back()}
      />
    </div>
  )
}
