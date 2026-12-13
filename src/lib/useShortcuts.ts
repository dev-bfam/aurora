import { useEffect, useRef, useState } from 'react'
import { routeHref, type Section, SECTIONS } from './route'

export const SEARCH_INPUT_ID = 'busca'
const SECTIONS_WITH_SEARCH: readonly Section[] = ['plantao', 'receitas']

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
}

function sectionForKey(event: KeyboardEvent): Section | undefined {
  if (!event.altKey || event.ctrlKey || event.metaKey || event.getModifierState('AltGraph')) return undefined
  if (event.code !== `Digit${event.key}`) return undefined
  return SECTIONS[Number(event.key) - 1]
}

function isSearchKey(event: KeyboardEvent): boolean {
  const altGraph = event.getModifierState('AltGraph')
  return event.key === '/' && (altGraph || (!event.ctrlKey && !event.metaKey && !event.altKey))
}

export function useShortcuts(section: Section) {
  const [searchRequest, setSearchRequest] = useState(0)
  const pendingSearch = useRef(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector('dialog[open]')) return
      const target = sectionForKey(event)
      if (target) {
        event.preventDefault()
        window.location.hash = routeHref({ section: target })
        return
      }
      if (!isSearchKey(event) || isTyping(event.target)) return
      event.preventDefault()
      pendingSearch.current = true
      if (!SECTIONS_WITH_SEARCH.includes(section)) window.location.hash = routeHref({ section: 'receitas' })
      setSearchRequest((n) => n + 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [section])

  useEffect(() => {
    if (!pendingSearch.current) return
    const input = document.getElementById(SEARCH_INPUT_ID)
    if (!input) return
    pendingSearch.current = false
    input.focus()
  }, [searchRequest, section])
}
