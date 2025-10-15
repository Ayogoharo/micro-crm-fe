'use client'

import { useState, useEffect, useCallback } from 'react'
import { TextField, InputAdornment, IconButton, SxProps, Theme } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'

export interface SearchBarProps {
  /**
   * Callback fired when the search query changes (debounced)
   */
  onSearch: (query: string) => void

  /**
   * Debounce delay in milliseconds
   * @default 400
   */
  debounceMs?: number

  /**
   * Placeholder text for the search input
   * @default "Search..."
   */
  placeholder?: string

  /**
   * Initial search value
   * @default ""
   */
  initialValue?: string

  /**
   * Custom styles for the TextField
   */
  sx?: SxProps<Theme>

  /**
   * Full width TextField
   * @default false
   */
  fullWidth?: boolean

  /**
   * Disable the search input
   * @default false
   */
  disabled?: boolean
}

/**
 * Reusable search bar component with debouncing
 * Triggers onSearch callback after user stops typing for specified debounce delay
 */
export function SearchBar({
  onSearch,
  debounceMs = 400,
  placeholder = 'Search...',
  initialValue = '',
  sx,
  fullWidth = false,
  disabled = false,
}: SearchBarProps) {
  const [searchValue, setSearchValue] = useState(initialValue)

  // Debounced search effect
  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(searchValue.trim())
    }, debounceMs)

    return () => {
      clearTimeout(handler)
    }
  }, [searchValue, debounceMs, onSearch])

  const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value)
  }, [])

  const handleClear = useCallback(() => {
    setSearchValue('')
  }, [])

  return (
    <TextField
      value={searchValue}
      onChange={handleChange}
      placeholder={placeholder}
      disabled={disabled}
      fullWidth={fullWidth}
      size="small"
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
          endAdornment: searchValue && (
            <InputAdornment position="end">
              <IconButton size="small" onClick={handleClear} edge="end" aria-label="clear search">
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      sx={{
        minWidth: 200,
        ...sx,
      }}
    />
  )
}
