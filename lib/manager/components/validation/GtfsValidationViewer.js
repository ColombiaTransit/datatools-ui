// @flow

import Icon from '../../../common/components/Icon'
import moment from 'moment'
import React, {Component} from 'react'
import {Collapse, ListGroup, Table} from 'react-bootstrap'
import {Alert, Label as BsLabel, ListGroupItem} from '../../../common/components/BootstrapComponents'

import Loading from '../../../common/components/Loading'
import OptionButton from '../../../common/components/OptionButton'
import {getComponentMessages} from '../../../common/util/config'
import toSentenceCase from '../../../common/util/text'
import {
  BLOCKING_ERROR_TYPES,
  getTableFatalExceptions,
  getValidationResultErrorCounts,
  isErrorBlocking,
  isErrorCountFetched,
  validationErrorIconLookup
} from '../../util/version'
import type {Props as FeedVersionViewerProps} from '../version/FeedVersionViewer'
import type {ValidationResult} from '../../../types'

import ValidationErrorItem from './ValidationErrorItem'
import MobilityDataValidationResult from './MobilityDataValidationResult'

const DEFAULT_LIMIT = 10

export type Props = FeedVersionViewerProps & {
  validationResult: ValidationResult
}

type State = {
  active: ?string,
  limit: number,
  offset: number
}

export default class GtfsValidationViewer extends Component<Props, State> {
  messages = getComponentMessages('GtfsValidationViewer')

  state = {
    active: null,
    offset: 0,
    limit: DEFAULT_LIMIT
  }

  _onClickErrorType = (errorType: string) => {
    const {fetchValidationErrors, version: feedVersion} = this.props
    const {active, limit, offset} = this.state
    const {error_counts: errorCounts} = feedVersion.validationResult
    if (active === errorType) {
      // Close error type category
      this.setState({active: null})
    } else {
      if (!errorCounts) {
        console.warn('error_counts variable is undefined')
        return
      }
      const category = errorCounts.find(c => c.type === errorType)
      if (!category) {
        console.warn(`Error type=${errorType} not found`, feedVersion)
        return
      }
      if (!category.errors || category.errors.length === 0) {
        // Fetch errors and reset active error type, limit, and offset
        this.setState({active: errorType})
        fetchValidationErrors({feedVersion, errorType, offset, limit})
      } else {
        // Do not fetch errors if first batch has already been fetched.
        // reset active error type, limit, and offset
        this.setState({active: errorType, offset: 0})
      }
    }
  }

  _onClickLoadMoreErrors = (errorType: string) => {
    const {fetchValidationErrors, version: feedVersion} = this.props
    const {limit} = this.state
    const {error_counts: errorCounts} = feedVersion.validationResult
    if (!errorCounts) {
      console.warn('Error counts not found for validation result', feedVersion)
      return
    }
    const category = errorCounts.find(c => c.type === errorType)
    if (!category) {
      console.warn(`Error type=${errorType} not found`, feedVersion)
      return
    }
    // Update offset based on number of errors already fetched
    if (category.errors) {
      const offset = category.errors.length
      this.setState({offset})
      fetchValidationErrors({feedVersion, errorType, offset, limit})
    }
  }

  render () {
    const { validationResult, version } = this.props
    const tableFatalExceptions = getTableFatalExceptions(version)
    const {active} = this.state
    const dateFormat = 'MMM. DD, YYYY'
    const timeFormat = 'h:mma'
    const hasValidation = isErrorCountFetched(validationResult)
    const validationErrors = getValidationResultErrorCounts(validationResult)

    let validationContent = null
    if (!hasValidation) { // Validation not retrieved yet
      validationContent = (
        <ListGroupItem className='text-body-secondary'>
          Retrieving Validation...
        </ListGroupItem>
      )
    } else if (validationErrors) {
      validationContent = validationErrors.map(category => {
        const errorTypeIsActive = active === category.type
        let firstError
        let multiTyped = false
        if (category.errors) {
          firstError = category.errors[0]
          category.errors.forEach(e => {
            if (e.entity_type !== firstError.entity_type) multiTyped = true
          })
        }
        // Determine if this is a generic error type that can be applied to
        // multiple tables.
        const tableType = category.type.indexOf('TABLE') !== -1 ||
          BLOCKING_ERROR_TYPES.indexOf(category.type) !== -1
        // Check to see if this is a blocking issue (MTC-only) preventing
        // the version from being published.
        const isBlockingIssue = isErrorBlocking(category)
        const includeEntityType = tableType || multiTyped
        const errorClass = `gtfs-error-${category.priority}`
        const tip = this.messages(`tips.${category.type}`, false)
        return (
          <ListGroupItem className='p-0' key={category.type}>
            <h3 className='mb-0 fs-6'>
              <button
                aria-expanded={errorTypeIsActive}
                className='datatools-disclosure-toggle d-flex align-items-center gap-2 px-3 py-3 text-body'
                onClick={() => this._onClickErrorType(category.type)}
                type='button'
              >
                <span className={`flex-shrink-0 ${errorClass}`} title={`${toSentenceCase(category.priority)} priority`}>
                  <Icon type={validationErrorIconLookup[category.priority]} />
                </span>
                <span className='flex-grow-1'>
                  {toSentenceCase(category.type.replace(/_/g, ' '))}
                  {' '}
                  <span className={errorClass}>
                    &mdash; {category.count}{' '}
                    case{category.count > 1 ? 's' : ''} found
                  </span>
                  {' '}
                  {isBlockingIssue && <BsLabel bsStyle='danger'>BLOCKING</BsLabel>}
                </span>
                <Icon aria-hidden='true' type={errorTypeIsActive ? 'caret-up' : 'caret-down'} />
              </button>
            </h3>
            <Collapse in={errorTypeIsActive}>
              <div>
                <div className='px-3 pb-3'>
                  <p className='mb-2'>{category.message}</p>
                  {!tip.startsWith('{') && <p className='mb-0'><strong>Tip:</strong> {tip}</p>}
                </div>
                <Table className='mb-0' hover responsive size='sm' striped>
                  <thead>
                    <tr>
                      <th scope='col'>Line #</th>
                      {includeEntityType && <th scope='col'>Entity type</th>}
                      <th scope='col'>{firstError && !includeEntityType ? firstError.entity_type : 'Entity'} ID</th>
                      <th scope='col'>Bad value</th>
                      <th scope='col'>Action</th>
                    </tr>
                  </thead>
                  {category.errors
                    ? category.errors.map((error, index) => (
                      <ValidationErrorItem
                        {...this.props}
                        error={error}
                        index={index}
                        key={index}
                        multipleEntityTypes={includeEntityType}
                        version={version} />
                    ))
                    : <tbody><tr><td colSpan={includeEntityType ? 5 : 4}><Loading /></td></tr></tbody>
                  }
                </Table>
                {category.errors && (
                  <div className='p-3 text-center'>
                    {category.errors.length < category.count
                      ? <OptionButton onClick={this._onClickLoadMoreErrors} value={category.type}>
                        Load more
                      </OptionButton>
                      : <span className='text-body-secondary'>No more errors of this type</span>}
                  </div>
                )}
              </div>
            </Collapse>
          </ListGroupItem>
        )
      })
    } else { // No errors found
      validationContent = (
        <ListGroupItem className='text-body-secondary'>
          No validation errors!
        </ListGroupItem>
      )
    }

    return (
      <div>
        <h2 className='mt-0'>
          {version.name}{' '}
          <small className='fs-6 text-body-secondary'>
            {moment(version.updated).format(dateFormat + ', ' + timeFormat)}
          </small>
        </h2>
        {tableFatalExceptions.length > 0 &&
          <Alert bsStyle='danger'>
            <Icon type='exclamation-triangle' />{' '}
            <strong>Fatal exception:</strong>{' '}
            {tableFatalExceptions
              .map(e => `${e.tableName}: ${e.fatalException}`)
              .join(', ')
            }
          </Alert>
        }
        <div className='card datatools-card'>
          <div className='card-header'>
            <h2 className='card-title'>{this.messages('title')}</h2>
          </div>
          <ListGroup className='list-group-flush'>{validationContent}</ListGroup>
        </div>
        <div className='card datatools-card'>
          <div className='card-header'>
            <h2 className='card-title'>Mobility Data Validation Issues</h2>
          </div>
          <ListGroup className='list-group-flush'>
            {version.mobilityDataResult && version.mobilityDataResult.notices.map(notice => (
              <MobilityDataValidationResult key={notice.code} notice={notice} />
            ))}
            {(!version.mobilityDataResult || version.mobilityDataResult.notices.length === 0) && <ListGroupItem className='validation-item'>
              The MobilityData validator has not produced any errors or warnings. This may be because the validator is still running.
            </ListGroupItem>}
          </ListGroup>
        </div>
      </div>
    )
  }
}
