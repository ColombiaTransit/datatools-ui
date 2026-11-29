// @flow

import React, {Component} from 'react'
import {Button} from './FormControls'

import Modal from './Modal'
import {getComponentMessages} from '../../common/util/config'
import * as statusActions from '../../manager/actions/status'
import * as editorActions from '../../editor/actions/editor'
import type {Props as ContainerProps} from '../containers/CurrentStatusModal'
import type {ModalStatus} from '../../types/reducers'

type Props = ContainerProps & ModalStatus & {
  clearStatusModal: typeof statusActions.clearStatusModal,
  itemToLock?: string,
  removeEditorLock: typeof editorActions.removeEditorLock
}

type State = ModalStatus & {
  disabled?: boolean,
  showModal: boolean
}

export default class StatusModal extends Component<Props, State> {
  messages = getComponentMessages('StatusModal')

  state: State = {
    action: '',
    body: '',
    detail: '',
    showModal: false,
    title: ''
  }

  componentDidUpdate (prevProps: Props) {
    if (prevProps !== this.props && this.props.title) {
      this.open(this.props)
    }
  }

  close = () => {
    this.setState({showModal: false})
    this.props.clearStatusModal()
    // Slightly delay clearing out the previous state, so that the text does not
    // disappear before the modal fades out.
    window.setTimeout(() => {
      this.setState({
        body: '',
        detail: '',
        title: ''
      })
    }, 500)
  }

  _handleReLock = () => {
    // Close modal before executing actions.
    this.close()
    const { itemToLock, removeEditorLock } = this.props
    if (itemToLock) {
      removeEditorLock(itemToLock, null, true)
        .then((success) => {
          if (!success) {
            this.setState({
              body: this.state.body + '\n\n' +
                this.messages('relockingFailed.body'),
              disabled: true,
              title: this.messages('relockingFailed.title')
            })
          }
        }, console.log)
    }
  }

  _handleReload = () => window.location.reload()

  _onLoginClick = () => {
    this.props.auth0.loginWithRedirect({
      appState: {
        returnTo: window.location.pathname + window.location.search + window.location.hash
      }
    })
  }

  open (props: Props) {
    const {action, body, detail, title} = props
    this.setState({action, body, detail, showModal: true, title})
  }

  ok () {
    this.close()
  }

  _renderAction = (action: ?string, disabled: ?boolean) => {
    switch (action) {
      case 'LOG_IN':
        return <Button
          bsStyle='primary'
          disabled={disabled}
          onClick={this._onLoginClick}>
          {this.messages('login')}
        </Button>
      case 'RE_LOCK':
        return <Button
          bsStyle='danger'
          disabled={disabled}
          onClick={this._handleReLock}>
          {this.messages('relock')}
        </Button>
      case 'RELOAD':
        return <Button
          bsStyle='success'
          disabled={disabled}
          onClick={this._handleReload}>
          {this.messages('reload')}
        </Button>
      default:
        return null
    }
  }

  render () {
    const {Body, Footer, Header, Title} = Modal
    const {title, body, action, detail, disabled} = this.state
    return (
      <Modal
        show={this.state.showModal}
        onHide={this.close}>
        <Header>
          <Title>{title}</Title>
        </Header>
        <Body>
          <p style={{whiteSpace: 'pre-wrap'}}>{body}</p>
          <small style={{whiteSpace: 'pre-wrap'}}>{detail}</small>
        </Body>
        <Footer>
          {this._renderAction(action, disabled)}
          <Button
            data-test-id='status-modal-close-button'
            onClick={this.close}
          >
            {this.messages('close')}
          </Button>
        </Footer>
      </Modal>
    )
  }
}
