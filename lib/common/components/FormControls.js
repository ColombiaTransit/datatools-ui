import React, {Children, createContext, forwardRef, isValidElement, useContext} from 'react'

const FormGroupContext = createContext({})
const SIZES = {large: 'lg', small: 'sm', xsmall: 'xs'}
const FEEDBACK_ICONS = {success: 'check', warning: 'warning', error: 'remove'}

function classes (...names) {
  return names.filter(Boolean).join(' ')
}

function sizeClass (prefix, size) {
  return size && `${prefix}-${SIZES[size] || size}`
}

export const Button = forwardRef(function Button ({
  active, block, bsClass = 'btn', bsSize, bsStyle = 'default', children, className, componentClass,
  disabled, href, onClick, onKeyDown, role, style, tabIndex, type = 'button', ...props
}, ref) {
  const buttonClass = classes(
    className, bsClass, `${bsClass}-${bsStyle}`, sizeClass(bsClass, bsSize),
    active && 'active', block && `${bsClass}-block`
  )
  if (href && href.trim() !== '#') {
    return (
      <a
        {...props}
        aria-disabled={disabled || undefined}
        className={classes(buttonClass, disabled && 'disabled')}
        href={href}
        onClick={event => {
          if (disabled) {
            event.preventDefault()
            event.stopPropagation()
          } else if (onClick) {
            onClick(event)
          }
        }}
        onKeyDown={onKeyDown}
        ref={ref}
        role={role}
        style={disabled ? {...style, pointerEvents: 'none'} : style}
        tabIndex={disabled ? -1 : tabIndex}
      >
        {children}
      </a>
    )
  }

  const Tag = componentClass || 'button'
  return (
    <Tag
      {...props}
      className={buttonClass}
      disabled={disabled}
      onClick={onClick}
      onKeyDown={onKeyDown}
      ref={ref}
      role={role}
      style={style}
      tabIndex={tabIndex}
      type={type}
    >
      {children}
    </Tag>
  )
})

export function ButtonGroup ({block, bsSize, className, justified, vertical, ...props}) {
  return <div {...props} className={classes(
    vertical ? 'btn-group-vertical' : 'btn-group',
    sizeClass('btn-group', bsSize), className, block && 'btn-block', justified && 'btn-group-justified'
  )} />
}

export function ButtonToolbar ({className, ...props}) {
  return <div {...props} className={classes('btn-toolbar', className)} role='toolbar' />
}

export function Form ({className, componentClass: Tag = 'form', horizontal, inline, ...props}) {
  return <Tag {...props} className={classes(className, horizontal && 'form-horizontal', inline && 'form-inline')} />
}

export function FormControl ({
  bsSize, className, componentClass: Tag = 'input', id, inputRef, type, ...props
}) {
  const {controlId} = useContext(FormGroupContext)
  return (
    <Tag
      {...props}
      className={classes(className, type !== 'file' && (Tag === 'select' ? 'form-select' : 'form-control'), sizeClass('input', bsSize))}
      id={id === undefined ? controlId : id}
      ref={inputRef}
      type={Tag === 'input' ? type : undefined}
    />
  )
}

function Feedback ({className, ...props}) {
  const {validationState} = useContext(FormGroupContext)
  const icon = FEEDBACK_ICONS[validationState]
  return icon
    ? <span {...props} aria-hidden='true' className={classes('form-control-feedback fa', `fa-${icon}`, className)} />
    : null
}

FormControl.Feedback = Feedback

function hasFeedback (children) {
  return Children.toArray(children).some(child =>
    isValidElement(child) && (child.type === Feedback || hasFeedback(child.props.children))
  )
}

export function FormGroup ({bsSize, children, className, controlId, validationState, ...props}) {
  return (
    <FormGroupContext.Provider value={{controlId, validationState}}>
      <div {...props} className={classes(
        'form-group', className, sizeClass('form-group', bsSize),
        validationState && `has-${validationState}`, hasFeedback(children) && 'has-feedback'
      )}>
        {children}
      </div>
    </FormGroupContext.Provider>
  )
}

export const ControlLabel = forwardRef(function ControlLabel ({className, htmlFor, srOnly, ...props}, ref) {
  const {controlId} = useContext(FormGroupContext)
  return (
    // Some control labels wrap their field while others take the form group's controlId.
    // eslint-disable-next-line jsx-a11y/label-has-for
    <label {...props} className={classes('control-label', className, srOnly && 'visually-hidden')} htmlFor={htmlFor === undefined ? controlId : htmlFor} ref={ref} />
  )
})

export function HelpBlock ({className, ...props}) {
  return <span {...props} className={classes('help-block', className)} />
}

function ChoiceInput ({
  bsStyle: ignoredStyle, children, className, disabled, inline, inputRef, rootRef, style, title, type, validationState, ...props
}) {
  const label = (
    // eslint-disable-next-line jsx-a11y/label-has-for
    <label ref={inline ? rootRef : undefined} className={inline ? classes(`${type}-inline`, className, disabled && 'disabled') : undefined} style={inline ? style : undefined} title={title}>
      <input {...props} disabled={disabled} ref={inputRef} type={type} />
      {children}
    </label>
  )
  return inline
    ? label
    : <div className={classes(type, className, disabled && 'disabled', validationState && `has-${validationState}`)} ref={rootRef} style={style}>{label}</div>
}

export const Checkbox = forwardRef(function Checkbox (props, ref) {
  return <ChoiceInput {...props} rootRef={ref} type='checkbox' />
})

export function Radio (props) {
  return <ChoiceInput {...props} type='radio' />
}

export function InputGroup ({bsSize, className, ...props}) {
  return <span {...props} className={classes('input-group', sizeClass('input-group', bsSize), className)} />
}

InputGroup.Addon = function InputGroupAddon ({className, ...props}) {
  return <span {...props} className={classes('input-group-addon', className)} />
}

InputGroup.Button = function InputGroupButton ({className, ...props}) {
  return <span {...props} className={classes('input-group-btn', className)} />
}
