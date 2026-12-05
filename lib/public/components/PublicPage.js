// @flow

import React, {Component, type Node} from 'react'

import CurrentStatusMessage from '../../common/containers/CurrentStatusMessage'
import ConfirmModal from '../../common/components/ConfirmModal'
import SelectFileModal from '../../common/components/SelectFileModal'
import Title from '../../common/components/Title'
import ActivePublicHeader from '../containers/ActivePublicHeader'

type Props = {
  children?: Node
}

export default class PublicPage extends Component<Props> {
  confirmModal: {current: null | ConfirmModal} = React.createRef()
  selectFileModal: {current: null | SelectFileModal} = React.createRef()

  showConfirmModal (props: any) {
    const confirmModal = this.confirmModal.current
    if (confirmModal) confirmModal.open(props)
  }

  showSelectFileModal (props: any) {
    const selectFileModal = this.selectFileModal.current
    if (selectFileModal) selectFileModal.open(props)
  }

  render () {
    return (
      <div>
        <Title />
        <ActivePublicHeader />
        {this.props.children}
        <CurrentStatusMessage />
        <ConfirmModal ref={this.confirmModal} />
        <SelectFileModal ref={this.selectFileModal} />
      </div>
    )
  }
}
