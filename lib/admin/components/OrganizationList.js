// @flow

import Icon from '../../common/components/Icon'
import React, {Component} from 'react'
import {connect} from 'react-redux'
import {Row, ListGroup, Col, Image} from 'react-bootstrap'
import {Label as BsLabel, ListGroupItem} from '../../common/components/BootstrapComponents'
import {Button, FormControl} from '../../common/components/FormControls'
import validator from 'validator'

import Modal from '../../common/components/Modal'
import * as organizationActions from '../actions/organizations'
import UserPermissions from '../../common/user/UserPermissions'
import {getComponentMessages} from '../../common/util/config'
import type {Organization, UserProfile, Project} from '../../types'
import type {AppState, OrganizationsState, AdminUsersState} from '../../types/reducers'

import OrganizationSettings from './OrganizationSettings'

type Props = {
  createOrganization: typeof organizationActions.createOrganization,
  deleteOrganization: typeof organizationActions.deleteOrganization,
  fetchOrganizations: typeof organizationActions.fetchOrganizations,
  organizations: OrganizationsState,
  projects: Array<Project>,
  updateOrganization: typeof organizationActions.updateOrganization,
  users: AdminUsersState
}

type State = {
  showModal?: boolean
}

class OrganizationList extends Component<Props, State> {
  orgSettings: {current: null | OrganizationSettings} = React.createRef()

  messages = getComponentMessages('OrganizationList')
  state = {}

  componentDidMount () {
    this.props.fetchOrganizations()
  }

  showModal = () => this.setState({showModal: true})

  close = () => this.setState({showModal: false})

  save = () => {
    const orgSettings = this.orgSettings.current
    if (!orgSettings) return
    const settings = orgSettings.getSettings()
    if (settings) {
      this.props.createOrganization(settings)
      this.close()
    } else {
      window.alert(this.messages('missingName'))
    }
  }

  render () {
    const { organizations, users } = this.props
    return (
      <div>
        <div className='card datatools-card'>
          <div className='card-header'>
            <Row>
              <Col xs={10}>
                {/* TODO: connect this up to filter */}
                <FormControl className='w-auto mw-100' type='text'
                  placeholder={this.messages('search')} />
              </Col>
              <Col xs={2}>
                <Button
                  onClick={this.showModal}
                  bsStyle='primary'>
                  <Icon type='plus' />{' '}
                  {this.messages('new')}
                </Button>
              </Col>
            </Row>
          </div>
          <ListGroup className='list-group-flush'>
            {organizations.isFetching
              ? <ListGroupItem style={{ fontSize: '18px', textAlign: 'center' }}>
                <Icon className='fa-2x fa-spin' type='refresh' />
              </ListGroupItem>
              : organizations.data && organizations.data.map((organization, i) => {
                const orgUsers = users.data ? users.data.filter(u => {
                  const permissions = new UserPermissions(u.app_metadata && u.app_metadata.datatools)
                  return permissions.getOrganizationId() === organization.id
                }) : []
                return (
                  <OrganizationRow
                    {...this.props}
                    organization={organization}
                    key={i}
                    orgUsers={orgUsers} />
                )
              })
            }
          </ListGroup>
        </div>
        <Modal
          show={this.state.showModal}
          onHide={this.close}>
          <Modal.Header closeButton>
            <Modal.Title>{this.messages('create')}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <OrganizationSettings
              {...this.props}
              ref={this.orgSettings} />
          </Modal.Body>
          <Modal.Footer>
            <Button
              onClick={this.save}>
              {this.messages('new')}
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    )
  }
}

class OrganizationRow extends Component<Props & {
  orgUsers: Array<UserProfile>,
  organization: Organization
},
{isEditing: boolean}> {
  orgSettings: {current: null | OrganizationSettings} = React.createRef()

  state = {
    isEditing: false
  }

  toggleExpansion = () => {
    this.setState({
      isEditing: !this.state.isEditing
    })
  }

  cancel () {
    this.toggleExpansion()
  }

  save = () => {
    const orgSettings = this.orgSettings.current
    if (!orgSettings) return
    const settings = orgSettings.getSettings()
    if (!settings) {
      window.alert(this.messages('missingName'))
      return
    }
    this.props.updateOrganization(this.props.organization, settings)
    this.toggleExpansion()
  }

  delete = () => {
    this.props.deleteOrganization(this.props.organization)
    this.toggleExpansion()
  }
  render () {
    const {
      organization,
      orgUsers
    } = this.props
    return (
      <ListGroupItem>
        <Row className='g-2 align-items-center'>
          <Col xs={4} sm={2} md={1}>
            <Image
              fluid rounded
              src={organization.logoUrl && validator.isURL(organization.logoUrl, {protocol: 'https'}) ? organization.logoUrl : `http://placehold.it/60x60?text=${organization.name.substr(0, 3)}`}
              alt={organization.name} />
          </Col>
          <Col xs={8} sm={5} md={6}>
            <h5 className='h6 mb-0'>
              {organization.name}{' '}
              {orgUsers.length ? <BsLabel>{orgUsers.length} users</BsLabel> : null}
            </h5>
          </Col>
          <Col xs={12} sm={5} md={5} className='d-flex flex-wrap justify-content-end gap-2'>
            {this.state.isEditing && (
              <>
                <Button bsStyle='danger' onClick={this.delete}>
                  <Icon type='trash' /> Delete
                </Button>
                <Button bsStyle='primary' onClick={this.save}>
                  <Icon type='save' /> Save
                </Button>
              </>
            )}
            <Button onClick={this.toggleExpansion}>
              {this.state.isEditing
                ? <span><Icon type='remove' /> Cancel</span>
                : <span><Icon type='edit' /> Edit</span>}
            </Button>
          </Col>
        </Row>
        {this.state.isEditing && (
          <div className='border-top mt-3 pt-3'>
            <OrganizationSettings {...this.props} ref={this.orgSettings} />
          </div>
        )}
      </ListGroupItem>
    )
  }
}

const mapStateToProps = (state: AppState, ownProps: {}) => {
  return {
    projects: state.projects.all,
    users: state.admin.users,
    organizations: state.admin.organizations
  }
}

const {
  createOrganization,
  deleteOrganization,
  fetchOrganizations,
  updateOrganization
} = organizationActions

const mapDispatchToProps = {
  createOrganization,
  deleteOrganization,
  fetchOrganizations,
  updateOrganization
}

export default connect(mapStateToProps, mapDispatchToProps)(OrganizationList)
