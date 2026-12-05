// @flow

import React from 'react'

import BootstrapSelect from '../../common/components/BootstrapSelect'
import type { GtfsSpecField } from '../../types'

type RouteTypeOption = {
  label: string,
  value: number
}

type Props = {
  field: GtfsSpecField,
  onRouteTypeChange: (RouteTypeOption) => void,
  routeType: number
}

export default function RouteTypeSelect ({field, onRouteTypeChange, routeType}: Props) {
  const routeTypes = (field.options || []).map(({text, value}) => {
    const code = parseInt(value, 10)
    return {label: `${text} (${code})`, value: code}
  })
  const standard = routeTypes.filter(option => option.value < 100)
  const extended = routeTypes.filter(option => option.value >= 100)
    .sort((a, b) => a.value - b.value)
  const selected = routeTypes.find(option => option.value === routeType) ||
    {label: `Invalid (${routeType})`, value: routeType}

  return (
    <BootstrapSelect
      isClearable={false}
      isSearchable
      onChange={onRouteTypeChange}
      options={extended.length ? [...standard, {label: 'Extended GTFS Route Types', options: extended}] : standard}
      value={selected}
    />
  )
}
