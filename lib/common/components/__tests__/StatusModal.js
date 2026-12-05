import {fireEvent, render} from '@testing-library/react'
import React from 'react'
import {vi} from 'vitest'

import StatusModal from '../StatusModal'

describe('StatusModal', () => {
  it('displays a new error after closing the previous one', () => {
    const clearStatusModal = vi.fn()
    const view = render(<StatusModal clearStatusModal={clearStatusModal} />)
    view.rerender(<StatusModal body='Catalog sync failed.' clearStatusModal={clearStatusModal} title='Warning!' />)

    expect(view.getByRole('dialog', {name: 'Warning!'})).toBeTruthy()
    fireEvent.click(view.getByRole('button', {name: 'Close'}))
    expect(clearStatusModal).toHaveBeenCalledOnce()
    expect(view.queryByRole('dialog')).toBeNull()

    view.rerender(<StatusModal clearStatusModal={clearStatusModal} />)
    view.rerender(<StatusModal body='The catalog is unavailable.' clearStatusModal={clearStatusModal} title='Warning!' />)
    expect(view.getByText('The catalog is unavailable.')).toBeTruthy()
  })
})
