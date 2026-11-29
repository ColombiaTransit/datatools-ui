import {fireEvent, render} from '@testing-library/react'
import React from 'react'
import {MemoryRouter, Route, Routes} from 'react-router-dom'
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
    expect(first.classList.contains('dropdown-item')).toBe(true)
    expect(first.classList.contains('active')).toBe(true)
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
  it('lets a filter form keep focus and stay open while its controls are used', () => {
    const view = render(
      <Dropdown form id='labels' title='Filter by labels'>
        <select aria-label='Matches' defaultValue='any'>
          <option value='any'>Any</option>
          <option value='all'>All</option>
        </select>
        <label htmlFor='test-city'><input id='test-city' type='checkbox' /> City</label>
        <label htmlFor='test-bus'><input id='test-bus' type='checkbox' /> Bus</label>
      </Dropdown>
    )
    const toggle = view.getByRole('button', {name: 'Filter by labels'})
    fireEvent.click(toggle)
    const select = view.getByRole('combobox')
    expect(document.activeElement).toBe(select)
    fireEvent.change(select, {target: {value: 'all'}})
    fireEvent.click(view.getByRole('checkbox', {name: 'City'}))
    fireEvent.click(view.getByRole('checkbox', {name: 'Bus'}))
    expect(view.getByRole('dialog', {name: 'Filter by labels'})).toBeTruthy()
    fireEvent.keyDown(select, {key: 'Escape'})
    expect(view.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(toggle)
  })
  it('keeps the split action separate and navigates from a menu link', () => {
    const onPrimary = vi.fn()
    const onOpen = vi.fn()
    const view = render(
      <MemoryRouter>
        <Dropdown
          dropup
          id='deployment'
          label='Deployment actions'
          leading={<button onClick={onPrimary} type='button'>Preview</button>}
          onOpen={onOpen}
          pullRight
        >
          <Dropdown.Link to='/admin/servers'>Manage servers</Dropdown.Link>
        </Dropdown>
        <Routes>
          <Route element={<p>Server management</p>} path='/admin/servers' />
        </Routes>
      </MemoryRouter>
    )
    fireEvent.click(view.getByRole('button', {name: 'Preview'}))
    expect(onPrimary).toHaveBeenCalledTimes(1)
    expect(view.queryByRole('menu')).toBeNull()

    const toggle = view.getByRole('button', {name: 'Deployment actions'})
    fireEvent.keyDown(toggle, {key: 'ArrowDown'})
    const menu = view.getByRole('menu')
    expect(menu.getAttribute('data-bs-popper')).toBe('static')
    expect(menu.classList.contains('dropdown-menu-end')).toBe(true)
    expect(menu.parentElement.classList.contains('dropup')).toBe(true)
    const item = view.getByRole('menuitem', {name: 'Manage servers'})
    expect(document.activeElement).toBe(item)
    expect(item.classList.contains('dropdown-item')).toBe(true)
    expect(onOpen).toHaveBeenCalledTimes(1)
    fireEvent.click(item)
    expect(view.getByText('Server management')).toBeTruthy()
    expect(view.queryByRole('menu')).toBeNull()
  })
})
