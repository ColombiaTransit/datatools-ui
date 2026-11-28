import {fireEvent, render} from '@testing-library/react'
import React from 'react'
import {vi} from 'vitest'

import {Button, Checkbox, ControlLabel, Form, FormControl, FormGroup} from '../FormControls'

describe('FormControls', () => {
  it('associates fields with labels and renders validation feedback', () => {
    const {getByLabelText} = render(
      <FormGroup bsSize='small' controlId='route-name' validationState='error'>
        <ControlLabel>Route name</ControlLabel>
        <FormControl defaultValue='A111' />
      </FormGroup>
    )

    const input = getByLabelText('Route name')
    expect(input.value).toBe('A111')
    expect(input.classList.contains('form-control-sm')).toBe(true)
    expect(input.classList.contains('is-invalid')).toBe(true)
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })

  it('exposes the file input and keeps submit and checkbox behavior native', () => {
    const inputRef = vi.fn()
    const onSubmit = vi.fn(event => event.preventDefault())
    const {getByRole} = render(
      <Form onSubmit={onSubmit}>
        <FormControl inputRef={inputRef} type='file' />
        <Checkbox>Publish version</Checkbox>
        <Button>Cancel</Button>
        <Button type='submit'>Save</Button>
      </Form>
    )

    expect(inputRef.mock.calls[0][0].type).toBe('file')
    expect(inputRef.mock.calls[0][0].classList.contains('form-control')).toBe(true)
    const checkbox = getByRole('checkbox', {name: 'Publish version'})
    expect(checkbox.classList.contains('form-check-input')).toBe(true)
    fireEvent.click(checkbox)
    expect(checkbox.checked).toBe(true)
    fireEvent.click(getByRole('button', {name: 'Cancel'}))
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.click(getByRole('button', {name: 'Save'}))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('blocks disabled links rendered as buttons', () => {
    const onClick = vi.fn()
    const {getByRole} = render(<Button disabled href='/project' onClick={onClick}>Project</Button>)
    const link = getByRole('link', {name: 'Project'})
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(fireEvent.click(link)).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
  })
})
