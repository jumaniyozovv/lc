import { useCallback, useState } from 'react'

export function useDisclosure<T = undefined>(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen)
  const [data, setData] = useState<T | null>(null)

  const open = useCallback((payload?: T) => {
    if (payload !== undefined) {
      setData(payload)
    }
    setIsOpen(true)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    setData(null)
  }, [])

  const onOpenChange = useCallback((nextOpen: boolean) => {
    setIsOpen(nextOpen)
    if (!nextOpen) {
      setData(null)
    }
  }, [])

  return {
    isOpen,
    data,
    open,
    close,
    onOpenChange,
  }
}