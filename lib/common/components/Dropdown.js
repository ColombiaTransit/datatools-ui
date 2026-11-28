// @flow

import React, {Component, createContext, type Node} from 'react'

import Icon from './Icon'

type ItemProps = {
  'data-test-id'?: string,
  children?: Node,
  disabled?: boolean,
  eventKey?: ?(number | string),
  onClick?: () => mixed,
  selected?: boolean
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

function Header ({children}: {children: Node}) {
  return <div className='dropdown-header' role='presentation'>{children}</div>
}

function Divider () {
  return <div className='divider' role='separator' />
}

type Props = {
  bsSize?: string,
  bsStyle?: string,
  children?: Node,
  disabled?: boolean,
  id: string,
  menuClassName?: string,
  onSelect?: (any) => mixed,
  title: Node
}

type State = {
  open: boolean
}

const SIZE_CLASSES: {[string]: string} = {large: 'btn-lg', small: 'btn-sm', xsmall: 'btn-xs'}

export default class Dropdown extends Component<Props, State> {
  static Divider = Divider
  static Header = Header
  static Item = Item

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
    ? Array.from<Element>(this.root.querySelectorAll('button[role="menuitem"]:not(:disabled)'))
    : []

  _open = (focusLast: boolean = false) => {
    this.setState({open: true}, () => {
      const items = this._menuItems()
      const item = focusLast ? items[items.length - 1] : items[0]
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
    if (key === 'Tab') {
      this._close(true)
      return
    }
    if (key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      this._close(true)
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return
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
    const {bsSize, bsStyle = 'default', children, disabled, id, menuClassName, title} = this.props
    const {open} = this.state
    const menuId = `${id}-menu`
    const toggleClasses = ['btn', `btn-${bsStyle}`, 'dropdown-toggle', bsSize && SIZE_CLASSES[bsSize]]
    const menuClasses = ['dropdown-menu', menuClassName].filter(Boolean).join(' ')
    return (
      <div className={`dropdown btn-group${open ? ' open' : ''}`} ref={this._setRoot}>
        <button
          aria-controls={open ? menuId : undefined}
          aria-expanded={open}
          aria-haspopup='menu'
          className={toggleClasses.filter(Boolean).join(' ')}
          disabled={disabled}
          id={id}
          onClick={this._onToggle}
          onKeyDown={this._onToggleKeyDown}
          ref={this._setToggle}
          type='button'
        >
          {title}{' '}<span aria-hidden='true' className='caret' />
        </button>
        {open && (
          <div aria-labelledby={id} className={menuClasses} id={menuId} onKeyDown={this._onMenuKeyDown} role='menu' tabIndex={-1}>
            <MenuContext.Provider value={this._select}>{children}</MenuContext.Provider>
          </div>
        )}
      </div>
    )
  }
}
