import {fireEvent, render, screen} from '@testing-library/react'
import React, {useState} from 'react'
import {Provider} from 'react-redux'
import {createStore} from 'redux'

import TripPatternList from '../TripPatternList'

it('opens and closes an existing trip pattern from the list', () => {
  const pattern = {
    id: 5,
    name: 'Outbound',
    patternStops: [{
      stopId: 'stop-a',
      locationId: null,
      locationGroupId: null,
      stopSequence: 1,
      defaultTravelTime: 0,
      defaultDwellTime: 0
    }]
  }
  const route = {id: 7, tripPatterns: [pattern]}
  const store = createStore(() => ({
    editor: {data: {active: {feedSourceId: 'feed-a'}, tables: {}}},
    user: {}
  }))

  function PatternEditor () {
    const [activePattern, setActivePattern] = useState(null)
    return (
      <TripPatternList
        activeEntity={route}
        activePattern={activePattern}
        activePatternId={activePattern && activePattern.id}
        activePatternTripCount={0}
        controlPoints={[]}
        editSettings={{past: [], present: {}}}
        feedSource={{id: 'feed-a'}}
        locationGroups={[]}
        locations={[]}
        patternStop={{}}
        setActiveEntity={(feedId, type, entity, subType, selectedPattern) => setActivePattern(selectedPattern || null)}
        status={{}}
        stops={[{stop_id: 'stop-a', stop_name: 'First stop'}]} />
    )
  }

  render(<Provider store={store}><PatternEditor /></Provider>)
  const row = screen.getByRole('button', {name: 'Outbound (1 stops)'})
  expect(screen.queryByText('Stops & Locations (1)')).toBeNull()

  fireEvent.click(row)
  expect(screen.getByText('Stops & Locations (1)')).toBeTruthy()
  expect(screen.getByTitle('1. First stop (stop-a)')).toBeTruthy()

  fireEvent.click(row)
  expect(screen.queryByText('Stops & Locations (1)')).toBeNull()
})
