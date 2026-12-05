// @flow

import React, {Component} from 'react'
import {AutoSizer, List} from 'react-virtualized'
import {components} from 'react-select'

import BootstrapSelect from '../../common/components/BootstrapSelect'

import {getEntityName} from '../util/gtfs'
import type {Entity, Style} from '../../types'

export type EntityOption = {
  entity: Entity,
  label: string,
  value: string
}

type Props = {
  clearable?: boolean,
  component: string,
  entities: Array<any>,
  entityKey: string,
  onChange: any => void,
  style?: Style,
  value?: any
}

type State = {
  value: any
}

const OPTION_HEIGHT = 32

function VirtualizedOption (props: any) {
  return (
    <components.Option
      {...props}
      innerProps={{...props.innerProps, title: props.label}}
    />
  )
}

function VirtualizedMenuList (props: any) {
  const {children, focusedOption, innerProps, maxHeight} = props
  const options = Array.isArray(children) ? children : []
  if (options.length * OPTION_HEIGHT <= maxHeight) {
    return <components.MenuList {...props} />
  }

  const focusedIndex = options.findIndex(option => option.props.data === focusedOption)
  const height = Math.min(maxHeight, options.length * OPTION_HEIGHT)
  return (
    <components.MenuList
      {...props}
      innerProps={{...innerProps, style: {...innerProps.style, overflow: 'hidden', padding: 0}}}
    >
      <AutoSizer disableHeight>
        {({width}) => (
          <List
            containerRole='presentation'
            height={height}
            overscanRowCount={3}
            role='presentation'
            rowCount={options.length}
            rowHeight={OPTION_HEIGHT}
            rowRenderer={({index, key, style}) => (
              <div key={key} role='presentation' style={style}>{options[index]}</div>
            )}
            scrollToIndex={focusedIndex}
            tabIndex={-1}
            width={width}
          />
        )}
      </AutoSizer>
    </components.MenuList>
  )
}

const selectComponents = {MenuList: VirtualizedMenuList, Option: VirtualizedOption}

export default class VirtualizedEntitySelect extends Component<Props, State> {
  static defaultProps = {
    clearable: true,
    entityKey: 'id'
  }

  state = {value: this.props.value}

  componentDidUpdate (prevProps: Props) {
    if (prevProps !== this.props && this.state.value !== this.props.value && typeof prevProps.value !== 'undefined') {
      this.setState({value: this.props.value})
    }
  }

  _onChange = (value: any) => {
    const {onChange} = this.props
    this.setState({value})
    onChange && onChange(value)
  }

  _entityToOption = (entity: any) => {
    const {entityKey} = this.props
    return {
      value: entity[entityKey],
      label: getEntityName(entity) || '[Unnamed]',
      entity
    }
  }

  render () {
    const {
      clearable,
      component,
      entities,
      style
    } = this.props
    const {value} = this.state
    let disabled = false
    let placeholder = `Select ${component}...`
    let options = []
    if (entities.length > 30000) {
      console.warn(`Entity list too large (count=${entities.length}). Disabling entity selector.`)
      disabled = true
      placeholder = 'Selector disabled. List is too large.'
    } else {
      options = entities
        .filter(e => {
          if (e.id < 0) {
            console.warn(`Entity has a negative id, which indicates an unsaved entity that should not be selectable. Filtering out of selector.`, e)
            return false
          } else return e
        })
        .map(this._entityToOption)
    }
    return (
      <BootstrapSelect
        components={selectComponents}
        containerStyle={style}
        data-test-id={`virtualized-entity-select-${component}`}
        isClearable={clearable}
        isDisabled={disabled}
        onChange={this._onChange}
        options={options}
        placeholder={placeholder}
        value={value} />
    )
  }
}
