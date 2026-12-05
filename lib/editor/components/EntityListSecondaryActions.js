// @flow

import React, {Component} from 'react'
import {Nav, NavItem} from '../../common/components/BootstrapComponents'

import * as activeActions from '../actions/active'
import type {Entity, Feed} from '../../types'

import VirtualizedEntitySelect from './VirtualizedEntitySelect'

type Props = {
  activeComponent: string,
  activeEntity: Entity,
  entities: Array<Entity>,
  feedSource: Feed,
  setActiveEntity: typeof activeActions.setActiveEntity,
  width: number
}

export default class EntityListSecondaryActions extends Component<Props> {
  _onChangeEntity = (value: any) => {
    const {activeComponent, feedSource, setActiveEntity} = this.props
    if (!value) {
      setActiveEntity(feedSource.id, activeComponent)
    } else {
      setActiveEntity(feedSource.id, activeComponent, value.entity)
    }
  }

  _onSelectCalendar = () => {
    if (this.props.activeComponent !== 'calendar') {
      this.props.setActiveEntity(this.props.feedSource.id, 'calendar')
    }
  }

  _onSelectException = () => {
    if (this.props.activeComponent !== 'scheduleexception') {
      this.props.setActiveEntity(this.props.feedSource.id, 'scheduleexception')
    }
  }

  _onSelectLocation = () => {
    if (this.props.activeComponent !== 'location') {
      this.props.setActiveEntity(this.props.feedSource.id, 'location')
    }
  }

  _onSelectStop = () => {
    if (this.props.activeComponent !== 'stop') {
      this.props.setActiveEntity(this.props.feedSource.id, 'stop')
    }
  }

  _onTableSelect = (option: any) => {
    if (this.props.activeComponent !== option.value) {
      this.props.setActiveEntity(this.props.feedSource.id, option.value)
    }
  }

  // eslint-disable-next-line complexity
  render () {
    const {
      activeComponent,
      activeEntity,
      entities,
      feedSource
    } = this.props
    switch (activeComponent) {
      case 'calendar':
      case 'scheduleexception':
        return (
          <Nav
            className='small'
            bsStyle='pills'
            justified
            activeKey={activeComponent}>
            <NavItem
              className='px-2 py-1'
              eventKey={'calendar'}
              onClick={this._onSelectCalendar}>
              Calendars
            </NavItem>
            <NavItem
              className='px-2 py-1'
              data-test-id='exception-tab-button'
              eventKey={'scheduleexception'}
              onClick={this._onSelectException}>
              Exceptions
            </NavItem>
          </Nav>
        )
      case 'location':
      case 'route':
      case 'stop':
        return (
        // FIXME[React 16.2+]: Extract into <>...</> markup.
          <div>
            {((activeComponent === 'stop' || activeComponent === 'location') && feedSource && feedSource.flexUIFeaturesEnabled) &&
              <Nav
                className='small'
                bsStyle='pills'
                justified
                activeKey={activeComponent}>
                <NavItem
                  className='px-2 py-1'
                  eventKey={'stop'}
                  onClick={this._onSelectStop}>
                  Stops
                </NavItem>
                <NavItem
                  className='px-2 py-1'
                  data-test-id='exception-tab-button'
                  eventKey={'location'}
                  onClick={this._onSelectLocation}>
                  Locations
                </NavItem>
              </Nav>
            }
            <VirtualizedEntitySelect
              component={activeComponent}
              entities={entities}
              onChange={this._onChangeEntity}
              value={activeEntity && activeEntity.id}
            />
          </div>
        )
      default:
        return null
    }
  }
}
