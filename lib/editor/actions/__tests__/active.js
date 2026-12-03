import {vi} from 'vitest'

import browserHistory from '../../../common/routing/browserHistory'
import {setActiveEntity} from '../active'

vi.mock('../../../common/routing/browserHistory', async () => {
  const {createMemoryHistory} = await import('history')
  return {default: createMemoryHistory()}
})

const pattern = {id: 5}
const route = {id: 7, tripPatterns: [pattern]}
const state = {
  projects: {},
  editor: {
    data: {
      active: {feedSourceId: 'feed-a'},
      lock: {sessionId: 'session-a'},
      tables: {routes: [route]}
    }
  }
}

afterEach(() => vi.restoreAllMocks())

it('opens an editor row without warning about the omitted subsection', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  setActiveEntity('feed-a', 'route', route)(vi.fn(), () => state)

  expect(browserHistory.location.pathname).toBe('/feed/feed-a/edit/route/7/')
  expect(warn).not.toHaveBeenCalled()
})

it('preserves the path to a trip pattern', () => {
  setActiveEntity('feed-a', 'route', route, 'trippattern', pattern)(vi.fn(), () => state)

  expect(browserHistory.location.pathname).toBe('/feed/feed-a/edit/route/7/trippattern/5')
})

it('warns and falls back to the row URL when an invalid subsection is provided', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  setActiveEntity('feed-a', 'route', route, 'invalid')(vi.fn(), () => state)

  expect(browserHistory.location.pathname).toBe('/feed/feed-a/edit/route/7/')
  expect(warn).toHaveBeenCalledWith('"subComponent: invalid" is not a valid URL subComponent path')
})
