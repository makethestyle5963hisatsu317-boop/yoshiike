'use client'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'

export default function DeleteClientButton({ clientId }: { clientId: number }) {
  const router = useRouter()

  async function handleDelete() {
    if (!confirm('この得意先を削除しますか？')) return
    await fetch(`/api/clients/${clientId}`, { method: 'DELETE' })
    router.push('/clients')
  }

  return (
    <Button variant="danger" size="sm" onClick={handleDelete}>
      削除
    </Button>
  )
}
