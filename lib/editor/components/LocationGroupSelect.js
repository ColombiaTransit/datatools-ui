// @flow

import React, {Component} from 'react'
import BootstrapSelect, {CreatableSelect} from '../../common/components/BootstrapSelect'

// FLEX TODO: double check Location Group Option Type
import type {LocationGroupOption} from '../../types'

type Props = {
  addCreateOption?: boolean,
  onChange: ?LocationGroupOption => void,
  options: Array<LocationGroupOption>,
  placeholder: string,
  value: ?LocationGroupOption
}

type State = {
  value: any
}

/**
 * This component presents a searchable dropdown of location groups
 */
export default class LocationGroupSelect extends Component<Props, State> {
  static defaultProps = {
    placeholder: 'Select location group ID...'
  }

  state = {
    value: null
  }

  _onChange = (option: LocationGroupOption) => {
    const value = option ? option.value : null
    this.setState({value})
  }

  render () {
    const {addCreateOption, onChange, options, placeholder, value} = this.props
    const Select = addCreateOption ? CreatableSelect : BootstrapSelect
    const createProps = addCreateOption ? {
      formatCreateLabel: input => `Create new location group: ${input}`,
      getNewOptionData: (input, optionLabel) => ({value: input, label: optionLabel, create: true, __isNew__: true}),
      isValidNewOption: (input, selected, available) => {
        const query = input.trim().toLowerCase()
        return Boolean(query) && ![...selected, ...available]
          .some(option => String(option.label).toLowerCase().includes(query))
      }
    } : {}
    return (
      <Select
        {...createProps}
        isClearable
        data-test-id='location-group-selector'
        noOptionsMessage={() => 'No location groups found. Specify location groupings in stops/locations.'}
        onChange={onChange || this._onChange}
        options={options}
        placeholder={placeholder}
        value={value === undefined ? this.state.value : value}
      />
    )
  }
}
