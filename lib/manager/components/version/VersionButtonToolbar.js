// @flow

import Icon from '../../../common/components/Icon'
import React, {Component} from 'react'
import {InterfaceIcon} from '../../../common/components/BootstrapComponents'
import {Button, ButtonGroup} from '../../../common/components/FormControls'

import ConfirmModal from '../../../common/components/ConfirmModal'
import Dropdown from '../../../common/components/Dropdown'
import {getComponentMessages, isModuleEnabled} from '../../../common/util/config'
import type {FeedVersionSummary, ShapefileExportType} from '../../../types'

import type {ListProps} from './FeedVersionViewer'

type ToolbarProps = ListProps & {
  size: string,
  versionSummary: FeedVersionSummary
}

export default class VersionButtonToolbar extends Component<ToolbarProps> {
  confirm: {current: null | ConfirmModal} = React.createRef()

  messages = getComponentMessages('VersionButtonToolbar')

  _onClickDownload = () => {
    const { downloadFeedViaToken, isPublic, versionSummary } = this.props
    downloadFeedViaToken(versionSummary.id, isPublic)
  }

  _onClickLoadIntoEditor = (evt: SyntheticMouseEvent<HTMLInputElement>) => {
    const {loadFeedVersionForEditing, versionSummary} = this.props

    const {id: feedVersionId, feedSourceId} = versionSummary
    const confirm = this.confirm.current
    if (confirm) {
      confirm.open({
        title: this.messages('load'),
        body: this.messages('confirmLoad'),
        onConfirm: () =>
          loadFeedVersionForEditing({feedSourceId, feedVersionId})
      })
    }
  }

  _onClickDeleteVersion = (evt: SyntheticMouseEvent<HTMLInputElement>) => {
    const {deleteFeedVersion, versionSummary} = this.props
    const confirm = this.confirm.current
    if (confirm) {
      confirm.open({
        title: `${this.messages('delete')} ${this.messages('version')}`,
        body: this.messages('confirmDelete'),
        onConfirm: () => deleteFeedVersion(versionSummary)
      })
    }
  }

  _onDownloadShapes = (type: ShapefileExportType) => {
    const { exportVersionShapes, versionSummary } = this.props
    exportVersionShapes(versionSummary.id, type)
  }

  render () {
    const {
      deleteDisabled,
      deleteFeedVersion,
      editDisabled,
      hasVersions,
      isPublic,
      size,
      versionSummary
    } = this.props
    return (
      <div style={{display: 'inline'}}>
        <ConfirmModal ref={this.confirm} />
        <ButtonGroup className='float-end'>

          {/* "Download Feed" Button */}
          <Button
            bsSize={size}
            data-test-id='download-feed-version-button'
            disabled={!hasVersions}
            onClick={this._onClickDownload}>
            <InterfaceIcon glyph='download' />
            <span className='d-none d-md-inline'> {this.messages('download')}</span>
            <span className='d-none d-lg-inline'> {this.messages('version')}</span>
          </Button>
          <Dropdown
            bsSize={size}
            id={`shp-export-${versionSummary.id}`}
            title={
              <span>
                <Icon type='file-zip-o' />
                <span className='d-none d-md-inline'> Export (.shp)</span>
              </span>
            }
            onSelect={this._onDownloadShapes}>
            <Dropdown.Item eventKey='STOPS'><Icon type='map-marker' /> Stops</Dropdown.Item>
            <Dropdown.Item eventKey='ROUTES'><Icon type='ellipsis-h' /> Routes</Dropdown.Item>
          </Dropdown>
          {/* "Load for Editing" Button */}
          {isModuleEnabled('editor') && !isPublic
            ? <Button
              bsSize={size}
              disabled={editDisabled || !hasVersions}
              onClick={this._onClickLoadIntoEditor}>
              <InterfaceIcon glyph='pencil' />
              <span className='d-none d-md-inline'> {this.messages('load')}</span>
              <span className='d-none d-lg-inline'> {this.messages('version')}</span>
            </Button>
            : null
          }

          {/* "Delete Version" Button */}
          {!isPublic
            ? <Button
              bsSize={size}
              data-test-id='delete-feed-version-button'
              disabled={deleteDisabled || !hasVersions || typeof deleteFeedVersion === 'undefined'}
              onClick={this._onClickDeleteVersion}>
              <span className='text-danger'>
                <Icon type='trash' />
                <span className='d-none d-md-inline'> {this.messages('delete')}</span>
                <span className='d-none d-lg-inline'> {this.messages('version')}</span>
              </span>
            </Button>
            : null
          }
        </ButtonGroup>
      </div>
    )
  }
}
