// @flow

import type { AppAuth } from '../../common/auth/AppAuth'
import Icon from '../../common/components/Icon'
import React, { Component } from 'react'
import {Container as Grid, Row, Col} from 'react-bootstrap'
import {InterfaceIcon} from '../../common/components/BootstrapComponents'
import {Button, ButtonToolbar} from '../../common/components/FormControls'
import { LinkContainer } from 'react-router-bootstrap'

import * as userActions from '../../manager/actions/user'
import type { Props as ContainerProps } from '../containers/ActivePublicHeader'
import { AUTH0_DISABLED } from '../../common/constants'

type Props = ContainerProps & {
  auth0: AppAuth,
  logout: typeof userActions.logout,
  title: string,
  userPicture: ?string,
  username: ?string
}

export default class PublicHeader extends Component<Props> {
  _onLogoutClick = () => {
    this.props.logout(this.props.auth0)
  }

  render () {
    const {auth0, username, userPicture} = this.props
    return (
      <Grid>
        <Row style={{marginBottom: 20, marginTop: 40}}>
          {/* Button Column */}
          <Col xs={12} style={{paddingTop: 2}}>
            <ButtonToolbar className='float-end'>
              {/* TODO: Add Language Selector */}
              {/* "Log In" Button or User Dropdown */}
              {username
                ? (
                  <LinkContainer to='/home'>
                    <Button>
                      <span>
                        {userPicture
                          ? <img alt='User' height={20} width={20} src={userPicture} />
                          : <Icon type='user' />}{' '}
                        My dashboard
                      </span>
                    </Button>
                  </LinkContainer>
                )
                : (
                  <LinkContainer to='/login'>
                    <Button
                      bsStyle='link'
                      data-test-id='header-log-in-button'
                    >
                      <InterfaceIcon glyph='log-in' /> Log in
                    </Button>
                  </LinkContainer>
                )
              }
              {/* "Log out" Button (unless auth is disabled) */}
              {username && (!AUTH0_DISABLED || auth0.mode === 'oidc') && (
                <Button bsStyle='link' onClick={this._onLogoutClick}>
                  <Icon type='sign-out' /> Log out
                </Button>
              )}
            </ButtonToolbar>
          </Col>
        </Row>
      </Grid>
    )
  }
}
