import { describe, it, expect, vi } from 'vitest'
import { fileToBase64, formatFileSize } from '../file'
import { createMockFile } from '../../test/utils'

describe('file utilities', () => {
  describe('fileToBase64', () => {
    it('should convert file to base64 string', async () => {
      const file = createMockFile('test.txt', 'hello world', 'text/plain')
      
      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: vi.fn(),
        result: 'data:text/plain;base64,aGVsbG8gd29ybGQ=',
        onload: null as any,
        onerror: null as any,
      }
      
      vi.spyOn(window, 'FileReader').mockImplementation(() => mockFileReader as any)
      
      const promise = fileToBase64(file)
      
      // Simulate successful read
      mockFileReader.onload({ target: mockFileReader } as any)
      
      const result = await promise
      expect(result).toBe('aGVsbG8gd29ybGQ=') // Just the base64 part, not the data URL
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(file)
    })

    it('should reject on file read error', async () => {
      const file = createMockFile('test.txt', 'hello world', 'text/plain')
      const error = new Error('File read error')
      
      const mockFileReader = {
        readAsDataURL: vi.fn(),
        result: null,
        onload: null as any,
        onerror: null as any,
      }
      
      vi.spyOn(window, 'FileReader').mockImplementation(() => mockFileReader as any)
      
      const promise = fileToBase64(file)
      
      // Simulate error
      mockFileReader.onerror(error)
      
      await expect(promise).rejects.toThrow('File reading failed')
    })
  })

  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes')
      expect(formatFileSize(512)).toBe('512 Bytes')
      expect(formatFileSize(1024)).toBe('1 KB')
      expect(formatFileSize(1536)).toBe('1.5 KB')
      expect(formatFileSize(1048576)).toBe('1 MB')
      expect(formatFileSize(1073741824)).toBe('1 GB')
    })

    it('should handle large file sizes', () => {
      expect(formatFileSize(1099511627776)).toBe('1 TB')
    })

    it('should round to one decimal place', () => {
      expect(formatFileSize(1536)).toBe('1.5 KB')
      expect(formatFileSize(1638)).toBe('1.6 KB')
      expect(formatFileSize(1740)).toBe('1.7 KB')
    })
  })
})