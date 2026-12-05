// @flow

import React, {Component} from 'react'
import { shallowEqual } from 'react-pure-render'
import BootstrapSelect from './BootstrapSelect'

import type { ReactSelectOption } from '../../types'

type Props = {
  clearable?: boolean,
  onChange: ReactSelectOption => void,
  options: Array<ReactSelectOption>,
  placeholder: string,
  refString: string,
  value: ?string
}

type State = {value: ?(string | ReactSelectOption)}

export default class GtfsEntitySelect extends Component<Props, State> {
  state = {value: this.props.value}

  componentDidUpdate (prevProps: Props) {
    if (!shallowEqual(prevProps.value, this.props.value)) {
      this.setState({value: this.props.value})
    }
  }

  onChange = (value: ReactSelectOption) => {
    const {onChange} = this.props
    this.setState({value})
    onChange && onChange(value)
  }

  render () {
    const {clearable, options, placeholder} = this.props
    return (
      <BootstrapSelect
        isClearable={clearable}
        onChange={this.onChange}
        options={options}
        placeholder={placeholder}
        containerStyle={{marginBottom: '20px'}}
        value={this.state.value} />
    )
  }
}
