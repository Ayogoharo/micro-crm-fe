'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Alert,
  IconButton,
  TextField,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Stack,
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import SaveIcon from '@mui/icons-material/Save'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ProtectedRoute from '@/shared/components/ProtectedRoute'
import { MainLayout } from '@/shared/components/layout'
import { clientsApi, Client, UpdateClientRequest } from '@/features/clients'

interface ClientDetailPageProps {
  /** UUID of the client to display/edit */
  clientId: string
}

/**
 * Client detail page with view and edit modes
 * Allows viewing client info, editing fields, and deleting the client
 */
export default function ClientDetailPage({ clientId }: ClientDetailPageProps) {
  const router = useRouter()
  const [client, setClient] = useState<Client | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [formData, setFormData] = useState<UpdateClientRequest>({})

  useEffect(() => {
    fetchClient()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId])

  /** Fetch client data from API and populate form */
  const fetchClient = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await clientsApi.getClientById(clientId)
      setClient(data)
      setFormData({
        name: data.name,
        email: data.email || '',
        phone: data.phone || '',
        notes: data.notes || '',
      })
    } catch (err) {
      console.error('Error fetching client:', err)
      setError('Failed to load client details. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /** Switch to edit mode */
  const handleEditClick = () => {
    setIsEditMode(true)
  }

  /** Cancel edit mode and reset form to original values */
  const handleCancelEdit = () => {
    setIsEditMode(false)
    // Reset form data to original client data
    if (client) {
      setFormData({
        name: client.name,
        email: client.email || '',
        phone: client.phone || '',
        notes: client.notes || '',
      })
    }
    // Navigate to view mode (same page)
    router.push(`/clients/${clientId}`)
  }

  /** Save changes to the client via API */
  const handleSave = async () => {
    if (!client) return

    try {
      setSaving(true)
      setError(null)
      const updatedClient = await clientsApi.updateClient(clientId, formData)
      setClient(updatedClient)
      setIsEditMode(false)
      // Navigate to view mode (same page)
      router.push(`/clients/${clientId}`)
    } catch (err) {
      console.error('Error updating client:', err)
      setError('Failed to update client. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  /** Open delete confirmation dialog */
  const handleDeleteClick = () => {
    setDeleteDialogOpen(true)
  }

  /** Close delete confirmation dialog */
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
  }

  /** Delete client and navigate back to list */
  const handleDeleteConfirm = async () => {
    try {
      setDeleting(true)
      setError(null)
      await clientsApi.deleteClient(clientId)
      // Navigate to clients list after successful deletion
      router.push('/clients')
    } catch (err) {
      console.error('Error deleting client:', err)
      setError('Failed to delete client. Please try again.')
      setDeleteDialogOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  /** Create change handler for form field updates */
  const handleInputChange =
    (field: keyof UpdateClientRequest) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setFormData(prev => ({
        ...prev,
        [field]: event.target.value,
      }))
    }

  /** Navigate back to clients list */
  const handleBack = () => {
    router.push('/clients')
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <MainLayout>
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          </Container>
        </MainLayout>
      </ProtectedRoute>
    )
  }

  if (error && !client) {
    return (
      <ProtectedRoute>
        <MainLayout>
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Alert severity="error">{error}</Alert>
            <Button onClick={handleBack} sx={{ mt: 2 }}>
              Back to Clients
            </Button>
          </Container>
        </MainLayout>
      </ProtectedRoute>
    )
  }

  if (!client) {
    return null
  }

  return (
    <ProtectedRoute>
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <IconButton onClick={handleBack} sx={{ mr: 1 }}>
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="h4" component="h1" fontWeight={600} sx={{ flexGrow: 1 }}>
                {isEditMode ? 'Edit Client' : 'Client Details'}
              </Typography>
              {!isEditMode ? (
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={handleDeleteClick}
                    size="large"
                  >
                    Delete
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    onClick={handleEditClick}
                    size="large"
                  >
                    Edit
                  </Button>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={handleDeleteClick}
                    disabled={saving}
                    size="large"
                  >
                    Delete
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CloseIcon />}
                    onClick={handleCancelEdit}
                    disabled={saving}
                    size="large"
                  >
                    Discard
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={saving}
                    size="large"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Box>
              )}
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Paper sx={{ p: 4 }}>
            <Stack spacing={3}>
              <TextField
                label="Name"
                fullWidth
                value={formData.name || ''}
                onChange={handleInputChange('name')}
                required
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                  },
                }}
                sx={{
                  '& .MuiInputBase-input': {
                    color: 'text.primary',
                  },
                  '& .MuiInputLabel-root': {
                    color: 'text.secondary',
                  },
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: 'border.main',
                    },
                    '&:hover fieldset': {
                      borderColor: 'border.dark',
                    },
                  },
                }}
              />

              <Box sx={{ display: 'flex', gap: 3 }}>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={formData.email || ''}
                  onChange={handleInputChange('email')}
                  slotProps={{
                    input: {
                      readOnly: !isEditMode,
                    },
                  }}
                  sx={{
                    '& .MuiInputBase-input': {
                      color: 'text.primary',
                    },
                    '& .MuiInputLabel-root': {
                      color: 'text.secondary',
                    },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'border.main',
                      },
                      '&:hover fieldset': {
                        borderColor: 'border.dark',
                      },
                    },
                  }}
                />

                <TextField
                  label="Phone"
                  fullWidth
                  value={formData.phone || ''}
                  onChange={handleInputChange('phone')}
                  slotProps={{
                    input: {
                      readOnly: !isEditMode,
                    },
                  }}
                  sx={{
                    '& .MuiInputBase-input': {
                      color: 'text.primary',
                    },
                    '& .MuiInputLabel-root': {
                      color: 'text.secondary',
                    },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'border.main',
                      },
                      '&:hover fieldset': {
                        borderColor: 'border.dark',
                      },
                    },
                  }}
                />
              </Box>

              <TextField
                label="Notes"
                multiline
                rows={4}
                fullWidth
                value={formData.notes || ''}
                onChange={handleInputChange('notes')}
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                  },
                }}
                sx={{
                  '& .MuiInputBase-input': {
                    color: 'text.primary',
                  },
                  '& .MuiInputLabel-root': {
                    color: 'text.secondary',
                  },
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: 'border.main',
                    },
                    '&:hover fieldset': {
                      borderColor: 'border.dark',
                    },
                  },
                }}
              />

              <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
                <Typography variant="body2">
                  Created: {new Date(client.createdAt).toLocaleString()}
                </Typography>
                <Typography variant="body2">
                  Updated: {new Date(client.updatedAt).toLocaleString()}
                </Typography>
              </Box>
            </Stack>
          </Paper>

          {/* Delete Confirmation Dialog */}
          <Dialog
            open={deleteDialogOpen}
            onClose={handleDeleteCancel}
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
          >
            <DialogTitle id="delete-dialog-title">Delete Client</DialogTitle>
            <DialogContent>
              <DialogContentText id="delete-dialog-description">
                Are you sure you want to delete <strong>{client?.name}</strong>? This action cannot
                be undone.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDeleteCancel} disabled={deleting}>
                Cancel
              </Button>
              <Button onClick={handleDeleteConfirm} color="error" disabled={deleting} autoFocus>
                {deleting ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </MainLayout>
    </ProtectedRoute>
  )
}
