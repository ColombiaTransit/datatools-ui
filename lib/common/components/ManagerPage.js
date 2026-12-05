// @flow

import * as React from 'react'

import { getComponentMessages, getConfigProperty, isModuleEnabled } from '../../common/util/config'
import CurrentStatusMessage from '../containers/CurrentStatusMessage'
import CurrentStatusModal from '../containers/CurrentStatusModal'
import ActiveSidebar from '../containers/ActiveSidebar'
import ActiveSidebarNavItem from '../containers/ActiveSidebarNavItem'
import PageContent from '../containers/PageContent'

import ConfirmModal from './ConfirmModal'
import InfoModal from './InfoModal'
import SelectFileModal from './SelectFileModal'
import Title from './Title'

type Props = {
  children?: React.Node,
  itemToLock?: string,
  title?: string
}

export default class ManagerPage extends React.Component<Props> {
  confirmModal: {current: null | ConfirmModal} = React.createRef()
  infoModal: {current: null | InfoModal} = React.createRef()
  selectFileModal: {current: null | SelectFileModal} = React.createRef()

  messages = getComponentMessages('ManagerPage')

  showInfoModal (props: any) {
    const infoModal = this.infoModal.current
    if (infoModal) infoModal.open(props)
  }

  showConfirmModal (props: any) {
    const confirmModal = this.confirmModal.current
    if (confirmModal) confirmModal.open(props)
  }

  showSelectFileModal (props: any) {
    const selectFileModal = this.selectFileModal.current
    if (selectFileModal) selectFileModal.open(props)
  }

  isActive (path: string) {
    return window.location.pathname.split('/')[1] === path
  }

  render () {
    const {itemToLock, title} = this.props
    const homeIsActive = this.isActive('home') || this.isActive('feed') || this.isActive('project')
    const changelogUrl: ?string = getConfigProperty('application.changelog_url')
    const docsUrl: ?string = getConfigProperty('application.docs_url')
    const supportEmail: ?string = getConfigProperty('application.support_email')
    return (
      <div>
        <Title subTitle={title} />
        <CurrentStatusMessage />
        <ConfirmModal ref={this.confirmModal} />
        <InfoModal ref={this.infoModal} />
        <SelectFileModal ref={this.selectFileModal} />
        <CurrentStatusModal itemToLock={itemToLock} />
        <ActiveSidebar>
          <ActiveSidebarNavItem
            icon='home'
            label={this.messages('home')}
            link={`/home`}
            active={homeIsActive} />
          {isModuleEnabled('alerts')
            ? <ActiveSidebarNavItem
              icon='exclamation-circle'
              label={this.messages('alerts')}
              link={`/alerts`}
              active={this.isActive('alerts')} />
            : null
          }
        </ActiveSidebar>
        <PageContent>
          <div className='d-flex flex-column min-vh-100'>
            <div className='flex-grow-1 position-relative' style={{padding: '20px'}}>
              {this.props.children}
            </div>

            <footer className='manager-footer bg-body-tertiary border-top px-3 py-3'>
              <ul className='d-flex flex-wrap align-items-center justify-content-center column-gap-3 row-gap-1 list-unstyled small text-body-secondary mb-0'>
                {changelogUrl && <li><a href={changelogUrl}>{this.messages('changelog')}</a></li>}
                {docsUrl && <li><a href={docsUrl}>{this.messages('guide')}</a></li>}
                {supportEmail && <li><a href={`mailto:${supportEmail}`}>{this.messages('contact')}</a></li>}
                <li>
                  <span title={this.messages('copyright')}>&copy;</span>{' '}
                  <a href='https://www.ibigroup.com'>IBI Group</a>
                </li>
              </ul>
            </footer>
          </div>
        </PageContent>

      </div>
    )
  }
}
