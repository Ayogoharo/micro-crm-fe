'use client'

import { Box, Container, Typography, Card, CardContent, Paper } from '@mui/material'
import Grid from '@mui/material/Grid'
import ProtectedRoute from '@/shared/components/ProtectedRoute'
import { MainLayout } from '@/shared/components/layout'
import { useAuth } from '@/features/authentication'

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <ProtectedRoute>
      <MainLayout>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" component="h1" fontWeight={600} gutterBottom>
              Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome back, {user?.name || user?.email}!
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Total Clients
                </Typography>
                <Typography variant="h3" fontWeight={600}>
                  0
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Active Deals
                </Typography>
                <Typography variant="h3" fontWeight={600}>
                  0
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Revenue
                </Typography>
                <Typography variant="h3" fontWeight={600}>
                  $0
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Tasks
                </Typography>
                <Typography variant="h3" fontWeight={600}>
                  0
                </Typography>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Recent Activity
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    No recent activity to display.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </MainLayout>
    </ProtectedRoute>
  )
}
