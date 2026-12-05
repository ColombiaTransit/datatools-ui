import {applyMiddleware, createStore} from 'redux'
import {thunk} from 'redux-thunk'
import {vi} from 'vitest'

import browserHistory from '../../../common/routing/browserHistory'
import {setActiveEntity} from '../active'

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

function selectRoute (subComponent, subEntity) {
  const store = createStore(() => state, applyMiddleware(thunk))
  store.dispatch(setActiveEntity('feed-a', 'route', route, subComponent, subEntity))
}

beforeEach(() => browserHistory.replace('/'))
afterEach(() => vi.restoreAllMocks())

it('opens an editor row without warning about the omitted subsection', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  selectRoute()

  expect(browserHistory.location.pathname).toBe('/feed/feed-a/edit/route/7/')
  expect(warn).not.toHaveBeenCalled()
})

it('preserves the path to a trip pattern', () => {
  selectRoute('trippattern', pattern)

  expect(browserHistory.location.pathname).toBe('/feed/feed-a/edit/route/7/trippattern/5')
})

it('warns and falls back to the row URL when an invalid subsection is provided', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  selectRoute('invalid')

  expect(browserHistory.location.pathname).toBe('/feed/feed-a/edit/route/7/')
  expect(warn).toHaveBeenCalledWith('"subComponent: invalid" is not a valid URL subComponent path')
})
