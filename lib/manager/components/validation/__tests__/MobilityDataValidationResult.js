import React from 'react'
import {fireEvent, render} from '@testing-library/react'

import MobilityDataValidationResult from '../MobilityDataValidationResult'

describe('MobilityDataValidationResult', () => {
  it('styles embedded examples as responsive tables and keeps them collapsible', () => {
    const {getByRole, getAllByRole, queryByRole} = render(
      <MobilityDataValidationResult notice={{
        code: 'mixed_case_recommended_field',
        sampleNotices: [],
        severity: 'WARNING',
        totalNotices: 1
      }} />
    )
    const toggle = getByRole('button', {name: /mixed case recommended field/i})
    const tables = getAllByRole('table')
    expect(tables).toHaveLength(2)
    expect(tables[0].classList.contains('table-sm')).toBe(true)
    expect(tables[0].parentElement.classList.contains('table-responsive')).toBe(true)
    expect(tables[0].tBodies).toHaveLength(1)

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(queryByRole('table')).toBeNull()
  })
})
