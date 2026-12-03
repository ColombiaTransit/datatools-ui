import {render, screen} from '@testing-library/react'
import React from 'react'
import {vi} from 'vitest'

import {POINT_TYPE} from '../../../constants'
import PatternStopsLayer from '../PatternStopsLayer'

vi.mock('../PatternStopMarker', () => ({
  default: ({ref, stop}) => <span ref={ref}>{stop.stop_name}</span>
}))

vi.mock('../PatternLocationMarker', () => ({
  default: ({location, ref}) => <span ref={ref}>{location.location_name}</span>
}))

it('renders stop and Flex location markers when a trip pattern opens', () => {
  render(
    <PatternStopsLayer
      activePattern={{patternStops: [
        {id: 1, stopId: 'stop-a', locationId: null, locationGroupId: null},
        {id: 2, stopId: null, locationId: 'flex-a', locationGroupId: null}
      ]}}
      activePatternLocationGroups={[]}
      activePatternLocations={[{location_id: 'flex-a', location_name: 'Flex zone'}]}
      activePatternStops={[{stop_id: 'stop-a', stop_name: 'First stop'}]}
      controlPoints={[{pointType: POINT_TYPE.STOP}, {pointType: POINT_TYPE.STOP}]}
      editSettings={{showStops: true}}
      patternStop={{}} />
  )

  expect(screen.getByText('First stop')).toBeTruthy()
  expect(screen.getByText('Flex zone')).toBeTruthy()
})
