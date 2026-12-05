// @flow

import Icon from '../../../common/components/Icon'
import React, {Component} from 'react'
import {Row, Col} from 'react-bootstrap'
import {InterfaceIcon} from '../../../common/components/BootstrapComponents'
import {ButtonGroup, ButtonToolbar, Button} from '../../../common/components/FormControls'
import {LinkContainer} from 'react-router-bootstrap'

import browserHistory from '../../../common/routing/browserHistory'
import * as feedsActions from '../../actions/feeds'
import * as notesActions from '../../actions/notes'
import * as versionsActions from '../../actions/versions'
import Dropdown from '../../../common/components/Dropdown'
import OptionButton from '../../../common/components/OptionButton'
import SelectFileModal from '../../../common/components/SelectFileModal'
import {getComponentMessages, isModuleEnabled} from '../../../common/util/config'
import {isValidZipFile} from '../../../common/util/util'
import * as snapshotActions from '../../../editor/actions/snapshots'
import * as gtfsPlusActions from '../../../gtfsplus/actions/gtfsplus'
import * as deploymentActions from '../../../manager/actions/deployments'
import DeploymentPreviewButton from '../deployment/DeploymentPreviewButton'
import type {Props as ContainerProps} from '../../containers/ActiveFeedVersionNavigator'
import type {FeedVersion, FeedVersionSummary, GtfsPlusValidation, Note} from '../../../types'
import type {GtfsState, ManagerUserState} from '../../../types/reducers'

import FeedVersionViewer from './FeedVersionViewer'
import VersionComparisonDropdown from './VersionComparisonDropdown'
import VersionSelectorDropdown from './VersionSelectorDropdown'

type Props = ContainerProps & {
  comparedVersion?: FeedVersion,
  createDeploymentFromFeedSource: typeof deploymentActions.createDeploymentFromFeedSource,
  deleteFeedVersion: typeof versionsActions.deleteFeedVersion,
  downloadFeedViaToken: typeof versionsActions.downloadFeedViaToken,
  downloadGtfsPlusFeed: typeof gtfsPlusActions.downloadGtfsPlusFeed,
  exportVersionShapes: typeof versionsActions.exportVersionShapes,
  feedVersionIndex: number,
  fetchGTFSEntities: typeof versionsActions.fetchGTFSEntities,
  fetchNotesForFeedVersion: typeof notesActions.fetchNotesForFeedVersion,
  fetchValidationErrors: typeof versionsActions.fetchValidationErrors,
  gtfs: GtfsState,
  gtfsPlusValidation: GtfsPlusValidation,
  hasVersions: boolean,
  loadFeedVersionForEditing: typeof snapshotActions.loadFeedVersionForEditing,
  mergeVersions: typeof versionsActions.mergeVersions,
  postNoteForFeedVersion: typeof notesActions.postNoteForFeedVersion,
  publishFeedVersion: typeof versionsActions.publishFeedVersion,
  renameFeedVersion: typeof versionsActions.renameFeedVersion,
  runFetchFeed: typeof feedsActions.runFetchFeed,
  setVersionIndex: typeof versionsActions.setVersionIndex,
  sortedVersions: Array<FeedVersion>,
  uploadFeed: typeof versionsActions.uploadFeed,
  user: ManagerUserState,
  version: FeedVersion,
  versionIndexDoesNotExist: boolean,
  versionSection: ?string,
  versionSummaries: Array<FeedVersionSummary>,
}

type State = {
  listView: boolean
}

export default class FeedVersionNavigator extends Component<Props, State> {
  uploadModal: {current: null | SelectFileModal} = React.createRef()

  messages = getComponentMessages('FeedVersionNavigator')
  state = {
    listView: false
  }

  componentDidMount () {
    const {feedSource, feedVersionIndex, setVersionIndex} = this.props
    const hasIndex = typeof feedVersionIndex !== 'undefined'
    // Set version index on mount if index is available.
    if (hasIndex) setVersionIndex(feedSource, feedVersionIndex, false)
  }

  componentDidUpdate (prevProps: Props) {
    if (prevProps === this.props) return
    const {feedSource, feedVersionIndex} = this.props
    const indexChanged = feedVersionIndex !== prevProps.feedVersionIndex
    const hasVersions = feedSource && feedSource.feedVersions
    if (indexChanged && hasVersions) {
      // If index changes, update.
      this.props.setVersionIndex(feedSource, feedVersionIndex, false)
    }
    if (this.props.versionIndexDoesNotExist) {
      console.warn(`Version index ${this.props.feedVersionIndex} is invalid.`)
      browserHistory.push(`/feed/${this.props.feedSource.id}`)
    }
  }

  _openUploadModal = () => {
    const uploadModal = this.uploadModal.current
    if (uploadModal) uploadModal.open()
  }

  _onCreateNewVersion = (key: string) => {
    const {createDeploymentFromFeedSource, feedSource, runFetchFeed} = this.props
    switch (key) {
      case 'fetch':
        return runFetchFeed(feedSource)
      case 'upload':
        return this._openUploadModal()
      case 'deploy':
        return createDeploymentFromFeedSource(feedSource)
      case 'public':
        return browserHistory.push(`/public/feed/${feedSource.id}`)
      case 'snapshot':
        return browserHistory.push(`/feed/${feedSource.id}/snapshots`)
    }
  }

  _createDeployment = () => this.props.createDeploymentFromFeedSource(this.props.feedSource)

  _decrementVersion = () => this.props.setVersionIndex(this.props.feedSource, this.props.feedVersionIndex - 1)

  _incrementVersion = () => this.props.setVersionIndex(this.props.feedSource, this.props.feedVersionIndex + 1)

  _onChangeListView = (listView: boolean) => this.setState({listView})

  _onConfirmUpload = (files: Array<File>) => {
    const {feedSource, uploadFeed} = this.props
    if (isValidZipFile(files[0])) {
      uploadFeed(feedSource, files[0])
      return true
    } else {
      return false
    }
  }

  _onVersionNotePosted = (note: Note) => {
    this.props.postNoteForFeedVersion(this.props.version, note)
  }

  _onVersionNotesRequested = () => {
    this.props.fetchNotesForFeedVersion(this.props.version)
  }

  _onSelectVersion = (index: number) => {
    if (index !== this.props.feedVersionIndex) {
      this.props.setVersionIndex(this.props.feedSource, index)
    }
  }

  render () {
    const versionTitleStyle = {
      fontSize: '24px',
      fontWeight: 'bold'
    }
    const {
      comparedVersion,
      deleteDisabled,
      deleteFeedVersion,
      disabled,
      downloadFeedViaToken,
      editDisabled,
      exportVersionShapes,
      feedSource,
      feedVersionIndex,
      fetchGTFSEntities,
      fetchValidationErrors,
      gtfs,
      hasVersions,
      isPublic,
      loadFeedVersionForEditing,
      project,
      publishFeedVersion,
      renameFeedVersion,
      sortedVersions,
      user,
      version,
      versionSection,
      versionSummaries
    } = this.props
    // Grab the feed-source-specific deployment that is both actively deployed
    // and contains the selected version's GTFS.
    const deploymentForVersion =
      version &&
      feedSource.deployments &&
      feedSource.deployments.find(d =>
        d.deployedTo &&
        d.feedVersions.findIndex(v => v && version && v.id === version.id) !== -1
      )
    const dropdownTitle = `${this.messages('version')} ${feedVersionIndex} ${this.messages('of')} ${versionSummaries.length}`

    return (
      <div>
        <SelectFileModal ref={this.uploadModal}
          title={this.messages('uploadFeed')}
          body={this.messages('selectFeed')}
          onConfirm={this._onConfirmUpload}
          errorMessage={this.messages('zipWarning')} />
        <Row style={{marginBottom: '20px'}}>
          {/* Version Navigation Widget and Name Editor */}
          <Col xs={12} style={versionTitleStyle}>
            <ButtonToolbar className='align-items-center gap-2'>
              <ButtonGroup bsSize='small'>
                <OptionButton
                  active={!this.state.listView}
                  value={false}
                  onClick={this._onChangeListView}>
                  <Icon type='square' />
                </OptionButton>
                <OptionButton
                  active={this.state.listView}
                  value={!false}
                  onClick={this._onChangeListView}>
                  <Icon type='list' />
                </OptionButton>
              </ButtonGroup>
              {this.state.listView
                ? null
                : <ButtonGroup bsSize='small'> {/* Version Navigation/Selection Widget */}
                  {/* Previous Version Button */}
                  <Button
                    data-test-id='decrement-feed-version-button'
                    disabled={!hasVersions || !versionSummaries[feedVersionIndex - 2]}
                    href='#'
                    onClick={this._decrementVersion}>
                    <InterfaceIcon glyph='arrow-left' />
                  </Button>

                  {/* Version Selector Dropdown */}
                  {versionSummaries.length > 0 &&
                    <VersionSelectorDropdown
                      dropdownProps={{
                        bsSize: 'small',
                        id: 'versionSelector',
                        onSelect: this._onSelectVersion
                      }}
                      header={this.messages('selectVersion')}
                      title={dropdownTitle}
                      version={version}
                      versions={versionSummaries}
                    />
                  }
                  {/* Next Version Button */}
                  <Button href='#'
                    disabled={!hasVersions || !versionSummaries[feedVersionIndex]}
                    onClick={this._incrementVersion}>
                    <InterfaceIcon glyph='arrow-right' />
                  </Button>
                </ButtonGroup>
              }

              <ButtonToolbar className='ms-auto justify-content-end gap-2'>
                {versionSummaries &&
                  <VersionComparisonDropdown
                    comparedVersion={comparedVersion}
                    feedSource={feedSource}
                    version={version}
                    versionSummaries={versionSummaries}
                  />
                }
                <ButtonGroup bsSize='small'>
                  {isModuleEnabled('deployment') && deploymentForVersion
                    ? <DeploymentPreviewButton
                      deployment={deploymentForVersion}
                      project={project}>
                      View deployment {version && version.id}
                    </DeploymentPreviewButton>
                    : null
                  }
                  {isModuleEnabled('deployment') && !isPublic
                    ? <Button
                      // Disable deployment if not permitted or no version exists
                      data-test-id='deploy-feed-version-button'
                      disabled={disabled || !hasVersions}
                      onClick={this._createDeployment}>
                      <Icon type='globe' /> {this.messages('deployFeed')}
                    </Button>
                    : null
                  }
                  {isModuleEnabled('editor') && !isPublic
                    ? <LinkContainer to={`/feed/${feedSource.id}/edit`}>
                      <Button
                        data-test-id='edit-feed-version-button'
                        disabled={editDisabled}>
                        <InterfaceIcon glyph='pencil' /> {this.messages('editFeed')}
                      </Button>
                    </LinkContainer>
                    : null
                  }
                </ButtonGroup>
                {!isPublic
                  ? <Dropdown
                    bsSize='small'
                    bsStyle='success'
                    disabled={disabled}
                    title={
                      <span>
                        <Icon type='plus' /> {this.messages('newVersion')}
                      </span>
                    }
                    id='bg-nested-dropdown'
                    onSelect={this._onCreateNewVersion}
                    pullRight>
                    <Dropdown.Item
                      data-test-id='fetch-feed-button'
                      disabled={disabled || !feedSource.url}
                      eventKey='fetch'
                    >
                      <InterfaceIcon glyph='refresh' /> {this.messages('fetch')}
                    </Dropdown.Item>
                    <Dropdown.Item
                      data-test-id='upload-feed-button'
                      disabled={disabled}
                      eventKey='upload'
                    >
                      <InterfaceIcon glyph='upload' /> {this.messages('upload')}
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item
                      disabled={disabled ||
                        !feedSource.editorSnapshots ||
                        feedSource.editorSnapshots.length === 0
                      }
                      eventKey='snapshot'>
                      <InterfaceIcon glyph='camera' /> {this.messages('fromSnapshot')}
                    </Dropdown.Item>
                  </Dropdown>
                  : null
                }
              </ButtonToolbar>
            </ButtonToolbar>
          </Col>
        </Row>
        <Row>
          <Col xs={12}>
            <FeedVersionViewer
              comparedVersion={comparedVersion}
              deleteDisabled={deleteDisabled}
              deleteFeedVersion={deleteFeedVersion}
              downloadFeedViaToken={downloadFeedViaToken}
              downloadGtfsPlusFeed={this.props.downloadGtfsPlusFeed}
              editDisabled={editDisabled}
              exportVersionShapes={exportVersionShapes}
              feedSource={feedSource}
              feedVersionIndex={feedVersionIndex}
              fetchGTFSEntities={fetchGTFSEntities}
              fetchValidationErrors={fetchValidationErrors}
              gtfs={gtfs}
              gtfsPlusValidation={this.props.gtfsPlusValidation}
              hasVersions={hasVersions}
              isPublic={isPublic}
              listView={this.state.listView}
              loadFeedVersionForEditing={loadFeedVersionForEditing}
              mergeVersions={this.props.mergeVersions}
              newNotePosted={this._onVersionNotePosted}
              notesRequested={this._onVersionNotesRequested}
              project={project}
              publishFeedVersion={publishFeedVersion}
              renameFeedVersion={renameFeedVersion}
              user={user}
              version={this.props.version}
              versionSection={versionSection || null}
              versions={sortedVersions}
            />
          </Col>
        </Row>
      </div>
    )
  }
}
