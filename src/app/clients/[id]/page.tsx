import ClientDetailPage from '@/features/clients/components/ClientDetailPage'

interface PageProps {
  /** Next.js dynamic route params */
  params: Promise<{
    /** Client UUID from URL path */
    id: string
  }>
}

/**
 * Next.js page wrapper for client detail route
 * Extracts client ID from URL params and passes to ClientDetailPage
 */
export default async function Page({ params }: PageProps) {
  const { id } = await params
  return <ClientDetailPage clientId={id} />
}
