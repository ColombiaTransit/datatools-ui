// @flow

import React, {forwardRef} from 'react'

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
