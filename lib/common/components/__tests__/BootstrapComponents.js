import {fireEvent, render} from '@testing-library/react'
import React, {useState} from 'react'
import {Tab} from 'react-bootstrap'

import {Tabs} from '../BootstrapComponents'

function FeedTabs () {
  const [activeKey, setActiveKey] = useState('')
  return (
    <Tabs activeKey={activeKey} id='feed-tabs' mountOnEnter onSelect={setActiveKey} style={{minHeight: '400px'}} unmountOnExit>
      <Tab eventKey='' title='GTFS'>Feed versions</Tab>
      <Tab eventKey='settings' title='Settings'>Feed settings</Tab>
    </Tabs>
  )
}

describe('Tabs', () => {
  it('keeps the feed overview key and applies sizing to the whole tab section', () => {
    const {getByRole, queryByText} = render(<FeedTabs />)
    const tabList = getByRole('tablist')
    expect(tabList.parentElement.style.minHeight).toBe('400px')
    expect(tabList.style.minHeight).toBe('')
    expect(getByRole('tabpanel').textContent).toBe('Feed versions')
    fireEvent.click(getByRole('tab', {name: 'Settings'}))
    expect(getByRole('tabpanel').textContent).toBe('Feed settings')
    expect(queryByText('Feed versions')).toBeNull()
    fireEvent.click(getByRole('tab', {name: 'GTFS'}))
    expect(getByRole('tabpanel').textContent).toBe('Feed versions')
  })
})
