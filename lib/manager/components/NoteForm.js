// @flow

import Icon from '../../common/components/Icon'
import React, {Component} from 'react'
import {Col} from 'react-bootstrap'
import {Button, Checkbox, FormControl} from '../../common/components/FormControls'

import {getComponentMessages} from '../../common/util/config'
import { getProfileLink } from '../../common/util/util'
import type {Feed} from '../../types'
import type {ManagerUserState} from '../../types/reducers'

type Props = {
  feedSource: Feed,
  newNotePosted: ({body: string}) => void,
  stacked?: boolean,
  user: ManagerUserState
}

type State = {
  adminOnly: boolean,
  body: string
}

const DEFAULT_STATE = {
  adminOnly: false,
  body: ''
}

/**
 * This component shows a form that allows a user to submit a note for either a
 * feed source or feed version.
 */
export default class NoteForm extends Component<Props, State> {
  messages = getComponentMessages('NoteForm')
  state = DEFAULT_STATE

  _onChange = ({target}: {target: HTMLInputElement}) => {
    const value = target.type === 'checkbox' ? target.checked : target.value
    this.setState({[target.name]: value})
  }

  _onClickPublish = () => {
    this.props.newNotePosted(this.state)
    this.setState(DEFAULT_STATE)
  }

  render () {
    const {
      feedSource,
      stacked,
      user
    } = this.props
    const {adminOnly, body} = this.state
    const {profile} = user
    if (!profile) {
      console.warn('Could not locate user profile', user)
      return null
    }
    const isProjectAdmin = user.permissions && user.permissions.isProjectAdmin(
      feedSource.projectId, feedSource.organizationId
    )
    return (
      <form>
        <Col md={stacked ? 12 : 6} sm={stacked ? 12 : 4} xs={12}>
          <h3>{this.messages('postComment')}</h3>
          <div className='d-flex align-items-start gap-2 mt-3'>
            <div>
              <img
                alt={profile.email}
                height={64}
                src={profile.picture}
                width={64} />
            </div>
            <div className='flex-grow-1 text-break'>
              <div className='card datatools-card comment-panel'>
                <div className='card-header'>
                  <h4 className='mb-0'>
                    <a href={getProfileLink(profile.email)}>{profile.email}</a>
                  </h4>
                </div>
                <div className='card-body'>
                  <FormControl
                    componentClass='textarea'
                    name='body'
                    onChange={this._onChange}
                    style={{resize: 'none'}}
                    value={body} />
                  <Button
                    className='float-end'
                    disabled={body === ''}
                    onClick={this._onClickPublish}
                    // Ensure button clicking is not obscured by checkbox.
                    style={{marginTop: '10px', position: 'relative', zIndex: 2}}
                    type='submit'
                  >
                    {this.messages('new')}
                  </Button>
                  {isProjectAdmin &&
                  <Checkbox
                    checked={adminOnly}
                    name='adminOnly'
                    onChange={this._onChange}
                  >
                    <Icon type='lock' /> {this.messages('adminOnly')}
                  </Checkbox>
                  }
                </div>
              </div>
            </div>
          </div>
        </Col>
      </form>
    )
  }
}
