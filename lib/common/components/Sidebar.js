// @flow
import type { AppAuth } from '../auth/AppAuth'
import moment from 'moment'
import React, {PureComponent, type Node} from 'react'
import {Link} from 'react-router-dom'

import * as statusActions from '../../manager/actions/status'
import * as userActions from '../../manager/actions/user'
import {DEFAULT_LOGO_SMALL} from '../constants'
import {getComponentMessages, getConfigProperty} from '../util/config'
import type {Props as ContainerProps} from '../containers/ActiveSidebar'
import type {JobStatusState, ManagerUserState, AppInfo} from '../../types/reducers'

import JobMonitor from './JobMonitor'
import SidebarNavItem from './SidebarNavItem'
import SidebarPopover from './SidebarPopover'
import UserButtons from './UserButtons'

// Vite injects the following three build metadata values
// we can't destructure because that won't work with the envify plugin
const buildTimestamp = process.env.BUILD_TIMESTAMP
const commit = process.env.COMMIT_SHA
const repoUrl = process.env.REPO_URL
export const POPOVER = Object.freeze({
  JOB: 'job',
  HELP: 'help',
  USER: 'user'
})

type Props = ContainerProps & {
  appInfo: AppInfo,
  auth0: AppAuth,
  children: Node,
  expanded: boolean,
  hideTutorial: boolean,
  jobMonitor: JobStatusState,
  logout: typeof userActions.logout,
  removeRetiredJob: typeof statusActions.removeRetiredJob,
  setJobMonitorVisible: typeof statusActions.setJobMonitorVisible,
  startJobMonitor: typeof statusActions.startJobMonitor,
  user: ManagerUserState
}

type State = {visiblePopover: ?string}

export default class Sidebar extends PureComponent<Props, State> {
  messages = getComponentMessages('Sidebar')
  state = {
    visiblePopover: null
  }

  componentWillMount () {
    // Check for active jobs on mount (so that if a user reloads the page, they
    // will still know the status of jobs that had been running).
    this.props.startJobMonitor(false)
  }

  componentWillReceiveProps (nextProps: Props) {
    if (!this.props.jobMonitor.visible && nextProps.jobMonitor.visible) {
      this.setState({ visiblePopover: POPOVER.JOB })
    }
  }

  jobButton: ?HTMLButtonElement = null
  userButton: ?HTMLButtonElement = null
  settingsButton: ?HTMLButtonElement = null

  _setJobButton = (button: ?HTMLButtonElement) => { this.jobButton = button }
  _setUserButton = (button: ?HTMLButtonElement) => { this.userButton = button }
  _setSettingsButton = (button: ?HTMLButtonElement) => { this.settingsButton = button }

  _clickLogOut = () => {
    this.setState({visiblePopover: null})
    this.props.logout(this.props.auth0)
  }

  _closeJobPopover = () => {
    this.props.setJobMonitorVisible(false)
    this._closePopover()
  }

  _closePopover = () => this.setState({visiblePopover: null})

  _select = (key: ?$Values<typeof POPOVER>) =>
    this.setState({visiblePopover: (key === this.state.visiblePopover) ? null : key})

  render () {
    const {
      appInfo,
      children,
      expanded,
      jobMonitor,
      removeRetiredJob,
      user
    } = this.props
    const {visiblePopover} = this.state
    const hasActiveJobs = jobMonitor.jobs.length > 0
    const deployedAt = buildTimestamp ? moment(buildTimestamp) : null
    return (
      <div className='Sidebar'>
        <nav className='datatools-sidebar d-flex flex-column' style={{width: expanded ? 130 : 50}}>
          <Brand expanded={expanded === true} />
          <div className='TopNav d-flex flex-column flex-grow-1 overflow-y-auto'>
            {children}
          </div>
          <div className='BottomNav d-flex flex-column flex-shrink-0 pb-2'>
            <SidebarNavItem
              buttonRef={this._setJobButton}
              popupExpanded={visiblePopover === POPOVER.JOB}
              expanded={expanded}
              icon={hasActiveJobs ? 'refresh' : 'bell'}
              loading={hasActiveJobs}
              keyName={POPOVER.JOB}
              finished={jobMonitor.jobs.length === 0 && jobMonitor.retired.length > 0}
              label={this.messages('serverJobs')}
              onClick={this._select} />
            <SidebarNavItem
              buttonRef={this._setUserButton}
              popupExpanded={visiblePopover === POPOVER.USER}
              expanded={expanded}
              keyName={POPOVER.USER}
              icon='user'
              label={this.messages('account')}
              onClick={this._select} />
            <SidebarNavItem
              buttonRef={this._setSettingsButton}
              popupExpanded={visiblePopover === POPOVER.HELP}
              keyName={POPOVER.HELP}
              expanded={expanded}
              icon='gear'
              label={this.messages('settings')}
              onClick={this._select} />
          </div>
        </nav>

        {/* Job Monitor Popover */}
        <JobMonitor
          jobMonitor={jobMonitor}
          target={() => this.jobButton}
          expanded={expanded}
          visible={visiblePopover === POPOVER.JOB}
          close={this._closeJobPopover}
          removeRetiredJob={removeRetiredJob} />

        {/* User Popover */}
        <SidebarPopover
          id='sidebar-account-popover'
          target={() => this.userButton}
          title={user.profile ? user.profile.email : null}
          expanded={expanded}
          visible={visiblePopover === POPOVER.USER}
          close={this._closePopover}>
          <UserButtons user={user} logout={this._clickLogOut} />
        </SidebarPopover>

        {/* Settings Popover */}
        <SidebarPopover
          close={this._closePopover}
          expanded={expanded}
          id='sidebar-settings-popover'
          target={() => this.settingsButton}
          title={this.messages('settings')}
          visible={visiblePopover === POPOVER.HELP}
          width={335}
        >
          <h2 className='h6 mb-3'>{this.messages('about')}</h2>
          <dl className='row g-2 mb-0'>
            <dt className='col-5'>{this.messages('uiVersion')}</dt>
            <dd className='col-7 mb-0'>
              {commit && repoUrl
                ? <a href={`${repoUrl}/commit/${commit}`}>{commit.slice(0, 6)}</a>
                : this.messages('unknown')}
            </dd>
            <dt className='col-5'>{this.messages('uiDeployedAt')}</dt>
            <dd className='col-7 mb-0'>
              {deployedAt
                ? <time dateTime={deployedAt.toISOString()}>
                  {deployedAt.format('ll')}{' '}
                  <span className='text-nowrap'>{deployedAt.format('LT')}</span>
                </time>
                : this.messages('unknown')}
            </dd>
            <dt className='col-5'>{this.messages('serverVersion')}</dt>
            <dd className='col-7 mb-0'>
              {appInfo && appInfo.repoUrl !== '?'
                ? <a href={`${appInfo.repoUrl}/commit/${appInfo.commit}`}>{appInfo.commit.slice(0, 6)}</a>
                : this.messages('unknown')}
            </dd>
          </dl>
        </SidebarPopover>
      </div>
    )
  }
}

class Brand extends PureComponent<{expanded: boolean}> {
  messages = getComponentMessages('Brand')

  render () {
    const {expanded} = this.props
    const backgroundImage = `url(${getConfigProperty('application.logo') || DEFAULT_LOGO_SMALL})`
    return (
      <Link className='sidebar-brand flex-shrink-0' to='/home'>
        <div className='LogoContainer'>
          <div
            style={{backgroundImage}}
            className='Logo' />
          {expanded && <div className='LogoLabel'>{this.messages('dataTools')}</div>}
        </div>
      </Link>
    )
  }
}
