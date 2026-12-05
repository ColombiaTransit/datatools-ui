// @flow

import React, {Component} from 'react'
import {Label as BsLabel} from '../../common/components/BootstrapComponents'
import {Button, ButtonToolbar} from '../../common/components/FormControls'

import Dropdown from '../../common/components/Dropdown'
import * as actionFilters from '../actions/filter'

import type {Props as ContainerProps} from '../containers/GlobalGtfsFilter'
import type {Feed} from '../../types'

type Props = ContainerProps & {
  activeAndLoadedFeeds: Array<Feed>,
  activeFeeds: Array<Feed>,
  addActiveFeed: typeof actionFilters.addActiveFeed,
  addAllActiveFeeds: typeof actionFilters.addAllActiveFeeds,
  allFeeds: Array<Feed>,
  loadedFeeds: Array<Feed>,
  removeActiveFeed: typeof actionFilters.removeActiveFeed,
  removeAllActiveFeeds: typeof actionFilters.removeAllActiveFeeds,
}

export default class GtfsFilter extends Component<Props> {
  getFeedSummary (feeds: Array<Feed>) {
    const feedNames = feeds
      .map(feed => feed.name.length > 11
        ? feed.name.substr(0, 11) + '...'
        : feed.name
      )
      .join(' and ')
    return feeds.length === 0
      ? 'No feeds selected'
      : feeds.length < 3
        ? `Searching ${feedNames}`
        : `Searching ${feeds.length} feeds`
  }

  _onSelect = (feedId: string) => {
    const {activeFeeds, addActiveFeed, removeActiveFeed} = this.props
    if (!activeFeeds.find(f => f.id === feedId)) addActiveFeed(feedId)
    else removeActiveFeed(feedId)
  }

  _onToggleAll = () => this.props.activeFeeds.length > 0
    ? this.props.removeAllActiveFeeds()
    : this.props.addAllActiveFeeds()

  render () {
    const {
      activeFeeds,
      activeAndLoadedFeeds,
      allFeeds,
      loadedFeeds
    } = this.props
    const buttonMinimalStyle = {
      marginTop: '10px',
      marginBottom: '5px'
    }
    return (
      <ButtonToolbar
        className='float-end'
        style={buttonMinimalStyle}>
        <Dropdown
          bsSize='small'
          disabled={allFeeds.length === 0}
          buttonTitle={activeAndLoadedFeeds.map(f => f.name).join(', ')}
          onSelect={this._onSelect}
          id='gtfs-feed-filter'
          menuClassName='scrollable-dropdown'
          title={this.getFeedSummary(activeAndLoadedFeeds)}
        >
          {allFeeds.length > 0
            ? allFeeds.map(feed => {
              const isPublished = feed.publishedVersionId !== null
              // Disable item if loaded feeds does not have feed ID.
              const disabled = !loadedFeeds.some(f => f.id === feed.id)
              const feedIsInactive = !activeFeeds.some(f => f.id === feed.id)
              return (
                <Dropdown.Item
                  key={feed.id}
                  style={{width: '200px'}}
                  eventKey={feed.id}
                  disabled={disabled}
                  title={feed.name}>
                  <span>
                    <BsLabel
                      bsStyle={disabled && isPublished
                        ? 'warning'
                        : disabled
                          ? 'danger'
                          : feedIsInactive
                            ? 'danger'
                            : 'success'
                      }
                      className='float-end'>
                      {disabled && isPublished
                        ? 'pending'
                        : disabled
                          ? 'unpublished'
                          : feedIsInactive
                            ? 'off'
                            : 'on'
                      }
                    </BsLabel>
                    <span>
                      {feed.name.length > 11
                        ? feed.name.substr(0, 11) + '...'
                        : feed.name
                      }
                    </span>
                  </span>
                </Dropdown.Item>
              )
            })
            : <Dropdown.Item disabled>No feeds available</Dropdown.Item>
          }
        </Dropdown>
        <Button
          bsSize='small'
          disabled={allFeeds.length === 0}
          onClick={this._onToggleAll}>
          {activeFeeds.length > 0 ? 'Remove All' : 'Add All'}
        </Button>
      </ButtonToolbar>
    )
  }
}
