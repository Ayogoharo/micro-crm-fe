'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Box, Button, Container, Typography, CircularProgress } from '@mui/material'
import Link from 'next/link'
import { useAuth } from '@/features/authentication'

export default function Home() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard')
    }
  }, [isLoading, isAuthenticated, router])

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          gap: 3,
        }}
      >
        <Typography variant="h2" component="h1" fontWeight={700} gutterBottom>
          Micro CRM
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ mb: 2 }}>
          Simple CRM for Local Services
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button component={Link} href="/login" variant="contained" size="large">
            Sign In
          </Button>
          <Button component={Link} href="/register" variant="outlined" size="large">
            Sign Up
          </Button>
        </Box>
      </Box>
    </Container>
  )
}
