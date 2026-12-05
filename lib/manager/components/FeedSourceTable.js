// @flow

import Icon from '../../common/components/Icon'
import React, {PureComponent} from 'react'
import {ListGroup} from 'react-bootstrap'
import {ListGroupItem} from '../../common/components/BootstrapComponents'
import {Button} from '../../common/components/FormControls'

import {isExtensionEnabled, getComponentMessages} from '../../common/util/config'
import FeedSourceTableRow from '../containers/FeedSourceTableRow'
import ProjectFeedListToolbar from '../containers/ProjectFeedListToolbar'
import type {Props as ContainerProps} from '../containers/FeedSourceTable'
import type {Feed} from '../../types'
import type {
  FeedSourceTableComparisonColumns,
  FeedSourceTableSortStrategiesWithOrders,
  ManagerUserState
} from '../../types/reducers'

type Props = ContainerProps & {
  comparisonColumn: FeedSourceTableComparisonColumns,
  feedSources: Array<Feed>,
  filteredFeedSources: Array<Feed>,
  isFetching: boolean,
  isNotAdmin: boolean,
  sort: FeedSourceTableSortStrategiesWithOrders,
  user: ManagerUserState
}

export default class FeedSourceTable extends PureComponent<Props> {
  messages = getComponentMessages('FeedSourceTable')

  _renderTable = () => {
    const {comparisonColumn, filteredFeedSources, project} = this.props
    const latestVersionColSpan = isExtensionEnabled('mtc') ? 4 : 3
    return (
      <table className='table align-middle mb-0 feed-source-table'>
        <thead className='table-light'>
          <tr>
            <th />
            {comparisonColumn &&
              <th className='comparison-column table-secondary text-center' scope='col'>
                {this.messages(`comparisonColumn.${comparisonColumn}`)}
              </th>
            }
            <th className='feed-version-column text-center' colSpan={latestVersionColSpan} scope='colgroup'>
              {this.messages('latestVersion')}
            </th>
            <th />
          </tr>
          <tr>
            <th scope='col'>
              <Icon className='me-2' type='info-circle' />
              {this.messages('feedInfo')}
            </th>
            {comparisonColumn &&
              <th className='comparison-column table-secondary' scope='col'>
                <Icon className='me-2' type='heartbeat' />
                {this.messages('status')}
              </th>
            }
            <th className='feed-version-column' scope='col'>
              <Icon className='me-2' type='heartbeat' />
              {this.messages('status')}
            </th>
            <th className='feed-version-column' scope='col'>
              <Icon className='me-2' type='calendar-check-o' />
              {this.messages('datesValid')}
            </th>
            <th className='feed-version-column' scope='col'>
              <Icon className='me-2' type='exclamation-triangle' />
              {this.messages('issues')}
            </th>
            {isExtensionEnabled('mtc') &&
              <th className='feed-version-column' scope='col'>
                <Icon className='me-2' type='upload' />
                {this.messages('publishState.title')}
              </th>
            }
            <th />
          </tr>
        </thead>
        <tbody>
          {filteredFeedSources.map((feedSource: Feed) =>
            <FeedSourceTableRow
              feedSource={feedSource}
              key={feedSource.id || Math.random()}
              project={project}
            />
          )}
        </tbody>
      </table>
    )
  }

  render () {
    const {
      feedSources,
      filteredFeedSources,
      isFetching,
      isNotAdmin,
      onNewFeedSourceClick,
      project
    } = this.props

    return (
      <div className='card datatools-card'>
        <div className='card-header'>
          <ProjectFeedListToolbar
            onNewFeedSourceClick={onNewFeedSourceClick}
            project={project}
          />
        </div>
        {!isFetching && feedSources.length > 0 && filteredFeedSources.length > 0
          ? this._renderTable()
          : <ListGroup className='list-group-flush'>
            <ListGroupItem className='text-center'>
              {isFetching
                ? <Icon className='fa-2x fa-spin' type='refresh' />
                : feedSources.length
                  ? <h5 className='mb-0'>No feedsources match this filter</h5>
                  : <Button
                    bsStyle='success'
                    data-test-id='create-first-feed-source-button'
                    disabled={isNotAdmin}
                    onClick={onNewFeedSourceClick}>
                    <Icon type='plus' /> {this.messages('createFirst')}
                  </Button>}
            </ListGroupItem>
          </ListGroup>}
      </div>
    )
  }
}
