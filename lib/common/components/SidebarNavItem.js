// @flow

import Icon from './Icon'
import React, { Component } from 'react'
import { Link } from 'react-router-dom'
import {Tooltip} from 'react-bootstrap'
import {OverlayTrigger} from './BootstrapComponents'

import type { Props as ContainerProps } from '../containers/ActiveSidebarNavItem'

import { POPOVER } from './Sidebar'

export type Props = ContainerProps & {
  buttonRef?: (?HTMLButtonElement) => void,
  disabled?: boolean,
  expanded: boolean,
  image?: ?string,
  keyName?: $Values<typeof POPOVER>,
  loading?: boolean,
  onClick?: ?$Values<typeof POPOVER> => any,
  popupExpanded?: boolean
}

export default class SidebarNavItem extends Component<Props> {
  _onClick = () => {
    const { onClick, keyName } = this.props
    if (onClick) {
      onClick(keyName)
    }
  }

  render () {
    const {
      active,
      buttonRef,
      disabled,
      expanded,
      image,
      icon,
      loading,
      label,
      link,
      popupExpanded
    } = this.props
    const className = [
      'sidebar-nav-item flex-shrink-0',
      active ? 'is-active' : '',
      expanded ? '' : 'justify-content-center'
    ].filter(Boolean).join(' ')
    const contents = (
      <>
        <NavIcon icon={icon} image={image} loading={loading} />
        {expanded && <span className='sidebar-nav-label'>{label}</span>}
      </>
    )
    const navItem = link && !disabled
      ? <Link
        aria-current={active ? 'page' : undefined}
        aria-label={label}
        className={className}
        data-test-id={this.props['data-test-id']}
        to={link}
      >
        {contents}
      </Link>
      : <button
        aria-expanded={popupExpanded}
        aria-haspopup={popupExpanded === undefined ? undefined : 'dialog'}
        aria-label={label}
        className={className}
        data-test-id={this.props['data-test-id']}
        disabled={disabled}
        onClick={link ? undefined : this._onClick}
        ref={buttonRef}
        type='button'
      >
        {contents}
      </button>
    const target = disabled
      ? <div className='link-disabled'>{navItem}</div>
      : navItem
    return expanded
      ? target
      : <OverlayTrigger overlay={<Tooltip id={label}>{label}</Tooltip>}>
        {target}
      </OverlayTrigger>
  }
}

type IconProps = {
  icon: string,
  image: ?string,
  loading: ?boolean
}

class NavIcon extends Component<IconProps> {
  render () {
    const {icon, image, loading} = this.props
    return image
      ? <span className='SidebarNavItemImage'>
        <img alt='' width={40} height={40} src={image} />
      </span>
      : <span className='SidebarNavItemIcon' aria-hidden='true'>
        <Icon
          type={icon}
          size='lg'
          className={loading ? 'fa-spin fa-lg' : 'fa-lg'} />
      </span>
  }
}
