// @flow

import React from 'react'
import {Button} from './FormControls'

import type {Props as ContainerProps} from '../containers/CurrentStatusMessage'

type Props = ContainerProps & {
  message: ?string,
  sidebarExpanded: boolean
}

type State = {visible: boolean}

export default class StatusMessage extends React.Component<Props, State> {
  state = {
    visible: true
  }

  clear = () => {
    this.setState({
      visible: false
    })
  }

  componentDidUpdate (prevProps: Props) {
    if (prevProps !== this.props && !this.state.visible) {
      this.setState({visible: true})
    }
  }

  render () {
    const { message, sidebarExpanded } = this.props
    const styles = {
      position: 'fixed',
      left: sidebarExpanded ? '140px' : '60px',
      bottom: '0px',
      height: '60px',
      zIndex: 1000
    }

    return (
      <div style={styles}>
        {message && this.state.visible
          ? <Button
            bsStyle='info'
            bsSize='large'
            onClick={this.clear}>
            {message}
          </Button>
          : null
        }
      </div>
    )
  }
}
