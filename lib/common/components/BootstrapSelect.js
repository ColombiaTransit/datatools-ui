import React, {forwardRef} from 'react'
import Select, {createFilter} from 'react-select'
import Async from 'react-select/async'
import Creatable from 'react-select/creatable'

import {useFormField} from './FormControls'

const EMPTY_OPTIONS = []
const defaultFilter = createFilter()
const defaultOptionValue = option => option.value
const defaultOptionLabel = option => option.label

function resolveOption (value, options, getOptionValue) {
  if (value == null || value === '') return null
  const isOption = typeof value === 'object'
  const key = isOption ? getOptionValue(value) : value
  const match = options.find(option => String(getOptionValue(option)) === String(key))
  if (match) return match
  return isOption ? value : {value, label: String(value)}
}

const border = 'var(--bs-border-color)'
const body = 'var(--bs-body-color)'
const background = 'var(--bs-body-bg)'
const muted = 'var(--bs-secondary-color)'

function controlBorder (state, isFocused) {
  if (state === 'error') return 'var(--bs-form-invalid-border-color)'
  if (state === 'success') return 'var(--bs-form-valid-border-color)'
  return isFocused ? 'color-mix(in srgb, var(--bs-primary), white)' : border
}

const styles = {
  control: (base, {isDisabled, isFocused, selectProps}) => {
    const borderColor = controlBorder(selectProps.fieldValidationState, isFocused)
    return {
      ...base,
      backgroundColor: isDisabled ? 'var(--bs-secondary-bg)' : background,
      borderColor,
      borderRadius: 'var(--bs-border-radius)',
      boxShadow: isFocused ? '0 0 0 var(--bs-focus-ring-width) var(--bs-focus-ring-color)' : 'none',
      minHeight: 'calc(1.5em + .75rem + 2 * var(--bs-border-width))',
      ':hover': {borderColor}
    }
  },
  valueContainer: base => ({...base, padding: '.375rem .75rem'}),
  input: base => ({...base, color: body, margin: 0, padding: 0}),
  placeholder: base => ({...base, color: muted, margin: 0}),
  singleValue: base => ({...base, color: body, margin: 0}),
  indicatorSeparator: () => ({display: 'none'}),
  clearIndicator: base => ({...base, color: muted, padding: '.375rem', ':hover': {color: body}}),
  dropdownIndicator: base => ({...base, color: muted, padding: '.375rem .75rem', ':hover': {color: body}}),
  menu: base => ({
    ...base,
    backgroundColor: background,
    border: 'var(--bs-border-width) solid var(--bs-border-color-translucent)',
    borderRadius: 'var(--bs-border-radius)',
    boxShadow: 'var(--bs-box-shadow-sm)',
    color: body,
    zIndex: 2000000
  }),
  option: (base, {isDisabled, isFocused, isSelected}) => ({
    ...base,
    backgroundColor: isFocused || isSelected ? 'var(--bs-primary-bg-subtle)' : background,
    color: isDisabled ? muted : body,
    padding: '.25rem 1rem',
    ':active': {backgroundColor: 'var(--bs-primary-bg-subtle)'}
  }),
  multiValue: base => ({...base, backgroundColor: 'var(--bs-secondary-bg)'}),
  multiValueLabel: base => ({...base, color: body}),
  multiValueRemove: base => ({
    ...base,
    color: muted,
    ':hover': {backgroundColor: 'var(--bs-danger-bg-subtle)', color: 'var(--bs-danger-text-emphasis)'}
  }),
  noOptionsMessage: base => ({...base, color: muted}),
  loadingMessage: base => ({...base, color: muted})
}

function themedSelect (SelectComponent) {
  return forwardRef(function ThemedSelect ({
    'data-test-id': testId,
    containerStyle,
    filterOption,
    getOptionLabel = defaultOptionLabel,
    getOptionValue = defaultOptionValue,
    inputId,
    isClearable = true,
    isMulti,
    minimumInput = 0,
    options,
    value,
    ...props
  }, ref) {
    const {controlId, validationState} = useFormField()
    const items = options ? Array.from(options) : EMPTY_OPTIONS
    const resolve = item => resolveOption(item, items, getOptionValue)
    const selected = isMulti
      ? Array.from(value ?? EMPTY_OPTIONS, resolve).filter(Boolean)
      : resolve(value)
    const filter = filterOption === undefined ? defaultFilter : filterOption
    const visibleOption = minimumInput > 0
      ? (option, input) => input.length >= minimumInput && (!filter || filter(option, input))
      : filterOption
    const getLabel = option => String(getOptionLabel(option) ?? option.label ?? getOptionValue(option) ?? '')
    return (
      <div data-test-id={testId} style={containerStyle}>
        <SelectComponent
          aria-invalid={validationState === 'error' || undefined}
          {...props}
          classNamePrefix='dt-select'
          fieldValidationState={validationState}
          filterOption={visibleOption}
          getOptionLabel={getLabel}
          getOptionValue={option => String(getOptionValue(option))}
          inputId={inputId ?? controlId}
          isClearable={isClearable}
          isMulti={isMulti}
          options={items}
          ref={ref}
          styles={styles}
          value={value === undefined ? undefined : selected}
        />
      </div>
    )
  })
}

export default themedSelect(Select)
export const AsyncSelect = themedSelect(Async)
export const CreatableSelect = themedSelect(Creatable)
