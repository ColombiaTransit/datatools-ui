import React from 'react'
import {fireEvent, render} from '@testing-library/react'
import {List} from 'immutable'
import {vi} from 'vitest'

import EntityList from '../EntityList'

vi.mock('../EntityListButtons', () => ({default: () => null}))
vi.mock('../EntityListSecondaryActions', () => ({default: () => null}))

it('renders and selects a stop in the virtualized entity table', () => {
  const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300)
  const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300)
  const stop = {id: 42, name: 'Test stop'}
  const feedSource = {id: 'feed'}
  const setActiveEntity = vi.fn()

  try {
    const {getByRole} = render(
      <EntityList
        activeComponent='stop'
        feedSource={feedSource}
        list={List([stop])}
        setActiveEntity={setActiveEntity}
        sort={{key: 'name', direction: 'ASC'}}
        width={300} />
    )
    fireEvent.click(getByRole('gridcell', {name: 'Test stop'}))
    expect(setActiveEntity).toHaveBeenCalledWith(feedSource.id, 'stop', stop)
  } finally {
    width.mockRestore()
    height.mockRestore()
  }
})
