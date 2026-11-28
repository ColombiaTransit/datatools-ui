import {fireEvent, render} from '@testing-library/react'
import React from 'react'
import {vi} from 'vitest'

import Dropdown from '../Dropdown'

describe('Dropdown', () => {
  it('supports arrow navigation, skips disabled items, and returns focus after selection', () => {
    const onSelect = vi.fn()
    const view = render(
      <Dropdown id='versions' onSelect={onSelect} title='Versions'>
        <Dropdown.Header>Choose a version</Dropdown.Header>
        <Dropdown.Item eventKey={1} selected>Version 1</Dropdown.Item>
        <Dropdown.Item disabled eventKey={2}>Version 2</Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Item eventKey={3}>Version 3</Dropdown.Item>
      </Dropdown>
    )
    const toggle = view.getByRole('button', {name: 'Versions'})
    toggle.focus()
    fireEvent.keyDown(toggle, {key: 'ArrowDown'})
    const first = view.getByRole('menuitem', {name: 'Version 1'})
    expect(document.activeElement).toBe(first)
    expect(first.getAttribute('aria-current')).toBe('true')
    fireEvent.keyDown(first, {key: 'ArrowDown'})
    const third = view.getByRole('menuitem', {name: 'Version 3'})
    expect(document.activeElement).toBe(third)
    fireEvent.click(third)
    expect(onSelect).toHaveBeenCalledWith(3)
    expect(view.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(toggle)
  })

  it('closes on Escape or an outside click and forwards keyless actions separately', () => {
    const onAction = vi.fn()
    const onSelect = vi.fn()
    const view = render(
      <Dropdown id='compare' onSelect={onSelect} title='Compare versions'>
        <Dropdown.Item onClick={onAction}>Exit comparison</Dropdown.Item>
      </Dropdown>
    )
    const toggle = view.getByRole('button', {name: 'Compare versions'})
    fireEvent.click(toggle)
    fireEvent.keyDown(view.getByRole('menuitem'), {key: 'Escape'})
    expect(view.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(toggle)

    fireEvent.click(toggle)
    fireEvent.pointerDown(document.body)
    expect(view.queryByRole('menu')).toBeNull()

    fireEvent.click(toggle)
    fireEvent.click(view.getByRole('menuitem', {name: 'Exit comparison'}))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })
})
