// @flow

import React from 'react'
// $FlowFixMe Flow 0.84 predates the forwardRef declaration used by React 18.
import {forwardRef} from 'react'

type Props = {
  className?: string,
  type: string | null,
  [string]: any
}

const Icon = forwardRef<Props, HTMLElement>(function Icon ({className = '', type, ...attributes}, ref) {
  const iconType = type === null ? 'null' : type
  return <i className={`fa fa-${iconType} fa-fw ${className}`} {...attributes} ref={ref} />
})

export default Icon
