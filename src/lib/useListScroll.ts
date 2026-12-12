import { useLayoutEffect, useRef } from 'react'

export function useListScroll(openId: string | undefined): () => void {
  const listScroll = useRef(0)

  useLayoutEffect(() => {
    window.scrollTo(0, openId ? 0 : listScroll.current)
  }, [openId])

  return () => {
    listScroll.current = window.scrollY
  }
}
