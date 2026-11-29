import React from 'react'
import {fireEvent, render} from '@testing-library/react'
import {vi} from 'vitest'

import VirtualizedEntitySelect from '../VirtualizedEntitySelect'

describe('VirtualizedEntitySelect', () => {
  it('renders a small part of a long list and scrolls to keyboard focus', () => {
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300)
    const entities = Array.from({length: 1000}, (_, index) => ({
      id: index + 1,
      name: `Stop ${index + 1}`
    }))
    const onChange = vi.fn()

    try {
      const view = render(
        <VirtualizedEntitySelect component='stop' entities={entities} onChange={onChange} />
      )
      const input = view.getByRole('combobox')
      fireEvent.keyDown(input, {key: 'ArrowDown'})
      expect(view.getByRole('option', {name: 'Stop 1'})).toBeTruthy()
      expect(view.getAllByRole('option').length).toBeLessThan(30)
      expect(view.queryByRole('option', {name: 'Stop 1000'})).toBeNull()

      fireEvent.keyDown(input, {key: 'End'})
      const lastOption = view.getByRole('option', {name: 'Stop 1000'})
      expect(input.getAttribute('aria-activedescendant')).toBe(lastOption.id)
      fireEvent.keyDown(input, {key: 'Enter'})
      expect(onChange.mock.calls[0][0].entity).toBe(entities[999])
    } finally {
      width.mockRestore()
    }
  })
})
