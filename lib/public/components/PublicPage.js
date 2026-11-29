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
  confirmModal: {current: ?ConfirmModal} = React.createRef()
  selectFileModal: {current: ?SelectFileModal} = React.createRef()

  showConfirmModal (props: any) {
    this.confirmModal.current?.open(props)
  }

  showSelectFileModal (props: any) {
    this.selectFileModal.current?.open(props)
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
