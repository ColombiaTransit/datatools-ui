// @flow

import React, {Component} from 'react'
import BootstrapSelect, {CreatableSelect} from '../../common/components/BootstrapSelect'

import type {ZoneOption} from '../../types'

type Props = {
  addCreateOption?: boolean,
  onChange: ?ZoneOption => void,
  options: Array<ZoneOption>,
  placeholder: string,
  value: ?ZoneOption
}

type State = {
  value: any
}

export default class ZoneSelect extends Component<Props, State> {
  static defaultProps = {
    placeholder: 'Select zone ID...'
  }

  state = {
    value: null
  }

  _onChange = (option: ZoneOption) => {
    const value = option ? option.value : null
    this.setState({value})
  }

  render () {
    const {addCreateOption, onChange, placeholder, value, options} = this.props
    const Select = addCreateOption ? CreatableSelect : BootstrapSelect
    const createProps = addCreateOption ? {
      formatCreateLabel: input => `Create new zone: ${input}`,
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
        data-test-id='fare-zone-selector'
        noOptionsMessage={() => `No zones found. Specify zones in stop.`}
        onChange={onChange || this._onChange}
        options={options}
        placeholder={placeholder}
        value={value === undefined ? this.state.value : value} />
    )
  }
}
