import React, {forwardRef} from 'react'
import {
  Alert as BootstrapAlert,
  Badge as BootstrapBadge,
  ListGroup,
  Nav as BootstrapNav,
  OverlayTrigger as BootstrapOverlayTrigger,
  Popover as BootstrapPopover,
  Tabs as BootstrapTabs,
  Tooltip as BootstrapTooltip
} from 'react-bootstrap'

import Icon from './Icon'

export const Tooltip = forwardRef(function Tooltip ({positionTop, style, ...props}, ref) {
  return <BootstrapTooltip {...props} ref={ref} style={positionTop === undefined ? style : {...style, top: positionTop}} />
})

export function Alert ({bsStyle = 'info', ...props}) {
  return <BootstrapAlert {...props} variant={bsStyle} />
}

export function Badge (props) {
  return <BootstrapBadge {...props} bg='secondary' pill />
}

export const Label = forwardRef(function Label ({bsStyle = 'default', ...props}, ref) {
  const variant = bsStyle === 'default' ? 'secondary' : bsStyle
  return <BootstrapBadge {...props} bg={variant} ref={ref} text={variant === 'warning' ? 'dark' : undefined} />
})

export function ListGroupItem ({bsStyle, children, header, href, onClick, ...props}) {
  return (
    <ListGroup.Item {...props} action={Boolean(href || onClick)} href={href} onClick={onClick} variant={bsStyle || undefined}>
      {header && <h4 className='list-group-item-heading'>{header}</h4>}
      {children}
    </ListGroup.Item>
  )
}

const FONT_AWESOME_ICONS = {
  alert: 'warning',
  camera: 'camera',
  check: 'check',
  comment: 'comment',
  edit: 'pencil-square-o',
  export: 'external-link',
  'eye-close': 'eye-slash',
  'eye-open': 'eye',
  fullscreen: 'arrows-alt',
  'log-in': 'sign-in',
  'option-horizontal': 'ellipsis-h',
  'question-sign': 'question-circle',
  save: 'floppy-o',
  time: 'clock-o'
}

export const InterfaceIcon = forwardRef(function InterfaceIcon ({glyph, ...props}, ref) {
  return <Icon {...props} ref={ref} type={FONT_AWESOME_ICONS[glyph] || glyph} />
})

export function Nav ({bsStyle, justified, ...props}) {
  return <BootstrapNav {...props} justify={justified} variant={bsStyle} />
}

export const NavItem = forwardRef(function NavItem (props, ref) {
  return (
    <BootstrapNav.Item>
      <BootstrapNav.Link as='button' type='button' {...props} ref={ref} />
    </BootstrapNav.Item>
  )
})

export function Tabs ({bsStyle, style, ...props}) {
  return (
    <div style={style}>
      <BootstrapTabs {...props} transition={false} variant={bsStyle} />
    </div>
  )
}

export function OverlayTrigger ({children, overlay, placement = 'right', ...props}) {
  return overlay
    ? <BootstrapOverlayTrigger {...props} flip overlay={overlay} placement={placement}>{children}</BootstrapOverlayTrigger>
    : children
}

export const Popover = forwardRef(function Popover ({arrowOffsetTop, children, title, arrowProps, ...props}, ref) {
  return (
    <BootstrapPopover
      {...props}
      arrowProps={arrowOffsetTop === undefined ? arrowProps : {style: {top: arrowOffsetTop}}}
      ref={ref}
    >
      {title && <BootstrapPopover.Header as='h3'>{title}</BootstrapPopover.Header>}
      <BootstrapPopover.Body>{children}</BootstrapPopover.Body>
    </BootstrapPopover>
  )
})
