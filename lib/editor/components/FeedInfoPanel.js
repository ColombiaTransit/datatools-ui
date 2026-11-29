// @flow

import Icon from '../../common/components/Icon'
import React, {Component} from 'react'
import {Tooltip} from 'react-bootstrap'
import {OverlayTrigger} from '../../common/components/BootstrapComponents'
import {Button, ButtonGroup} from '../../common/components/FormControls'

import Dropdown from '../../common/components/Dropdown'
import browserHistory from '../../common/routing/browserHistory'
import * as activeActions from '../actions/active'
import * as mapActions from '../actions/map'
import * as snapshotActions from '../actions/snapshots'
import SelectFileModal from '../../common/components/SelectFileModal.js'
import {getComponentMessages} from '../../common/util/config'
import {isValidZipFile} from '../../common/util/util'
import { GTFS_ICONS } from '../util/ui'
import {componentToText} from '../util/objects'
import {ENTITY} from '../constants'
import type {Props as ContainerProps} from '../containers/ActiveFeedInfoPanel'
import type {Feed, FeedInfo, Project} from '../../types'

import CreateSnapshotModal from './CreateSnapshotModal'

type Props = ContainerProps & {
  displayRoutesShapefile: typeof mapActions.displayRoutesShapefile,
  feedInfo: FeedInfo,
  feedSource: Feed,
  fetchSnapshots: typeof snapshotActions.fetchSnapshots,
  project: Project,
  restoreSnapshot: typeof snapshotActions.restoreSnapshot,
  setActiveEntity: typeof activeActions.setActiveEntity
}

type State = {
  right: number
}

const PANEL_WIDTH = 400

/**
 * This is a hideable menu of shortcut buttons that is displayed within the
 * Editor.
 */
export default class FeedInfoPanel extends Component<Props, State> {
  selectFileModal: {current: null | SelectFileModal} = React.createRef()

  messages = getComponentMessages('FeedInfoPanel')
  snapshotModal: {current: null | {open: () => void}} = React.createRef()
  state = {
    right: 5
  }

  _onAddSelect = (key: string) => {
    this.props.setActiveEntity(this.props.feedSource.id, key, {id: ENTITY.NEW_ID})
  }

  _onDropdownArrowClick = () => this.props.fetchSnapshots(this.props.feedSource)

  _onNavigate = (key: string) => {
    switch (key) {
      case '1':
        return browserHistory.push(`/project/${this.props.project.id}`)
      case '2':
        return browserHistory.push(`/feed/${this.props.feedSource.id}`)
    }
  }

  _onSelectSnapshot = (key: string) => {
    const {editorSnapshots: snapshots} = this.props.feedSource
    const snapshot = snapshots && snapshots.find(s => s.id === key)
    snapshot && this.props.showConfirmModal({
      title: this.messages('restoreSnapshot.title').replace('%key%', key),
      body: this.messages('restoreSnapshot.body'),
      onConfirm: () => {
        this.props.restoreSnapshot(this.props.feedSource, snapshot)
      }
    })
  }

  _onToggleHide = () => {
    const toolbarVisible = this.state.right > 0
    if (toolbarVisible) {
      this.setState({right: 30 - PANEL_WIDTH})
    } else {
      this.setState({right: 5})
    }
  }

  _openSnapshotModal = () => {
    const modal = this.snapshotModal.current
    if (modal) modal.open()
  }

  showUploadFileModal = () => {
    const {displayRoutesShapefile, feedSource} = this.props
    const selectFileModal = this.selectFileModal.current
    if (selectFileModal) {
      selectFileModal.open({
        title: this.messages('uploadShapefile.title'),
        body: this.messages('uploadShapefile.body'),
        onConfirm: (files) => {
          const file = files[0]
          if (isValidZipFile(file)) {
            displayRoutesShapefile(feedSource, file)
            return true
          } else {
            return false
          }
        },
        errorMessage: this.messages('uploadShapefile.error')
      })
    }
  }

  render () {
    const { feedSource, feedInfo } = this.props
    if (!feedInfo) return null
    const panelStyle = {
      position: 'absolute',
      right: this.state.right,
      bottom: 20,
      zIndex: 500,
      width: `${PANEL_WIDTH}px`
    }
    if (!feedInfo || !feedSource) {
      return null
    }
    const toolbarVisible = this.state.right > 0
    const feedName = feedSource && feedSource.name && feedSource.name.length > 10
      ? feedSource.name.substr(0, 10) + '...'
      : feedSource && feedSource.name
        ? feedSource.name
        : this.messages('unnamed')

    return (
      <div>
        <SelectFileModal ref={this.selectFileModal} />
        <div style={panelStyle}>
          <CreateSnapshotModal
            ref={this.snapshotModal}
            feedSource={feedSource}
          />
          <ButtonGroup className='bg-body rounded shadow-sm'>
            {/* Hide toolbar toggle */}
            <OverlayTrigger placement='top' overlay={<Tooltip id='hide-tooltip'>{toolbarVisible ? this.messages('toolbar.hide') : this.messages('toolbar.show')}</Tooltip>}>
              <Button
                data-test-id='FeedInfoPanel-visibility-toggle'
                onClick={this._onToggleHide}
              >
                <Icon type={toolbarVisible ? 'caret-right' : 'caret-left'} />
              </Button>
            </OverlayTrigger>
            {/* Navigation dropdown */}
            <Dropdown
              dropup
              title={<span title={this.messages('editingFeed').replace('%feed%', feedSource && feedSource.name)}>{this.messages('editingFeed').replace('%feed%', feedName)}</span>}
              id='navigation-dropdown'
              onSelect={this._onNavigate}>
              <Dropdown.Item eventKey='1'><Icon type='reply' /> {this.messages('backToProject')}</Dropdown.Item>
              <Dropdown.Item eventKey='2'><Icon type='reply' /> {this.messages('backToFeedSource')}</Dropdown.Item>
            </Dropdown>
            <Button
              onClick={this.showUploadFileModal}>
              <Icon type='upload' />
            </Button>
            {/* Add entity dropdown */}
            <Dropdown
              pullRight dropup
              title={<span><Icon type='plus' /></span>}
              id='add-entity-dropdown'
              label='Add entity'
              onSelect={this._onAddSelect}>
              {GTFS_ICONS.filter(item => !item.flexOnly || (item.flexOnly && feedSource && feedSource.flexUIFeaturesEnabled)).map(c => {
                if (!c.addable) return null
                return (
                  <Dropdown.Item
                    key={c.id}
                    eventKey={c.id}>
                    <Icon type={c.icon} /> {this.messages('add').replace('%id%', componentToText(c.id))}
                  </Dropdown.Item>
                )
              })}
            </Dropdown>
            {/* Snapshot dropdown */}
            {
              <Dropdown
                bsStyle='primary'
                dropup
                id='snapshot-dropdown'
                label='Restore snapshot'
                leading={
                  <OverlayTrigger
                    placement='top'
                    overlay={<Tooltip id='snapshot-tooltip'>{this.messages('takeSnapshot')}</Tooltip>}>
                    <Button
                      bsStyle='primary'
                      data-test-id='take-snapshot-button'
                      onClick={this._openSnapshotModal}>
                      <Icon type='camera' />
                    </Button>
                  </OverlayTrigger>
                }
                menuStyle={{maxHeight: '200px', overflowY: 'auto'}}
                onOpen={this._onDropdownArrowClick}
                onSelect={this._onSelectSnapshot}
                pullRight
              >
                {feedSource &&
                  feedSource.editorSnapshots &&
                  feedSource.editorSnapshots.length > 0
                  ? feedSource.editorSnapshots.map(snapshot => {
                    return (
                      <Dropdown.Item
                        key={snapshot.id}
                        eventKey={snapshot.id}>
                        <Icon type='reply' /> {this.messages('revert').replace('%snapshot%', snapshot.name)}
                      </Dropdown.Item>
                    )
                  })
                  : <Dropdown.Item
                    disabled
                    eventKey={null}>
                    <em>{this.messages('noSnapshot')}</em>
                  </Dropdown.Item>
                }
              </Dropdown>
            }
          </ButtonGroup>
        </div>
      </div>
    )
  }
}
