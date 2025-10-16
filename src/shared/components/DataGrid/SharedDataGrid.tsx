'use client'

import { useRef } from 'react'
import { DataGrid as MuiDataGrid, DataGridProps } from '@mui/x-data-grid'
import { Paper, SxProps, Theme } from '@mui/material'

export interface SharedDataGridProps extends DataGridProps {
  /**
   * Height of the DataGrid container
   * @default 600
   */
  height?: number | string

  /**
   * Custom styles for the Paper container
   */
  containerSx?: SxProps<Theme>
}

export function SharedDataGrid({
  height = 600,
  containerSx,
  sx,
  ...otherProps
}: SharedDataGridProps) {
  const gridContainerRef = useRef<HTMLDivElement>(null)

  // Default styles
  const defaultSx: SxProps<Theme> = {
    border: 0,
    width: '100%',
    '& .MuiDataGrid-cell:focus': {
      outline: 'none',
    },
    '& .MuiDataGrid-cell:focus-within': {
      outline: 'none',
    },
    '& .MuiDataGrid-columnHeader:focus': {
      outline: 'none',
    },
    // Hide all column separators
    '& .MuiDataGrid-columnSeparator': {
      display: 'none',
    },
    // Prevent horizontal scrolling
    '& .MuiDataGrid-virtualScroller': {
      overflowX: 'hidden !important',
      overflowY: 'auto',
    },
    '& .MuiDataGrid-main': {
      overflowX: 'hidden !important',
    },
    '& .MuiDataGrid-columnHeaders': {
      overflowX: 'hidden !important',
    },
    // Fix icon colors for theme compatibility (sorting and pagination arrows)
    '& .MuiDataGrid-sortIcon': {
      color: theme => theme.palette.text.secondary,
      opacity: 1,
    },
    '& .MuiDataGrid-iconButtonContainer .MuiIconButton-root': {
      color: theme => theme.palette.text.secondary,
    },
    '& .MuiDataGrid-footerContainer .MuiIconButton-root': {
      color: theme => theme.palette.text.primary,
    },
    '& .MuiDataGrid-footerContainer .MuiIconButton-root.Mui-disabled': {
      color: theme => theme.palette.action.disabled,
    },
    // Make entire row clickable (not just cells)
    '& .MuiDataGrid-row': {
      cursor: otherProps.onRowClick ? 'pointer' : 'default',
    },
    '& .MuiDataGrid-cell': {
      cursor: otherProps.onRowClick ? 'pointer' : 'default',
    },
    ...sx,
  }

  return (
    <Paper
      ref={gridContainerRef}
      sx={{
        height,
        width: '100%',
        overflow: 'hidden',
        ...containerSx,
      }}
    >
      <MuiDataGrid
        disableColumnMenu
        disableColumnFilter
        disableColumnSelector
        disableAutosize
        disableColumnResize
        disableRowSelectionOnClick
        checkboxSelection={false}
        sx={defaultSx}
        {...otherProps}
      />
    </Paper>
  )
}
