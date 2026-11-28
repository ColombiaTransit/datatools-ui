// @flow

import React, {Component} from 'react'
import {Row, Col} from 'react-bootstrap'
import {Badge} from '../../common/components/BootstrapComponents'

import {getComponentMessages} from '../../common/util/config'
import Icon from '../../common/components/Icon'
import UserButtons from '../../common/components/UserButtons'
import type {ManagerUserState} from '../../types/reducers'

type Props = {
  logout: () => void,
  user: ManagerUserState
}

export default class UserAccountInfoPanel extends Component<Props, {failedPicture: ?string}> {
  state = {failedPicture: null}

  messages = getComponentMessages('UserAccountInfoPanel')

  render () {
    const {
      user,
      logout
    } = this.props
    const {profile, permissions} = user
    if (!profile || !permissions) {
      console.warn('Cannot find user profile/permissions in app state', user)
      return null
    }
    return (
      <div className='card datatools-card'>
        <div className='card-body'>
          <Row>
            <Col xs={4}>
              {profile.picture && profile.picture !== this.state.failedPicture
                ? <img
                  alt={this.messages('profile')}
                  className='img-fluid rounded-circle w-100'
                  onError={() => this.setState({failedPicture: profile.picture})}
                  src={profile.picture} />
                : <span className='d-inline-flex p-3 bg-body-secondary rounded-circle text-secondary' aria-hidden='true'>
                  <Icon size='lg' type='user' />
                </span>}
            </Col>
            <Col md={8}>
              <h4 style={{marginTop: 0, marginBottom: 15}}>
                {this.messages('hello')} {profile.nickname}.
              </h4>
              <div className='text-muted'>{profile.email}</div>
              <div>
                <Badge className='text-bg-secondary'>
                  {permissions.isApplicationAdmin()
                    ? this.messages('roles.applicationAdmin')
                    : permissions.canAdministerAnOrganization()
                      ? this.messages('roles.organizationAdmin')
                      : this.messages('roles.standardUser')
                  }
                </Badge>
                {/* TODO: fetch organization for user and show badge here */}
                {' '}
                {/* userOrganization &&
                <Badge className='text-muted'>
                  user.permissions.getOrganizationId()
                </Badge>
              */}
              </div>
            </Col>
          </Row>
          <Row style={{marginTop: '10px'}}>
            <Col xs={12}>
              <UserButtons user={user} logout={logout} />
            </Col>
          </Row>
        </div>
      </div>
    )
  }
}
