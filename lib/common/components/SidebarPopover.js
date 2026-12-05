// @flow

import * as React from 'react'
import {Overlay, Popover} from 'react-bootstrap'

type Props = {
  children: React.Node,
  close: () => void,
  expanded?: boolean,
  fixedHeight?: number,
  id: string,
  target: () => ?HTMLElement,
  title?: ?string,
  visible?: boolean,
  width?: number
}

const popperConfig = {
  strategy: 'fixed',
  modifiers: [{name: 'preventOverflow', options: {padding: 8}}]
}

export default function SidebarPopover ({
  children, close, expanded, fixedHeight, id, target, title, visible, width = 276
}: Props) {
  const dismiss = () => {
    close()
    const trigger = target()
    if (trigger) trigger.focus()
  }
  return (
    <Overlay placement='right' popperConfig={popperConfig} show={visible} target={target} transition={false}>
      <Popover
        aria-label={title || undefined}
        id={id}
        onKeyDown={event => {
          if (event.key === 'Escape') dismiss()
        }}
        role='dialog'
        style={{
          height: fixedHeight,
          maxWidth: expanded ? 'calc(100vw - 9rem)' : 'calc(100vw - 4rem)',
          width
        }}
      >
        <Popover.Header as='div' className='d-flex align-items-center justify-content-between gap-2'>
          <span className='text-break'>{title}</span>
          <button aria-label='Close' className='btn-close' onClick={dismiss} type='button' />
        </Popover.Header>
        <Popover.Body>{children}</Popover.Body>
      </Popover>
    </Overlay>
  )
}
