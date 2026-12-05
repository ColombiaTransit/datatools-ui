import React from 'react'
import {fireEvent, render} from '@testing-library/react'
import {vi} from 'vitest'

import RouteTypeSelect from '../RouteTypeSelect'

const field = {
  options: [
    {text: 'Tram', value: '0'},
    {text: 'Bus', value: '3'},
    {text: 'Railway Service', value: '100'},
    {text: 'High Speed Rail Service', value: '101'}
  ]
}

it('searches the extended route types and selects a numeric GTFS code', () => {
  const onRouteTypeChange = vi.fn()
  const {getByRole, getByText, rerender} = render(
    <RouteTypeSelect field={field} onRouteTypeChange={onRouteTypeChange} routeType={3} />
  )
  expect(getByText('Bus (3)')).toBeTruthy()
  const input = getByRole('combobox')
  fireEvent.keyDown(input, {key: 'ArrowDown'})
  expect(getByText('Extended GTFS Route Types')).toBeTruthy()
  fireEvent.change(input, {target: {value: '101'}})
  fireEvent.click(getByRole('option', {name: 'High Speed Rail Service (101)'}))
  expect(onRouteTypeChange.mock.calls[0][0].value).toBe(101)

  rerender(<RouteTypeSelect field={field} onRouteTypeChange={onRouteTypeChange} routeType={0} />)
  expect(getByText('Tram (0)')).toBeTruthy()
})
