// @flow

import React, { Component } from 'react'
import {Button, ButtonToolbar} from './FormControls'
import { LinkContainer } from 'react-router-bootstrap'
import Icon from './Icon'

import { AUTH0_DISABLED } from '../constants'
import { getComponentMessages } from '../../common/util/config'
import type { ManagerUserState } from '../../types/reducers'

type Props = {
  logout: () => any,
  user: ManagerUserState
}

/**
 *  A common component containing buttons for standard user actions: "My
 *  Account", "Site Admin", and "Logout"
 */
export default class UserButtons extends Component<Props> {
  messages = getComponentMessages('UserButtons')

  render () {
    const { logout, user } = this.props
    const buttonClassName = 'd-inline-flex align-items-center gap-1 lh-sm'
    const isSiteAdmin = user.permissions && user.permissions.isApplicationAdmin() &&
      user.permissions.canAdministerAnOrganization()
    return (
      <ButtonToolbar className='align-items-stretch gap-2'>
        <LinkContainer to='/settings/profile'>
          <Button bsSize='small' className={buttonClassName}>
            <Icon aria-hidden='true' type='user' />{this.messages('myAccount')}
          </Button>
        </LinkContainer>
        {isSiteAdmin && (
          <LinkContainer to='/admin/users'>
            <Button
              bsSize='small'
              className={buttonClassName}
            >
              <Icon aria-hidden='true' type='cog' />{this.messages('admin')}
            </Button>
          </LinkContainer>
        )}
        {/* "Log out" Button (unless auth is disabled) */}
        {(!AUTH0_DISABLED || user.oidcAuthenticated) && (
          <Button
            bsSize='small'
            bsStyle='primary'
            onClick={logout}
            className={buttonClassName}>
            <Icon aria-hidden='true' type='sign-out' />{this.messages('logout')}
          </Button>
        )}
      </ButtonToolbar>
    )
  }
}
