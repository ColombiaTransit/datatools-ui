// @flow

import Icon from '../../../common/components/Icon'
import React, {Component} from 'react'
import {Button} from '../../../common/components/FormControls'

import Dropdown from '../../../common/components/Dropdown'
import * as stopStrategiesActions from '../../actions/map/stopStrategies'
import type {GtfsLocation, GtfsStop, Pattern, Style, PatternStop} from '../../../types'

type Props = {
  activePattern: Pattern,
  addStopToPattern: typeof stopStrategiesActions.addStopToPattern,
  index?: number, // current pattern stop index (if dropdown shown for current pattern stop)
  label?: string,
  patternStop?: PatternStop, // optional current pattern stop
  size?: string,
  stop: GtfsStop | GtfsLocation,
  style?: Style
}

const DISABLED_MESSAGE = 'Cannot have the same stop appear consecutively in list'

/**
 * Dropdown button that adds a stop as a new pattern stop to the actively
 * selected pattern.
 */
export default class AddPatternStopDropdown extends Component<Props> {
  _addStop = (index?: number) => {
    const {activePattern, addStopToPattern, stop} = this.props
    addStopToPattern(activePattern, stop, index)
  }

  _matchesStopAtIndex = (index: number): boolean => {
    const {activePattern, stop} = this.props
    const patternStopAtIndex = activePattern.patternStops[index]
    if (!stop || !stop.stop_id) {
      return false
    }

    return patternStopAtIndex && patternStopAtIndex.stopId === stop.stop_id
  }

  _onAddToEnd = () => this._addStop()

  _onSelectStop = (key: number) => this._addStop(key)

  render () {
    const {activePattern, index, label, size, stop, style} = this.props
    const {patternStops} = activePattern
    const lastIndex = patternStops.length - 1
    // Check that first/last stop is not already set to this stop.
    let addToEndDisabled = this._matchesStopAtIndex(lastIndex)
    let addToBeginningDisabled = this._matchesStopAtIndex(0)
    // Also, disable end/beginning if the current pattern stop being viewed
    // occupies one of these positions.
    if (typeof index === 'number' && !!stop.stop_id) {
      addToEndDisabled = addToEndDisabled || index >= lastIndex
      addToBeginningDisabled = addToBeginningDisabled || index === 0
    }
    return (
      <Dropdown
        bsSize={size}
        bsStyle='success'
        groupStyle={style}
        id='add-stop-dropdown'
        label='Choose stop position'
        leading={
          <Button
            bsSize={size}
            bsStyle='success'
            data-test-id='add-pattern-stop-button'
            disabled={addToEndDisabled}
            title={addToEndDisabled ? DISABLED_MESSAGE : ''}
            onClick={this._onAddToEnd}>
            <Icon type='plus' /> {label}
          </Button>
        }
        menuStyle={{maxHeight: '200px', overflowY: 'auto'}}
        onSelect={this._onSelectStop}
        pullRight
      >
        <Dropdown.Item
          disabled={addToEndDisabled}
          title={addToEndDisabled ? DISABLED_MESSAGE : ''}
          eventKey={patternStops.length}>
          Add to end (default)
        </Dropdown.Item>
        {patternStops && patternStops.map((s, i) => {
          // addIndex is in "reverse" order. For example:
          // - 5 pattern stops
          // - rendering MenuItem 'Insert at stop #4'
          // - addIndex = 3 = 5 (stops) - 1 (i) - 1
          // - nextIndex = 4
          // - previousIndex = 2
          const addIndex = patternStops.length - i - 1
          const nextIndex = addIndex + 1
          const previousIndex = addIndex - 1
          let disableAdjacent = false
          // If showing the dropdown for the currently selected pattern stop,
          // do not allow adding as an adjacent stop (a pattern should not
          // visit the same stop consecutively).
          if (typeof index === 'number') {
            disableAdjacent = index > previousIndex && index < nextIndex
          }
          // Disable adding stop to current position or directly before
          // current position. nextIndex is OK because inserting the stop at
          // addIndex would move the current stop at addIndex into the
          // nextIndex position, which would serve as a buffer (and avoid
          // having the same stop in consecutive positions).
          const addAtIndexDisabled = disableAdjacent ||
            this._matchesStopAtIndex(previousIndex) ||
            this._matchesStopAtIndex(addIndex)
          // Skip MenuItem if index is the same as the currently selected
          // pattern stop index or it's the zeroth addIndex (Add to
          // beginning handles this case).
          if (index === addIndex || addIndex === 0) {
            return null
          }
          return (
            <Dropdown.Item
              disabled={addAtIndexDisabled}
              title={addAtIndexDisabled ? DISABLED_MESSAGE : ''}
              key={i}
              eventKey={addIndex}>
              Insert as stop #{addIndex + 1}
            </Dropdown.Item>
          )
        })}
        <Dropdown.Item
          disabled={addToBeginningDisabled}
          title={addToBeginningDisabled ? DISABLED_MESSAGE : ''}
          eventKey={0}>
          Add to beginning
        </Dropdown.Item>
      </Dropdown>
    )
  }
}
