// @flow

import nock from 'nock'

import mockData from '../../../../__tests__/test-utils/mock-data'
import * as projectsActions from '../projects'

const {
  getMockInitialState,
  getMockStateWithAdminUser,
  makeMockStore
} = mockData.store

describe('manager > actions > projects >', () => {
  it('should set a new feed source sort order', () => {
    const store = makeMockStore(getMockInitialState())
    store.dispatch(projectsActions.setFeedSort('alphabetically-desc'))
    expect(store.getState().projects).toMatchSnapshot()
  })

  it('keeps the sync error visible and finishes loading after a catalog failure', async () => {
    const projectId = 'mock-project-with-deployments-id'
    const request = nock('http://localhost:4000')
      .get(`/api/manager/secure/project/${projectId}/thirdPartySync/MOBILITYDATABASE`)
      .reply(500, {message: 'An error occurred while trying to sync'})
    const store = makeMockStore(getMockStateWithAdminUser())

    await store.dispatch(projectsActions.thirdPartySync(projectId, 'MOBILITYDATABASE'))

    expect(request.isDone()).toBe(true)
    expect(store.getState().status.modal?.body).toBe('An error occurred while trying to sync')
    expect(store.getState().status.message).toBeNull()
  })

  it('should load a project and associated data', async () => {
    const projectId = 'mock-project-with-deployments-id'
    const serverUrl = 'http://localhost:4000'
    // mock for fetching project
    nock(serverUrl)
      .get(`/api/manager/secure/project/${projectId}`)
      .reply(200, mockData.manager.mockProjectWithDeploymentUnloaded)
      // mock for fetching project feeds
      .get(`/api/manager/secure/feedsourceSummaries?projectId=${projectId}`)
      .reply(200, [mockData.manager.mockFeedSourceSummaryWithVersion])
      // mock for fetching the project deployments
      .get(`/api/manager/secure/deployments?projectId=${projectId}`)
      .reply(200, [mockData.manager.mockDeployment])
      .get(`/api/manager/secure/deploymentSummaries?projectId=${projectId}`)
      .reply(200, [mockData.manager.mockDeploymentSummary])

    const store = makeMockStore(getMockStateWithAdminUser())
    await store.dispatch(
      projectsActions.onProjectViewerMount(projectId)
    )
    expect(store.getState().projects).toMatchSnapshot()
  })
})
