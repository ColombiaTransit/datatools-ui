// @flow

import React, {Component, type Node} from 'react'
// $FlowFixMe Flow 0.84 predates React hooks.
import {useCallback} from 'react'
import { shallowEqual } from 'react-pure-render'
import {DndProvider, useDrop} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import * as activeActions from '../../actions/active'
import * as stopStrategiesActions from '../../actions/map/stopStrategies'
import * as tripPatternActions from '../../actions/tripPattern'
import type {GtfsLocation, GtfsStop, Feed, Pattern, PatternStop} from '../../../types'

import PatternStopCard, {PATTERN_STOP_DND_TYPE} from './PatternStopCard'
import type {DraggedStop, PatternStopId} from './PatternStopCard'

type Props = {
  activePattern: Pattern,
  addStopToPattern: typeof stopStrategiesActions.addStopToPattern,
  feedSource: Feed,
  locationGroups: Array<GtfsLocation>,
  locations: Array<GtfsLocation>,
  patternEdited: boolean,
  patternStop: {id: ?any, index: ?number},
  removeStopFromPattern: typeof stopStrategiesActions.removeStopFromPattern,
  saveActiveGtfsEntity: typeof activeActions.saveActiveGtfsEntity,
  setActiveEntity: typeof activeActions.setActiveEntity,
  setActiveStop: typeof tripPatternActions.setActiveStop,
  status: any,
  stops: Array<GtfsStop>,
  updateActiveGtfsEntity: typeof activeActions.updateActiveGtfsEntity,
  updatePatternStops: typeof tripPatternActions.updatePatternStops,
  updateShapesAfterPatternReorder: typeof stopStrategiesActions.updateShapesAfterPatternReorder
}

type State = {
  cards: Array<PatternStop>
}

function PatternStopDropArea ({children, onDrop}: {children: Node, onDrop: DraggedStop => void}) {
  const [, drop] = useDrop(() => ({
    accept: PATTERN_STOP_DND_TYPE,
    drop: onDrop
  }), [onDrop])
  const setDropRef = useCallback((node: ?HTMLDivElement) => { drop(node) }, [drop])
  return <div ref={setDropRef}>{children}</div>
}

class PatternStopContainer extends Component<Props, State> {
  state = {cards: this.props.activePattern.patternStops}

  componentDidUpdate (prevProps: Props) {
    if (!shallowEqual(prevProps.activePattern, this.props.activePattern)) {
      this.setState({cards: this.props.activePattern.patternStops})
    }
  }

  dropCard = ({id, originalIndex}: DraggedStop) => {
    const {card, index} = this.findCard(id)
    if (!card || index === originalIndex) return

    const {activePattern, updateShapesAfterPatternReorder} = this.props
    updateShapesAfterPatternReorder(activePattern, [...this.state.cards], card.stopSequence)
  }

  moveCard = (id: PatternStopId, atIndex: number) => {
    this.setState(({cards}) => {
      const index = cards.findIndex(card => card.id === id)
      if (index < 0 || atIndex < 0 || index === atIndex) return null
      const reordered = cards.slice()
      const [card] = reordered.splice(index, 1)
      reordered.splice(atIndex, 0, card)
      return {cards: reordered}
    })
  }

  findCard = (id: PatternStopId) => {
    const {cards} = this.state
    const index = cards.findIndex(card => card.id === id)
    return {card: cards[index], index}
  }

  render () {
    const {
      activePattern,
      addStopToPattern,
      feedSource,
      locations,
      locationGroups,
      patternEdited,
      patternStop,
      removeStopFromPattern,
      saveActiveGtfsEntity,
      setActiveEntity,
      setActiveStop,
      status,
      stops,
      updateActiveGtfsEntity,
      updatePatternStops
    } = this.props
    const { cards } = this.state
    if (!stops) return null
    const stopNotFound = activePattern.patternStops
      .findIndex(ph => ph.id === patternStop.id) === -1

    let cumulativeTravelTime = 0
    return (
      <PatternStopDropArea onDrop={this.dropCard}>
        {cards.map((card, i) => {
          if (!card) {
            return null
          }

          let stop = false
          if (card.stopId !== null) {
            stop = stops.find(st => st.stop_id === card.stopId)
          }
          // Since stops and locations are unified, the stop could also refer to a location
          // IDs exist in one namespace as per the spec
          if (card.locationId !== null) {
            stop = locations.find(l => l.location_id === card.locationId)
          }
          if (card.locationGroupId !== null) {
            stop = locationGroups.find(lg => lg.location_group_id === card.locationGroupId)
          }

          cumulativeTravelTime += card.defaultDwellTime + card.defaultTravelTime

          return (
            // $FlowFixMe
            <PatternStopCard
              active={patternStop.id === card.id || (stopNotFound && patternStop.index === i)}
              activePattern={activePattern}
              addStopToPattern={addStopToPattern}
              cumulativeTravelTime={cumulativeTravelTime}
              feedSource={feedSource}
              findCard={this.findCard}
              id={card.id}
              index={i}
              key={card.id}
              moveCard={this.moveCard}
              patternEdited={patternEdited}
              patternStop={card}
              removeStopFromPattern={removeStopFromPattern}
              saveActiveGtfsEntity={saveActiveGtfsEntity}
              setActiveEntity={setActiveEntity}
              setActiveStop={setActiveStop}
              status={status}
              stop={stop}
              updateActiveGtfsEntity={updateActiveGtfsEntity} // fallback to index if/when id changes
              updatePatternStops={updatePatternStops} />
          )
        })}
      </PatternStopDropArea>
    )
  }
}

export default function PatternStopsWithDragAndDrop (props: Props) {
  return (
    <DndProvider backend={HTML5Backend}>
      <PatternStopContainer {...props} />
    </DndProvider>
  )
}
