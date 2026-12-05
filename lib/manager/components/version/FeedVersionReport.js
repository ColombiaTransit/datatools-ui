// @flow

import Icon from '../../../common/components/Icon'
import React, {Component} from 'react'
import {ListGroup} from 'react-bootstrap'
import moment from 'moment'
import numeral from 'numeral'

import EditableTextField from '../../../common/components/EditableTextField'
import {getProfileLink} from '../../../common/util/util'
import TransformationsIndicatorBadge from '../transform/TransformationsIndicatorBadge'

import FeedVersionDetails from './FeedVersionDetails'
import FeedVersionMap from './FeedVersionMap'
import FeedVersionTabs from './FeedVersionTabs'
import VersionButtonToolbar from './VersionButtonToolbar'
import VersionRetrievalBadge from './VersionRetrievalBadge'
import type {Props as FeedVersionViewerProps} from './FeedVersionViewer'

const dateFormat = 'MMM. DD, YYYY'
const timeFormat = 'h:mma'

type Props = FeedVersionViewerProps

type State = {
  isochroneBand: number,
  tab: string
}

export default class FeedVersionReport extends Component<Props, State> {
  // TODO: move tab and isochroneBand to redux store
  state = {
    tab: 'feed',
    isochroneBand: 60 * 60
  }

  componentWillReceiveProps (nextProps: Props) {
    // Reset tab to summary when version changes
    const { version } = this.props
    if (version && nextProps.version && version.id !== nextProps.version.id) {
      this.setState({ tab: 'feed' })
    }
  }

  selectTab = (tab: string) => this.setState({tab})

  _onVersionNameChange = (value: string) => {
    this.props.renameFeedVersion(this.props.version, value)
  }

  _onChangeIsochroneBand = (value: number) => this.setState({isochroneBand: value * 60})

  render () {
    const {
      isPublic,
      version
    } = this.props
    const {
      fileSize,
      fileTimestamp,
      name,
      updated,
      user,
      validationSummary: summary
    } = version
    const versionLastModified = fileTimestamp
      ? moment(fileTimestamp).format(timeFormat + ', ' + dateFormat)
      : 'N/A'
    const userLink = user
      ? <a href={getProfileLink(user)}><strong>{user}</strong></a>
      : '[unknown]'
    const hasNoErrors = summary.loadStatus === 'SUCCESS' && summary.errorCount === 0
    return (
      <article className='card datatools-card' aria-label='Feed version report'>
        <header className='card-header'>
          <div className='d-flex flex-wrap align-items-center gap-2'>
            <h4 className='d-flex align-items-center gap-2 mb-0' style={{flex: '1 1 16rem', minWidth: 0}}>
              {/* Name Display / Editor */}
              {hasNoErrors
                ? (
                  <Icon
                    className='text-success'
                    title='Feed loaded successfully, and is error-free!'
                    type='check'
                  />
                ) : summary.errorCount > 0 ? (
                  <Icon
                    className='text-warning'
                    title='Feed loaded successfully, but has errors.'
                    type='exclamation-triangle'
                  />
                ) : (
                  <Icon
                    className='text-danger'
                    title='Feed did not load successfully, something has gone wrong!'
                    type='times'
                  />
                )
              }

              {isPublic
                ? <span className='text-truncate' title={name}>{name}</span>
                : <EditableTextField
                  inline
                  value={name}
                  truncate
                  rejectEmptyValue
                  disabled={isPublic}
                  onChange={this._onVersionNameChange} />
              }
            </h4>
            <div className='ms-auto'>
              <VersionButtonToolbar size='small' versionSummary={version} {...this.props} />
            </div>
          </div>
          <small className='d-block mt-1'>
            <VersionRetrievalBadge version={version} />
            <TransformationsIndicatorBadge version={version} />
            {' '}
            <span title={moment(updated).format(dateFormat + ', ' + timeFormat)}>
              Version published {moment(updated).fromNow()}
            </span>
            {' '}
            by {userLink}
          </small>
        </header>
        <ListGroup className='list-group-flush'>
          <FeedVersionMap
            {...this.props}
            isochroneBand={this.state.isochroneBand}
            tab={this.state.tab} />
          <FeedVersionDetails
            {...this.props}
            tab={this.state.tab} />
          <FeedVersionTabs
            {...this.props}
            isochroneBand={this.state.isochroneBand}
            onChangeIsochroneBand={this._onChangeIsochroneBand}
            selectTab={this.selectTab}
            tab={this.state.tab} />
        </ListGroup>
        <footer className='card-footer'>
          <span>
            <Icon type='file-archive-o' />
            {' '}
            {numeral(fileSize || 0).format('0 b')} zip file last modified at {versionLastModified}
          </span>
        </footer>
      </article>
    )
  }
}
