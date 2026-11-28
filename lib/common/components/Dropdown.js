// @flow

import React, {Component, createContext, type Node} from 'react'
import {Link} from 'react-router-dom'

import Icon from './Icon'

type ItemProps = {
  'data-test-id'?: string,
  children?: Node,
  disabled?: boolean,
  eventKey?: ?(number | string),
  id?: string,
  onClick?: () => mixed,
  selected?: boolean,
  style?: {[string]: number | string},
  title?: string
}

type MenuSelection = (eventKey: ?(number | string), onClick?: () => mixed) => void

const MenuContext = createContext<MenuSelection>(() => {})

function Item ({children, disabled, eventKey, onClick, selected, ...props}: ItemProps) {
  return (
    <MenuContext.Consumer>
      {select => (
        <div role='none'>
          <button
            {...props}
            aria-current={selected ? 'true' : undefined}
            className='datatools-dropdown-item'
            disabled={disabled}
            onClick={() => select(eventKey, onClick)}
            role='menuitem'
            tabIndex={-1}
            type='button'
          >
            {selected && <Icon className='datatools-dropdown-check' type='check' />}
            {children}
          </button>
        </div>
      )}
    </MenuContext.Consumer>
  )
}

function MenuLink ({children, to}: {children: Node, to: string}) {
  return (
    <MenuContext.Consumer>
      {select => (
        <Link className='datatools-dropdown-item' onClick={() => select(null)} role='menuitem' tabIndex={-1} to={to}>
          {children}
        </Link>
      )}
    </MenuContext.Consumer>
  )
}

function Header ({children}: {children: Node}) {
  return <div className='dropdown-header' role='presentation'>{children}</div>
}

function Divider () {
  return <div className='divider' role='separator' />
}

type Style = {[string]: number | string}

type Props = {
  'data-test-id'?: string,
  bsSize?: string,
  bsStyle?: string,
  buttonTitle?: string,
  children?: Node,
  disabled?: boolean,
  dropup?: boolean,
  form?: boolean,
  groupStyle?: Style,
  id: string,
  inputGroup?: boolean,
  label?: string,
  leading?: Node,
  menuClassName?: string,
  menuStyle?: Style,
  onOpen?: () => mixed,
  onSelect?: (any) => mixed,
  pullRight?: boolean,
  style?: Style,
  title?: Node
}

type State = {
  open: boolean
}

const SIZE_CLASSES: {[string]: string} = {large: 'btn-lg', small: 'btn-sm', xsmall: 'btn-xs'}

export default class Dropdown extends Component<Props, State> {
  static Divider = Divider
  static Header = Header
  static Item = Item
  static Link = MenuLink

  root: ?HTMLElement = null
  toggle: ?HTMLElement = null
  state = {open: false}

  componentDidUpdate (prevProps: Props, prevState: State) {
    const {open} = this.state
    if (open !== prevState.open) {
      if (open) {
        document.addEventListener('pointerdown', this._onOutsideInteraction)
        document.addEventListener('focusin', this._onOutsideInteraction)
      } else {
        document.removeEventListener('pointerdown', this._onOutsideInteraction)
        document.removeEventListener('focusin', this._onOutsideInteraction)
      }
    }
    if (open && this.props.disabled) this._close()
  }

  componentWillUnmount () {
    document.removeEventListener('pointerdown', this._onOutsideInteraction)
    document.removeEventListener('focusin', this._onOutsideInteraction)
  }

  _setRoot = (element: ?HTMLElement) => {
    this.root = element
  }

  _setToggle = (element: ?HTMLElement) => {
    this.toggle = element
  }

  _menuItems = () => this.root
    ? Array.from<Element>(this.root.querySelectorAll('[role="menuitem"]:not(:disabled)'))
    : []

  _open = (focusLast: boolean = false) => {
    const {form, onOpen} = this.props
    if (!this.state.open && onOpen) onOpen()
    this.setState({open: true}, () => {
      const root = this.root
      if (!root) return
      const popup = root.querySelector('.dropdown-menu')
      const items = this._menuItems()
      const item = form && popup
        ? popup.querySelector('select:not(:disabled), input:not(:disabled), button:not(:disabled)') || popup
        : focusLast ? items[items.length - 1] : items[0]
      if (item instanceof HTMLElement) item.focus()
    })
  }

  _close = (restoreFocus: boolean = false) => {
    if (restoreFocus && this.toggle) this.toggle.focus()
    if (this.state.open) this.setState({open: false})
  }

  _onOutsideInteraction = (event: Event) => {
    const {root} = this
    const {target} = event
    if (root && target instanceof Element && !root.contains(target)) {
      this._close()
    }
  }

  _onToggle = () => {
    if (this.state.open) this._close(true)
    else this._open()
  }

  _onToggleKeyDown = (event: SyntheticKeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      this._open(event.key === 'ArrowUp')
    } else if (event.key === 'Escape' && this.state.open) {
      event.stopPropagation()
      this._close(true)
    }
  }

  _onMenuKeyDown = (event: SyntheticKeyboardEvent<HTMLElement>) => {
    const {key} = event
    if (key === 'Tab' && !this.props.form) {
      this._close(true)
      return
    }
    if (key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      this._close(true)
      return
    }
    if (this.props.form || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return
    event.preventDefault()
    const items = this._menuItems()
    if (items.length === 0) return
    const current = items.findIndex(item => item === document.activeElement)
    let next
    switch (key) {
      case 'Home':
        next = 0
        break
      case 'End':
        next = items.length - 1
        break
      case 'ArrowUp':
        next = current <= 0 ? items.length - 1 : current - 1
        break
      default:
        next = (current + 1) % items.length
    }
    const item = items[next]
    if (item instanceof HTMLElement) item.focus()
  }

  _select: MenuSelection = (eventKey, onClick) => {
    this._close(true)
    if (onClick) onClick()
    if (eventKey != null && this.props.onSelect) this.props.onSelect(eventKey)
  }

  render () {
    const {
      bsSize, bsStyle = 'default', buttonTitle, children, disabled, dropup, form, groupStyle, id,
      inputGroup, label, leading, menuClassName, menuStyle, pullRight, style, title
    } = this.props
    const {open} = this.state
    const menuId = `${id}-menu`
    const popupRole = form ? 'dialog' : 'menu'
    const rootClasses = ['dropdown', 'btn-group', dropup && 'dropup', open && 'open', inputGroup && 'input-group-btn']
    const toggleClasses = ['btn', `btn-${bsStyle}`, 'dropdown-toggle', bsSize && SIZE_CLASSES[bsSize]]
    const menuClasses = ['dropdown-menu', pullRight && 'dropdown-menu-right', menuClassName]
    return (
      <div className={rootClasses.filter(Boolean).join(' ')} ref={this._setRoot} style={groupStyle}>
        {leading}
        <button
          aria-controls={open ? menuId : undefined}
          aria-expanded={open}
          aria-haspopup={popupRole}
          aria-label={label}
          className={toggleClasses.filter(Boolean).join(' ')}
          data-test-id={this.props['data-test-id']}
          disabled={disabled}
          id={id}
          onClick={this._onToggle}
          onKeyDown={this._onToggleKeyDown}
          ref={this._setToggle}
          style={style}
          title={buttonTitle}
          type='button'
        >
          {title}{' '}<span aria-hidden='true' className='caret' />
        </button>
        {open && (
          // The computed role is 'menu' for actions or 'dialog' for filter controls.
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions
          <div
            aria-labelledby={id}
            className={menuClasses.filter(Boolean).join(' ')}
            id={menuId}
            onKeyDown={this._onMenuKeyDown}
            role={popupRole}
            style={menuStyle}
            tabIndex={-1}
          >
            <MenuContext.Provider value={this._select}>{children}</MenuContext.Provider>
          </div>
        )}
      </div>
    )
  }
}
