'use client'

import { createTheme as muiCreateTheme } from '@mui/material/styles'

/**
 * Extend MUI Palette to include custom border colors
 * Used for consistent border styling across the application
 */
declare module '@mui/material/styles' {
  interface Palette {
    border: {
      light: string
      main: string
      dark: string
    }
  }
  interface PaletteOptions {
    border?: {
      light?: string
      main?: string
      dark?: string
    }
  }
}

/**
 * Create MUI theme with custom color palette and typography
 * Supports both light and dark modes with professional CRM styling
 */
export function createTheme(mode: 'light' | 'dark') {
  const palette =
    mode === 'light'
      ? {
          primary: {
            main: '#2563eb', // Modern blue for CRM professionalism
            light: '#60a5fa',
            dark: '#1e40af',
            contrastText: '#fff',
          },
          secondary: {
            main: '#7c3aed', // Purple accent
            light: '#a78bfa',
            dark: '#5b21b6',
            contrastText: '#fff',
          },
          error: {
            main: '#dc2626',
            light: '#ef4444',
            dark: '#b91c1c',
          },
          warning: {
            main: '#f59e0b',
            light: '#fbbf24',
            dark: '#d97706',
          },
          info: {
            main: '#0ea5e9',
            light: '#38bdf8',
            dark: '#0284c7',
          },
          success: {
            main: '#10b981',
            light: '#34d399',
            dark: '#059669',
          },
          background: {
            default: '#f8fafc',
            paper: '#ffffff',
          },
          text: {
            primary: '#1e293b',
            secondary: '#64748b',
          },
          border: {
            light: 'rgba(0, 0, 0, 0.12)',
            main: 'rgba(0, 0, 0, 0.23)',
            dark: 'rgba(0, 0, 0, 0.87)',
          },
        }
      : {
          primary: {
            main: '#60a5fa',
            light: '#93c5fd',
            dark: '#2563eb',
            contrastText: '#fff',
          },
          secondary: {
            main: '#a78bfa',
            light: '#c4b5fd',
            dark: '#7c3aed',
            contrastText: '#fff',
          },
          error: {
            main: '#ef4444',
            light: '#f87171',
            dark: '#dc2626',
          },
          warning: {
            main: '#fbbf24',
            light: '#fcd34d',
            dark: '#f59e0b',
          },
          info: {
            main: '#38bdf8',
            light: '#7dd3fc',
            dark: '#0ea5e9',
          },
          success: {
            main: '#34d399',
            light: '#6ee7b7',
            dark: '#10b981',
          },
          background: {
            default: '#0f172a',
            paper: '#1e293b',
          },
          text: {
            primary: '#f1f5f9',
            secondary: '#94a3b8',
          },
          border: {
            light: 'rgba(255, 255, 255, 0.12)',
            main: 'rgba(255, 255, 255, 0.23)',
            dark: 'rgba(255, 255, 255, 0.4)',
          },
        }

  return muiCreateTheme({
    palette,
    typography: {
      fontFamily: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
      ].join(','),
      h1: {
        fontWeight: 700,
        fontSize: '2.5rem',
      },
      h2: {
        fontWeight: 600,
        fontSize: '2rem',
      },
      h3: {
        fontWeight: 600,
        fontSize: '1.75rem',
      },
      h4: {
        fontWeight: 600,
        fontSize: '1.5rem',
      },
      h5: {
        fontWeight: 600,
        fontSize: '1.25rem',
      },
      h6: {
        fontWeight: 600,
        fontSize: '1rem',
      },
      button: {
        fontWeight: 500,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            borderRadius: 8,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundImage: 'none',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
            },
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
          },
        },
      },
    },
  })
}
