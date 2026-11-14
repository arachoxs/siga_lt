import React from 'react'
import { vi } from 'vitest'
import '@testing-library/jest-dom/vitest'

function createIconStub(name: string) {
  return function MockPhosphorIcon(props: { className?: string; 'data-icon'?: string }) {
    return React.createElement('svg', {
      'aria-hidden': 'true',
      'data-testid': name,
      className: props.className,
      'data-icon': props['data-icon'],
    })
  }
}

vi.mock('@phosphor-icons/react', () => {
  const cache = new Map<string | symbol, unknown>([['__esModule', true]])
  const getExport = (prop: string | symbol) => {
    if (prop === 'then' || typeof prop === 'symbol') return undefined
    if (!cache.has(prop)) {
      cache.set(prop, createIconStub(String(prop)))
    }
    return cache.get(prop)
  }

  return new Proxy(
    {},
    {
      get: (_target, prop) => getExport(prop),
      has: (_target, prop) => typeof prop === 'string' && prop !== 'then',
      getOwnPropertyDescriptor: (_target, prop) => {
        if (typeof prop !== 'string' || prop === 'then') return undefined
        return { configurable: true, enumerable: true, value: getExport(prop) }
      },
    }
  )
})
