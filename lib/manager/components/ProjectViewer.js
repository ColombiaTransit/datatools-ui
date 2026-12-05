// @flow

import Icon from '../../common/components/Icon'
import React, {Component} from 'react'
import {Tab, Container as Grid, Row, ListGroup, Col} from 'react-bootstrap'
import {Tabs, ListGroupItem, InterfaceIcon} from '../../common/components/BootstrapComponents'
import {Button, ButtonToolbar} from '../../common/components/FormControls'
import {Link} from 'react-router-dom'
import {shallowEqual} from 'react-pure-render'

import browserHistory from '../../common/routing/browserHistory'
import * as deploymentActions from '../actions/deployments'
import * as feedsActions from '../actions/feeds'
import * as projectsActions from '../actions/projects'
import Loading from '../../common/components/Loading'
import ManagerPage from '../../common/components/ManagerPage'
import WatchButton from '../../common/containers/WatchButton'
import {getComponentMessages, getConfigProperty, isModuleEnabled} from '../../common/util/config'
import DeploymentsPanel from '../containers/DeploymentsPanel'
import FeedSourceTable from '../containers/FeedSourceTable'
import type {Props as ContainerProps} from '../containers/ActiveProjectViewer'
import type {Feed, Project} from '../../types'
import type {ManagerUserState} from '../../types/reducers'

import CreateFeedSource from './CreateFeedSource'
import ProjectSettings from './ProjectSettings'
import LabelPanel from './LabelPanel'

type Props = ContainerProps & {
  activeComponent: ?string,
  activeSubComponent: ?string,
  createFeedSource: typeof feedsActions.createFeedSource,
  deleteProject: typeof projectsActions.deleteProject,
  deployPublic: typeof projectsActions.deployPublic,
  fetchDeployment: typeof deploymentActions.fetchDeployment,
  fetchProjectDeployments: typeof deploymentActions.fetchProjectDeployments,
  isFetching: boolean,
  onProjectViewerMount: typeof projectsActions.onProjectViewerMount,
  project: Project,
  projectId: string,
  updateProject: typeof projectsActions.updateProject,
  user: ManagerUserState
}

type State = {
  createMode?: boolean,
  deploymentsFetched?: boolean
}

export default class ProjectViewer extends Component<Props, State> {
  messages = getComponentMessages('ProjectViewer')
  state = {}

  _selectTab = (key: string) => {
    const {id} = this.props.project
    if (key === 'sources') {
      browserHistory.push(`/project/${id}/`)
    } else {
      browserHistory.push(`/project/${id}/${key}`)
    }
  }

  shouldComponentUpdate (newProps: Props, nextState: State) {
    return !shallowEqual(newProps, this.props) || !shallowEqual(nextState, this.state)
  }

  componentDidMount () {
    const {onProjectViewerMount, projectId} = this.props
    onProjectViewerMount(projectId)
  }

  componentDidUpdate () {
    const {
      activeComponent,
      activeSubComponent,
      fetchDeployment,
      fetchProjectDeployments,
      isFetching,
      project,
      projectId
    } = this.props
    if (
      isModuleEnabled('deployment') &&
      activeComponent === 'deployments' &&
      // Wait for project data to be available first.
      !isFetching &&
      // All deployment summaries have not been fetched.
      !this.state.deploymentsFetched
    ) {
      if (!activeSubComponent) {
        // The user is looking at the deployments list.
        fetchProjectDeployments(projectId)
        this.setState({ deploymentsFetched: true })
      } else if (!(project.deployments || []).find(d => d.id === activeSubComponent)) {
        // The desired deployment has not been fetched.
        fetchDeployment(activeSubComponent)
      }
    }
  }

  _renderDeploymentsTab = () => {
    const {activeComponent, activeSubComponent, project} = this.props
    return isModuleEnabled('deployment') && (
      <Tab
        disabled={this._isProjectEditDisabled()}
        eventKey='deployments'
        title={
          <span><InterfaceIcon className='icon-link' glyph='globe' />
            <span className='d-none d-md-inline'>{this.messages('deployments')}</span>
          </span>
        }>
        <DeploymentsPanel
          activeSubComponent={activeSubComponent}
          expanded={activeComponent === 'deployments'}
          project={project}
        />
      </Tab>
    )
  }

  _renderPublicFeeds = () => {
    const s3Bucket = getConfigProperty('application.data.gtfs_s3_bucket')
    const publicFeedsLink = s3Bucket &&
      `https://${s3Bucket}.s3.amazonaws.com/public/index.html`
    return isModuleEnabled('enterprise') && !this._isProjectEditDisabled() &&
      <div style={{marginBottom: '20px'}}>
        <Button
          block
          bsStyle='primary'
          onClick={this._onClickDeploy}
          style={{marginBottom: '5px'}}>
          <Icon type='users' /> {this.messages('makePublic')}
        </Button>
        {s3Bucket &&
          <p className='small'>
            <strong>{this.messages('note')}</strong>{' '}
            {this.messages('publicViewed')}
            <a href={publicFeedsLink} target='_blank'>{this.messages('here')}</a>.
          </p>
        }
      </div>
  }

  _isProjectEditDisabled = () => {
    const {project, user} = this.props
    return !user.permissions ||
      !user.permissions.isProjectAdmin(project.id, project.organizationId)
  }

  _isWatchingProject = () => {
    const {project, user} = this.props
    return user.subscriptions &&
      user.subscriptions.hasProjectSubscription(project.id, 'project-updated')
  }

  _onClickDeploy = () => this.props.deployPublic(this.props.project)

  _toggleCreateView = () => { this.setState({ createMode: !this.state.createMode }) }

  render () {
    const {
      activeComponent,
      createFeedSource,
      isFetching,
      project,
      user
    } = this.props
    if (activeComponent !== 'deployment' && isFetching && !project) {
      // Show spinner if fetching (and the project hasn't loaded yet).
      return (
        <ManagerPage>
          <Grid fluid>
            <h1
              className='text-center'
              style={{marginTop: '150px'}}>
              <Loading />
            </h1>
          </Grid>
        </ManagerPage>
      )
    }
    if (!project) {
      // If not fetching, but no project was found, show project not found view.
      return (
        <ManagerPage>
          <Grid fluid>
            <Row>
              <Col xs={12}>
                <p className='project-not-found'>
                  {this.messages('noProjectFound')} <strong>{this.props.projectId}</strong>
                </p>
                <p><Link to='/project'>{this.messages('returnToProjects')}</Link></p>
              </Col>
            </Row>
          </Grid>
        </ManagerPage>
      )
    }
    const projectEditDisabled = this._isProjectEditDisabled()
    return (
      <ManagerPage title={project.name}>
        <Grid fluid>
          <Row className='project-header'>
            <Col xs={12}>
              <h3>
                <Icon className='icon-link' type='folder-open-o' />
                <Link to={`/project/${project.id}`}>{project.name}</Link>
                <ButtonToolbar className={`float-end`}>
                  {getConfigProperty('application.notifications_enabled') ? <WatchButton
                    isWatching={this._isWatchingProject()}
                    subscriptionType='project-updated'
                    target={project.id}
                    user={user}
                  /> : null}
                </ButtonToolbar>
              </h3>
              <ul
                className='list-unstyled list-inline small'
                style={{ marginBottom: '0px' }}
              >
                <li>
                  <Icon type='cloud-download' />{' '}
                  {project.autoFetchFeeds
                    ? `${project.autoFetchHour}:${
                      project.autoFetchMinute < 10
                        ? '0' + project.autoFetchMinute
                        : project.autoFetchMinute
                    }`
                    : this.messages('autoFetchDisabled')}
                </li>
              </ul>
            </Col>
          </Row>
          <Tabs
            activeKey={activeComponent || 'sources'}
            id='project-viewer-tabs'
            mountOnEnter
            onSelect={this._selectTab}
          >
            <Tab
              eventKey='sources'
              title={
                <span>
                  <InterfaceIcon className='icon-link' glyph='list' />
                  <span className='d-none d-md-inline'>
                    {this.messages('feeds.title')}
                  </span>
                </span>
              }
            >
              <Row>
                <Col sm={10} xs={12}>
                  {this.state.createMode ? (<CreateFeedSource
                    createFeedSource={createFeedSource}
                    onCancel={this._toggleCreateView}
                    projectId={project.id}
                  />) : (<FeedSourceTable
                    onNewFeedSourceClick={this._toggleCreateView}
                    project={project}
                  />
                  )}
                </Col>
                <Col sm={2} xs={12}>
                  {this._renderPublicFeeds()}
                  <ProjectSummaryPanel
                    feedSources={project.feedSources || []}
                    project={project}
                  />
                  <ExplanatoryPanel project={project} />
                  <LabelPanel project={project} user={user} />
                </Col>
              </Row>
            </Tab>
            {this._renderDeploymentsTab()}
            <Tab
              disabled={projectEditDisabled}
              eventKey='settings'
              title={
                <span>
                  <InterfaceIcon className='icon-link' glyph='cog' />
                  <span className='d-none d-md-inline'>{this.messages('settings')}</span>
                </span>
              }
            >
              {// Prevent rendering component if not active to ensure that
              // keyboard listener is not active while form is not visible.
                activeComponent === 'settings' && (
                  <ProjectSettings
                    projectEditDisabled={projectEditDisabled}
                    {...this.props}
                  />
                )}
            </Tab>
          </Tabs>
        </Grid>
      </ManagerPage>
    )
  }
}

class ProjectSummaryPanel extends Component<{feedSources: Array<Feed>, project: Project}> {
  messages = getComponentMessages('ProjectSummaryPanel')

  render () {
    const { feedSources, project } = this.props
    const errorCount = feedSources
      .map(fs => fs.latestValidation ? fs.latestValidation.errorCount : 0)
      .reduce((a, b) => a + b, 0)
    // FIXME
    const serviceTimes = feedSources.map(fs => fs.latestValidation?.avgDailyRevenueTime)
    const serviceSeconds = serviceTimes.every(seconds => Number.isFinite(seconds))
      ? serviceTimes.reduce((total, seconds) => total + (seconds || 0), 0)
      : null
    return (
      <div className='card datatools-card'>
        <div className='card-header'>
          <h3 className='card-title'>{project.name} {this.messages('summary')}</h3>
        </div>
        <ListGroup className='list-group-flush'>
          <ListGroupItem>{this.messages('numberOfFeeds')} {feedSources.length}</ListGroupItem>
          <ListGroupItem>{this.messages('totalErrors')} {errorCount}</ListGroupItem>
          <ListGroupItem>
            {this.messages('totalService')}{' '}
            {serviceSeconds === null
              ? '—'
              : `${Math.floor(serviceSeconds / 3600 * 100) / 100} ${this.messages('hoursPerWeekday')}`}
          </ListGroupItem>
        </ListGroup>
      </div>
    )
  }
}

const ExplanatoryPanel = ({ project }) => {
  const messages = getComponentMessages('ProjectViewer')

  // If project has more than 3 labels, hide the feed source instruction
  if (project.labels.length <= 3) {
    return (
      <div className='card datatools-card'>
        <div className='card-header'>
          <h3 className='card-title'>{messages('feedSourceTitle')}</h3>
        </div>
        <div className='card-body'>
          {messages('feedSourceDesc')}
        </div>
      </div>
    )
  }

  return <div />
}
