'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Box, Container, Typography, Button, Alert } from '@mui/material'
import { GridColDef } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import ProtectedRoute from '@/shared/components/ProtectedRoute'
import { MainLayout } from '@/shared/components/layout'
import { SharedDataGrid } from '@/shared/components/DataGrid'
import { SearchBar } from '@/shared/components/SearchBar'
import { clientsApi, Client } from '@/features/clients'

export default function ClientsPage() {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  })
  const [rowCount, setRowCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

  const columns: GridColDef<Client>[] = useMemo(
    () => [
      {
        field: 'name',
        headerName: 'Name',
        flex: 1,
        minWidth: 100,
      },
      {
        field: 'email',
        headerName: 'Email',
        flex: 1,
        minWidth: 100,
        valueGetter: value => value || 'N/A',
      },
      {
        field: 'phone',
        headerName: 'Phone',
        flex: 1,
        minWidth: 100,
        valueGetter: value => value || 'N/A',
      },
    ],
    []
  )

  useEffect(() => {
    fetchClients()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paginationModel.page, paginationModel.pageSize, searchQuery])

  const fetchClients = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await clientsApi.getClients({
        page: paginationModel.page + 1, // API uses 1-based pagination
        limit: paginationModel.pageSize,
        search: searchQuery || undefined, // Only send if non-empty
      })
      setClients(response.data)
      setRowCount(response.total)
    } catch (err) {
      console.error('Error fetching clients:', err)
      setError('Failed to load clients. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    // Reset to first page when searching
    setPaginationModel(prev => ({ ...prev, page: 0 }))
  }, [])

  const handleCreateClient = () => {
    router.push('/clients/create')
  }

  const handleRowClick = (params: { id: string | number }) => {
    router.push(`/clients/${params.id}`)
  }

  return (
    <ProtectedRoute>
      <MainLayout>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ mb: 4 }}>
            <Box
              sx={{
                width: 'auto',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                mb: 3,
              }}
            >
              <Box>
                <Typography variant="h4" component="h1" fontWeight={600} gutterBottom>
                  Clients
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Manage your client relationships
                </Typography>
              </Box>

              <Box sx={{ fix: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                <SearchBar
                  onSearch={handleSearch}
                  placeholder="Search clients by name..."
                  debounceMs={400}
                  sx={{ minWidth: 300 }}
                />

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreateClient}
                  size="large"
                >
                  Create Client
                </Button>
              </Box>
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <SharedDataGrid
            rows={clients}
            columns={columns}
            rowCount={rowCount}
            loading={loading}
            pageSizeOptions={[5, 10, 25, 50]}
            paginationModel={paginationModel}
            paginationMode="server"
            onPaginationModelChange={setPaginationModel}
            onRowClick={handleRowClick}
            height={600}
            columnVisibilityModel={{
              id: false,
              notes: false,
              userId: false,
              createdAt: false,
              updatedAt: false,
            }}
            sx={{
              '& .MuiDataGrid-row': {
                cursor: 'pointer',
              },
            }}
          />
        </Container>
      </MainLayout>
    </ProtectedRoute>
  )
}
