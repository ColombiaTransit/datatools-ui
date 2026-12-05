/* eslint-disable no-fallthrough */
import React, {Children, isValidElement, useState} from 'react'
import Icon from '../../../common/components/Icon'
import {Table} from 'react-bootstrap'
import {ListGroupItem} from '../../../common/components/BootstrapComponents'
import Markdown from 'markdown-to-jsx'

import toSentenceCase, { spaceOutNumbers } from '../../../common/util/text'
import {
  mobilityDataValidationErrorMapping,
  validationErrorIconLookup
} from '../../util/version'

import rules from './rules.json'

function DescriptionTable ({children, ...props}) {
  // Validator descriptions can contain HTML tables with rows directly under the table.
  const elements = Children.toArray(children).filter(child => typeof child !== 'string' || child.trim())
  const rows = elements.filter(child => isValidElement(child) && child.type === 'tr')
  return (
    <Table {...props} bordered className='caption-top' responsive size='sm'>
      {rows.length === 0
        ? elements
        : <>
          {elements.filter(child => !rows.includes(child))}
          <tbody>{rows}</tbody>
        </>}
    </Table>
  )
}

const markdownOptions = {
  forceBlock: true,
  overrides: {
    table: {component: DescriptionTable}
  }
}

// from https://stackoverflow.com/a/4149671
function unCamelCase (s) {
  return s
    .split(/(?=[A-Z])/)
    .join(' ')
    .toLowerCase()
}

const NoticeTable = ({ headerOverides = {
  'stopSequence1': 'Stop seq-uence 1',
  'stopSequence2': 'Stop seq-uence 2'
}, notices }) => {
  if (notices.length === 0) return null

  const headers = Object.keys(notices[0])

  return (
    <Table bordered className='mb-0' hover responsive size='sm' striped>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} scope='col'>
              {headerOverides[header] || toSentenceCase(unCamelCase(header))}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {notices.map((notice, index) => (
          <tr key={index}>
            {headers.map((header, index) => {
              const FieldWrapper =
                (header === 'fieldValue' || header === 'message') ? 'pre' : React.Fragment

              let field = notice[header]
              if (header.endsWith('Km') || header.endsWith('Kph')) {
                field = Math.round(field)
              }

              return (
                <td key={`${header}-${index}`}>
                  <FieldWrapper>{field}</FieldWrapper>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

// eslint-disable-next-line complexity
const renderNoticeDetail = (notice) => {
  switch (notice.code) {
    case 'too_many_rows':
      notice.csvRowNumber = notice.rowNumber
    case 'fare_transfer_rule_duration_limit_type_without_duration_limit':
    case 'fare_transfer_rule_duration_limit_without_type':
    case 'fare_transfer_rule_missing_transfer_count':
    case 'fare_transfer_rule_with_forbidden_transfer_count':
      notice.filename = 'fare_transfer_rules.txt'
    case 'empty_file':
    case 'emtpy_row':
    case 'missing_timepoint_column':
    case 'missing_required_file':
    case 'missing_recommended_file':
    case 'unknown_file':
      return (
        <ul className='mb-0'>
          {notice.sampleNotices.map((notice, index) => (
            <li key={index}>
              {notice.filename}
              {notice.csvRowNumber && `: row ${notice.csvRowNumber}`}
            </li>
          ))}
        </ul>
      )
    default:
      return (
        <NoticeTable notices={notice.sampleNotices} />
      )
  }
}

const MobilityDataValidationResult = ({notice}) => {
  const [expanded, setExpanded] = useState(notice.totalNotices < 2)
  const rule = rules[notice.code]
  if (!rule) return null

  const priority = mobilityDataValidationErrorMapping[notice.severity]
  const errorClass = `gtfs-error-${priority}`

  return (
    <ListGroupItem className='p-0'>
      <h3 className='mb-0 fs-6'>
        <button
          aria-expanded={expanded}
          className='datatools-disclosure-toggle d-flex align-items-center gap-2 px-3 py-3 text-body'
          onClick={() => setExpanded(value => !value)}
          type='button'
        >
          <span className={`flex-shrink-0 ${errorClass}`} title={`${toSentenceCase(notice.severity)} priority`}>
            <Icon type={validationErrorIconLookup[priority]} />
          </span>
          <span className='flex-grow-1'>
            {toSentenceCase(spaceOutNumbers(notice.code))}
            {' '}
            <span className={errorClass}>
              &mdash; {notice.totalNotices} case{notice.totalNotices > 1 ? 's' : ''} found
            </span>
          </span>
          <Icon aria-hidden='true' type={expanded ? 'caret-up' : 'caret-down'} />
        </button>
      </h3>
      {expanded && (
        <div className='px-3 pb-3'>
          {rule.shortSummary && <Markdown options={markdownOptions}>{rule.shortSummary}</Markdown>}
          {rule.description && <Markdown options={markdownOptions}>{rule.description}</Markdown>}
          <p className='mb-2'>
            <a
              href={`https://gtfs-validator.mobilitydata.org/rules.html#${notice.code}-rule`}
              target='_blank'
              rel='noreferrer'
            >
              More details
            </a>
          </p>
          {renderNoticeDetail(notice)}
        </div>
      )}
    </ListGroupItem>
  )
}

export default MobilityDataValidationResult
