import React from 'react'
import {fireEvent, render} from '@testing-library/react'
import {vi} from 'vitest'

import BootstrapSelect, {AsyncSelect, CreatableSelect} from '../BootstrapSelect'
import {ControlLabel, FormGroup} from '../FormControls'

const firstStop = {label: 'Central', value: 1, stopId: 'A'}
const secondStop = {label: 'Terminal', value: 2, stopId: 'B'}

describe('BootstrapSelect', () => {
  it('resolves numeric IDs, follows the form label, and returns the original option', () => {
    const onChange = vi.fn()
    const view = render(
      <FormGroup controlId='stop' validationState='error'>
        <ControlLabel>Stop</ControlLabel>
        <BootstrapSelect onChange={onChange} options={[firstStop, secondStop]} value={1} />
      </FormGroup>
    )
    const input = view.getByRole('combobox', {name: 'Stop'})
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(view.getByText('Central')).toBeTruthy()
    fireEvent.change(input, {target: {value: 'Term'}})
    fireEvent.click(view.getByRole('option', {name: 'Terminal'}))
    expect(onChange.mock.calls[0][0]).toBe(secondStop)
  })

  it('loads asynchronous options for the search text', async () => {
    const loadOptions = vi.fn(async () => [secondStop])
    const view = render(<AsyncSelect loadOptions={loadOptions} />)
    fireEvent.change(view.getByRole('combobox'), {target: {value: 'Ter'}})
    expect(await view.findByRole('option', {name: 'Terminal'})).toBeTruthy()
    expect(loadOptions.mock.calls[0][0]).toBe('Ter')
  })

  it('preserves selected chips when adding a new multi-select value', () => {
    const onChange = vi.fn()
    const view = render(<CreatableSelect isMulti onChange={onChange} value={[firstStop]} />)
    fireEvent.change(view.getByRole('combobox'), {target: {value: 'New stop'}})
    fireEvent.click(view.getByRole('option', {name: /create.*new stop/i}))
    expect(onChange.mock.calls[0][0].map(option => option.value)).toEqual([1, 'New stop'])
  })
})
