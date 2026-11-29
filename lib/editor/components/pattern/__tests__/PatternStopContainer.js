import {fireEvent, render, waitFor} from '@testing-library/react'
import React from 'react'
import {Provider} from 'react-redux'
import {createStore} from 'redux'
import {vi} from 'vitest'

import PatternStopContainer from '../PatternStopContainer'

it('drops a stop, saves the reordered sequence, and reads it when the pattern reopens', async () => {
  const stops = [
    {stop_id: 'a', stop_name: 'First stop'},
    {stop_id: 'b', stop_name: 'Second stop'}
  ]
  const pattern = {
    id: 1,
    patternStops: stops.map((stop, index) => ({
      id: index + 1,
      stopId: stop.stop_id,
      locationId: null,
      locationGroupId: null,
      stopSequence: index,
      defaultTravelTime: index * 60,
      defaultDwellTime: 0
    }))
  }
  let savedPattern = pattern
  const updateShapesAfterPatternReorder = vi.fn((original, reordered) => {
    savedPattern = {
      ...original,
      patternStops: reordered.map((stop, index) => ({...stop, stopSequence: index}))
    }
  })
  const store = createStore(() => ({editor: {data: {tables: {}}}}))
  const renderPattern = () => render(
    <Provider store={store}>
      <PatternStopContainer
        activePattern={savedPattern}
        feedSource={{}}
        locationGroups={[]}
        locations={[]}
        patternStop={{}}
        status={{}}
        stops={stops}
        updateShapesAfterPatternReorder={updateShapesAfterPatternReorder} />
    </Provider>
  )
  const readOrder = container => Array.from(
    container.querySelectorAll('.pattern-stop-card p[title]'),
    element => element.title
  )

  const view = renderPattern()
  expect(readOrder(view.container)).toEqual(['1. First stop (a)', '2. Second stop (b)'])
  const [source, target] = view.container.querySelectorAll('.pattern-stop-card')
  expect(source.draggable).toBe(true)

  const dataTransfer = {types: [], setData: vi.fn()}
  const initialOrder = ['1. First stop (a)', '2. Second stop (b)']
  const reordered = ['1. Second stop (b)', '2. First stop (a)']
  const dragToSecond = async () => {
    fireEvent.dragStart(source, {dataTransfer})
    expect(dataTransfer.setData).toHaveBeenCalled()
    fireEvent.dragOver(target, {dataTransfer})
    await waitFor(() => expect(readOrder(view.container)).toEqual(reordered))
  }

  await dragToSecond()
  fireEvent.dragEnd(source, {dataTransfer})
  expect(readOrder(view.container)).toEqual(initialOrder)
  expect(updateShapesAfterPatternReorder).not.toHaveBeenCalled()

  await dragToSecond()
  // After reordering, the dragged card occupies the destination slot.
  fireEvent.drop(source, {dataTransfer})
  fireEvent.dragEnd(source, {dataTransfer})

  expect(updateShapesAfterPatternReorder).toHaveBeenCalledTimes(1)
  expect(updateShapesAfterPatternReorder.mock.calls[0][2]).toBe(0)
  view.unmount()
  expect(readOrder(renderPattern().container)).toEqual(reordered)
})
