import React, {createContext, forwardRef, useContext, useId} from 'react'

const FormGroupContext = createContext({})
const SIZES = {large: 'lg', small: 'sm', xsmall: 'sm'}

export function useFormField () {
  return useContext(FormGroupContext)
}

function classes (...names) {
  return names.filter(Boolean).join(' ')
}

export function sizeClass (prefix, size) {
  return size && `${prefix}-${SIZES[size] || size}`
}

export function buttonVariant (variant) {
  return variant === 'default' ? 'outline-secondary' : variant
}

function validationClass (state) {
  return {error: 'is-invalid', success: 'is-valid', warning: 'border-warning'}[state]
}

export const Button = forwardRef(function Button ({
  active, block, bsClass = 'btn', bsSize, bsStyle = 'default', children, className, componentClass,
  disabled, href, onClick, onKeyDown, role, style, tabIndex, type = 'button', ...props
}, ref) {
  const buttonClass = classes(
    className, bsClass, `${bsClass}-${buttonVariant(bsStyle)}`, sizeClass(bsClass, bsSize),
    active && 'active', block && 'w-100'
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
    sizeClass('btn-group', bsSize), className, (block || justified) && 'w-100', justified && 'datatools-stretch-buttons'
  )} />
}

export function ButtonToolbar ({className, ...props}) {
  return <div {...props} className={classes('btn-toolbar gap-1', className)} role='toolbar' />
}

export function Form ({componentClass: Tag = 'form', ...props}) {
  return <Tag {...props} />
}

export function FormControl ({
  bsSize, className, componentClass: Tag = 'input', id, inputRef, type, ...props
}) {
  const {controlId, groupSize, validationState} = useContext(FormGroupContext)
  const fieldClass = Tag === 'select' ? 'form-select' : 'form-control'
  return (
    <Tag
      aria-invalid={validationState === 'error' || undefined}
      {...props}
      className={classes(
        fieldClass, sizeClass(fieldClass, bsSize || groupSize), validationClass(validationState),
        type === 'color' && 'form-control-color', className
      )}
      id={id === undefined ? controlId : id}
      ref={inputRef}
      type={Tag === 'input' ? type : undefined}
    />
  )
}

export function FormGroup ({bsSize, children, className, controlId, style, validationState, ...props}) {
  const defaultSpacing = style?.margin == null && style?.marginBottom == null
  return (
    <FormGroupContext.Provider value={{controlId, groupSize: bsSize, validationState}}>
      <div
        {...props}
        className={classes(defaultSpacing && 'mb-3', className)}
        data-validation-state={validationState || undefined}
        style={style}
      >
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
    <label {...props} className={classes('form-label', className, srOnly && 'visually-hidden')} htmlFor={htmlFor === undefined ? controlId : htmlFor} ref={ref} />
  )
})

export function HelpBlock ({className, ...props}) {
  const {validationState} = useContext(FormGroupContext)
  return <span {...props} className={classes(validationState === 'error' ? 'invalid-feedback' : 'form-text', 'd-block', className)} />
}

function ChoiceInput ({
  bsStyle: ignoredStyle, children, className, disabled, id, inline, inputRef, rootRef, style, title, type, validationState, ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const {validationState: groupState} = useContext(FormGroupContext)
  const state = validationState || groupState
  const Container = inline ? 'span' : 'div'
  return (
    <Container
      className={classes('form-check', inline && 'form-check-inline', className)}
      ref={rootRef}
      style={style}
      title={title}
    >
      <input
        aria-invalid={state === 'error' || undefined}
        {...props}
        className={classes('form-check-input', validationClass(state))}
        disabled={disabled}
        id={inputId}
        ref={inputRef}
        type={type}
      />
      {children != null && <label className='form-check-label' htmlFor={inputId}>{children}</label>}
    </Container>
  )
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
  return <span {...props} className={classes('input-group-text', className)} />
}
