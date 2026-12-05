// @flow

import Icon from '../../common/components/Icon'
import React, {Component} from 'react'
import moment from 'moment'
import gravatar from 'gravatar'
import {Row, Col} from 'react-bootstrap'
import {InterfaceIcon} from '../../common/components/BootstrapComponents'
import {Button, ButtonToolbar} from '../../common/components/FormControls'

import {getComponentMessages} from '../../common/util/config'
import { getProfileLink } from '../../common/util/util'
import type {Feed, Note} from '../../types'
import type {ManagerUserState} from '../../types/reducers'

import NoteForm from './NoteForm'

type Props = {
  feedSource: Feed,
  newNotePosted: ({body: string}) => void,
  notes: ?Array<Note>,
  notesRequested: () => void,
  stacked?: boolean,
  user: ManagerUserState
}

export default class NotesViewer extends Component<Props> {
  messages = getComponentMessages('NotesViewer')

  componentWillMount () {
    this.props.notesRequested()
  }

  _getUserUrl = (email: string): string =>
    gravatar.url(email, {protocol: 'https', s: '100'})

  render () {
    const {
      feedSource,
      newNotePosted,
      notes,
      notesRequested,
      stacked,
      user
    } = this.props
    return (
      <Row>
        <Col
          md={stacked ? 12 : 6}
          sm={stacked ? 12 : 8}
          xs={12}>
          <h3>
            <ButtonToolbar className='float-end'>
              <Button
                onClick={notesRequested}
                title={this.messages('refresh')}>
                <InterfaceIcon glyph='refresh' />
                <span className='d-none d-md-inline'>
                  {' '}{this.messages('refresh')}
                </span>
              </Button>
            </ButtonToolbar>
            {this.messages('all')}
          </h3>
          {/* List of notes */}
          {notes && notes.length > 0
            ? notes.sort((a, b) => b.dateCreated - a.dateCreated).map(note => {
              const noteDate = moment(note.date)
              return (
                <div className='d-flex align-items-start gap-2 mt-3' key={note.id}>
                  <div>
                    <img
                      alt={note.userEmail}
                      height={64}
                      src={`${this._getUserUrl(note.userEmail)}`}
                      width={64} />
                  </div>
                  <div className='flex-grow-1 text-break'>
                    <div className='card datatools-card comment-panel'>
                      <div className='card-header'>
                        <h4 className='mb-0'>
                          {note.adminOnly &&
                            <Icon
                              className='float-end'
                              title={this.messages('adminOnly')}
                              type='lock' />
                          }
                          <a href={getProfileLink(note.userEmail)}>
                            {note.userEmail}
                          </a>
                          {' '}
                          <small title={noteDate.format('h:MMa, MMM. DD YYYY')}>
                            commented {noteDate.fromNow()}
                          </small>
                        </h4>
                      </div>
                      <div className='card-body'>
                        <p>{note.body || '(no content)'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
            : <p><i>{this.messages('none')}</i></p>
          }
        </Col>
        <NoteForm
          feedSource={feedSource}
          newNotePosted={newNotePosted}
          stacked={stacked}
          user={user}
        />
      </Row>
    )
  }
}
