'use client'

import { Box, Button, Container, Typography, Card, CardContent } from '@mui/material'
import ProtectedRoute from '@/shared/components/ProtectedRoute'
import { useAuth } from '@/features/authentication'

export default function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <ProtectedRoute>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h3" component="h1" fontWeight={600}>
            Dashboard
          </Typography>
          <Button variant="outlined" color="error" onClick={logout}>
            Logout
          </Button>
        </Box>

        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Welcome, {user?.name || user?.email}!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              This is your dashboard. More features coming soon.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </ProtectedRoute>
  )
}
