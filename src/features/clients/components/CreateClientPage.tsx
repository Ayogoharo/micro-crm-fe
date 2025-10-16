'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
} from '@mui/material'
import SaveIcon from '@mui/icons-material/Save'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ProtectedRoute from '@/shared/components/ProtectedRoute'
import { MainLayout } from '@/shared/components/layout'
import { clientsApi, CreateClientRequest } from '@/features/clients'

/**
 * Create client page with form validation
 * Collects client details and submits to API
 */
export default function CreateClientPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<CreateClientRequest>({
    name: '',
    email: '',
    phone: '',
    notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [generalError, setGeneralError] = useState<string | null>(null)

  /** Validate form fields and return true if valid */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /** Create change handler for form field and clear errors */
  const handleChange =
    (field: keyof CreateClientRequest) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData(prev => ({
        ...prev,
        [field]: e.target.value,
      }))
      // Clear error for this field when user starts typing
      if (errors[field]) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors[field]
          return newErrors
        })
      }
    }

  /** Validate and submit form to create new client */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)
      setGeneralError(null)

      // Prepare data: only include fields with values
      const dataToSubmit: CreateClientRequest = {
        name: formData.name.trim(),
      }

      if (formData.email?.trim()) {
        dataToSubmit.email = formData.email.trim()
      }

      if (formData.phone?.trim()) {
        dataToSubmit.phone = formData.phone.trim()
      }

      if (formData.notes?.trim()) {
        dataToSubmit.notes = formData.notes.trim()
      }

      await clientsApi.createClient(dataToSubmit)
      router.push('/clients')
    } catch (err: unknown) {
      console.error('Error creating client:', err)
      setGeneralError('Failed to create client. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /** Navigate back to clients list */
  const handleCancel = () => {
    router.push('/clients')
  }

  return (
    <ProtectedRoute>
      <MainLayout>
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Box sx={{ mb: 4 }}>
            <Button startIcon={<ArrowBackIcon />} onClick={handleCancel} sx={{ mb: 2 }}>
              Back to Clients
            </Button>
            <Typography variant="h4" component="h1" fontWeight={600} gutterBottom>
              Create New Client
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Add a new client to your CRM
            </Typography>
          </Box>

          {generalError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {generalError}
            </Alert>
          )}

          <Paper sx={{ p: 4 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange('name')}
                    error={!!errors.name}
                    helperText={errors.name || 'Required field'}
                    required
                    disabled={loading}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange('email')}
                    error={!!errors.email}
                    helperText={errors.email || 'Optional'}
                    disabled={loading}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange('phone')}
                    error={!!errors.phone}
                    helperText={errors.phone || 'Optional'}
                    disabled={loading}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange('notes')}
                    multiline
                    rows={4}
                    error={!!errors.notes}
                    helperText={errors.notes || 'Optional'}
                    disabled={loading}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button variant="outlined" onClick={handleCancel} disabled={loading}>
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                      disabled={loading}
                    >
                      {loading ? 'Creating...' : 'Create Client'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Container>
      </MainLayout>
    </ProtectedRoute>
  )
}
