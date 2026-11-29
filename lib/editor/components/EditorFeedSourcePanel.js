// @flow

import Icon from '../../common/components/Icon'
import React, {Component} from 'react'
import {Row, ListGroup, Col} from 'react-bootstrap'
import {InterfaceIcon, ListGroupItem} from '../../common/components/BootstrapComponents'
import {ButtonToolbar, Button} from '../../common/components/FormControls'
import {LinkContainer} from 'react-router-bootstrap'
import moment from 'moment'

import * as snapshotActions from '../actions/snapshots.js'
import ConfirmModal from '../../common/components/ConfirmModal'
import ExportPatternsModal from '../../common/components/ExportPatternsModal.js'
import {getComponentMessages, getConfigProperty} from '../../common/util/config'
import CreateSnapshotModal from '../../editor/components/CreateSnapshotModal'
import * as versionActions from '../../manager/actions/versions'
import {isEditingDisabled} from '../../manager/util'
import type {Props as ContainerProps} from '../containers/ActiveEditorFeedSourcePanel'
import type {Feed, Snapshot} from '../../types'
import type {ManagerUserState} from '../../types/reducers'

type Props = ContainerProps & {
  createFeedVersionFromSnapshot: typeof versionActions.createFeedVersionFromSnapshot,
  deleteSnapshot: typeof snapshotActions.deleteSnapshot,
  downloadSnapshot: typeof snapshotActions.downloadSnapshot,
  fetchSnapshots: typeof snapshotActions.fetchSnapshots,
  restoreSnapshot: typeof snapshotActions.restoreSnapshot,
  user: ManagerUserState
}

export default class EditorFeedSourcePanel extends Component<Props> {
  confirmModal: {current: null | ConfirmModal} = React.createRef()
  exportPatternsModal: {current: null | ExportPatternsModal} = React.createRef()

  messages = getComponentMessages('EditorFeedSourcePanel')
  snapshotModal: {current: null | {open: () => void}} = React.createRef()

  componentDidMount () {
    this.props.fetchSnapshots(this.props.feedSource)
  }

  _openModal = () => {
    const modal = this.snapshotModal.current
    if (modal) modal.open()
  }

  _sortBySnapshotTime = (a: Snapshot, b: Snapshot) => b.snapshotTime - a.snapshotTime

  render () {
    const {
      feedSource,
      project,
      user
    } = this.props
    const disabled = !user.permissions || !user.permissions.hasFeedPermission(
      project.organizationId,
      project.id,
      feedSource.id,
      'manage-feed')
    const editDisabled = isEditingDisabled(user, feedSource, project)
    const snapshots = feedSource.editorSnapshots
      ? feedSource.editorSnapshots.sort(this._sortBySnapshotTime)
      : []

    return (
      <Row>
        <CreateSnapshotModal
          feedSource={feedSource}
          ref={this.snapshotModal}
        />
        <ConfirmModal ref={this.confirmModal} />
        <ExportPatternsModal
          createFeedVersionFromSnapshot={this.props.createFeedVersionFromSnapshot}
          feedSource={feedSource}
          ref={this.exportPatternsModal}
        />
        <Col xs={9}>
          {feedSource.editorSnapshots && feedSource.editorSnapshots.length
            ? <div>
              {/* These are the available snapshots */}
              <div className='card datatools-card border-success-subtle'>
                <div className='card-header bg-success-subtle text-success-emphasis'>
                  <h3 className='card-title'>
                    {this.messages('availableSnapshots')}
                  </h3>
                </div>
                <ListGroup className='list-group-flush'>
                  {snapshots.length === 0
                    ? <ListGroupItem>{this.messages('noOtherSnapshots')}</ListGroupItem>
                    : snapshots.map(s => {
                      return (
                        <SnapshotItem
                          disabled={disabled}
                          exportPatternsModal={this.exportPatternsModal}
                          key={s.id}
                          modal={this.confirmModal}
                          snapshot={s}
                          {...this.props} />
                      )
                    })
                  }
                </ListGroup>
              </div>
            </div>
            : <div>
              {this.messages('noSnapshotsExist')}
            </div>
          }
        </Col>
        <Col xs={3}>
          <LinkContainer to={`/feed/${feedSource.id}/edit`}>
            <Button
              block
              disabled={editDisabled}>
              <Icon type='pencil' /> {this.messages('editFeed')}
            </Button>
          </LinkContainer>
          <Button
            block
            bsStyle='primary'
            disabled={editDisabled}
            onClick={this._openModal}
            style={{marginBottom: '20px'}}>
            <Icon type='camera' /> {this.messages('snapshotLatest')}
          </Button>
          <div className='card datatools-card'>
            <div className='card-header'>
              <h3 className='card-title'><Icon type='camera' /> {this.messages('help.title')}</h3>
            </div>
            <div className='card-body'>
              <p>{this.messages('help.body.0')}</p>
              <p>{this.messages('help.body.1')}</p>
            </div>
          </div>
        </Col>
      </Row>
    )
  }
}

export type ItemProps = {
  createFeedVersionFromSnapshot: typeof versionActions.createFeedVersionFromSnapshot,
  deleteSnapshot: typeof snapshotActions.deleteSnapshot,
  disabled: boolean,
  downloadSnapshot: typeof snapshotActions.downloadSnapshot,
  exportPatternsModal: {current: null | ExportPatternsModal},
  feedSource: Feed,
  modal: {current: null | ConfirmModal},
  restoreSnapshot: typeof snapshotActions.restoreSnapshot,
  snapshot: Snapshot
}

class SnapshotItem extends Component<ItemProps> {
  messages = getComponentMessages('SnapshotItem')

  _onClickDownload = () => {
    const {downloadSnapshot, feedSource, snapshot} = this.props
    downloadSnapshot(feedSource, snapshot)
  }

  _onClickExport = () => {
    const exportPatternsModal = this.props.exportPatternsModal.current
    if (exportPatternsModal) exportPatternsModal.open(this.props.snapshot)
  }

  _onDeleteSnapshot = () => {
    const {deleteSnapshot, feedSource, snapshot} = this.props
    const modal = this.props.modal.current
    if (modal) {
      modal.open({
        title: `${this.messages('delete')}`,
        body: this.messages('confirmDelete'),
        onConfirm: () => { deleteSnapshot(feedSource, snapshot) }
      })
    }
  }

  _onRestoreSnapshot = () => {
    const {feedSource, restoreSnapshot, snapshot} = this.props
    const modal = this.props.modal.current
    if (modal) {
      modal.open({
        title: `${this.messages('restore')}`,
        body: this.messages('confirmLoad'),
        onConfirm: () => { restoreSnapshot(feedSource, snapshot) }
      })
    }
  }

  render () {
    const {disabled, snapshot} = this.props
    const dateFormat = getConfigProperty('application.date_format') || ''
    const timeFormat = 'h:mma'
    const formattedTime = moment(snapshot.snapshotTime)
      .format(`${dateFormat}, ${timeFormat}`)
    return (
      <ListGroupItem>
        <div className='d-flex flex-wrap align-items-start gap-2'>
          <div style={{flex: '1 1 12rem', minWidth: 0}}>
            <h4 className='h6 text-truncate mb-1' title={snapshot.name}>{snapshot.name}</h4>
            <p className='small text-body-secondary mb-0' title={formattedTime}>
              <Icon type='clock-o' />{' '}
              {this.messages('created')}{' '}
              {moment(snapshot.snapshotTime).fromNow()}
            </p>
            {snapshot.comment && (
              <p className='small text-break mt-1 mb-0'>
                <Icon type='info' />{' '}
                {snapshot.comment}
              </p>
            )}
          </div>
          <ButtonToolbar className='ms-auto'>
            {/* Restore in Editor button */}
            <Button
              bsSize='small'
              disabled={disabled}
              onClick={this._onRestoreSnapshot}>
              <InterfaceIcon glyph='pencil' />{' '}
              {this.messages('restore')}
            </Button>

            {/* Download button */}
            <Button
              bsSize='small'
              onClick={this._onClickDownload}>
              <InterfaceIcon glyph='download' />{' '}
              {this.messages('download')}
            </Button>

            {/* Publish as Version button */}
            <Button
              bsSize='small'
              data-test-id='publish-snapshot-button'
              disabled={disabled}
              onClick={this._onClickExport}
            >
              <InterfaceIcon glyph='export' />{' '}
              {this.messages('publish')}
            </Button>

            {/* Delete button */}
            <Button
              bsSize='small'
              disabled={disabled}
              onClick={this._onDeleteSnapshot}>
              <span className='text-danger'>
                <Icon type='trash' />{' '}
                {this.messages('delete')}
              </span>
            </Button>
          </ButtonToolbar>
        </div>
      </ListGroupItem>
    )
  }
}
