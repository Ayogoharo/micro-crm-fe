import { capitalize, truncate } from '../string'

describe('String utilities', () => {
  describe('capitalize', () => {
    it('should capitalize the first letter of a string', () => {
      expect(capitalize('hello')).toBe('Hello')
      expect(capitalize('world')).toBe('World')
    })

    it('should handle empty string', () => {
      expect(capitalize('')).toBe('')
    })

    it('should handle single character', () => {
      expect(capitalize('a')).toBe('A')
    })

    it('should not affect already capitalized strings', () => {
      expect(capitalize('Hello')).toBe('Hello')
    })

    it('should only capitalize the first letter', () => {
      expect(capitalize('hello world')).toBe('Hello world')
    })
  })

  describe('truncate', () => {
    it('should truncate string longer than maxLength', () => {
      expect(truncate('Hello World', 5)).toBe('Hello...')
    })

    it('should not truncate string shorter than maxLength', () => {
      expect(truncate('Hello', 10)).toBe('Hello')
    })

    it('should handle exact length match', () => {
      expect(truncate('Hello', 5)).toBe('Hello')
    })

    it('should handle empty string', () => {
      expect(truncate('', 5)).toBe('')
    })

    it('should truncate long text correctly', () => {
      const longText = 'This is a very long text that needs to be truncated'
      expect(truncate(longText, 20)).toBe('This is a very long ...')
    })
  })
})
