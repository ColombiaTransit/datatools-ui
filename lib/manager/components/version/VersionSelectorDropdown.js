// @flow

import * as React from 'react'

import Dropdown from '../../../common/components/Dropdown'
import {getComponentMessages} from '../../../common/util/config'
import type { FeedVersionSummary } from '../../../types'

import VersionRetrievalBadge from './VersionRetrievalBadge'

type Props = {
  dropdownProps: any,
  extraOptions?: ?Array<{onClick: () => void, text: string}>,
  header?: string,
  itemFormatter: (FeedVersionSummary, ?FeedVersionSummary) => React.Node,
  title: React.Node,
  // Indicates which version is active in the feed version navigator.
  version?: FeedVersionSummary,
  versions: ?Array<FeedVersionSummary>
}

export const DefaultItemFormatter = (version: FeedVersionSummary, activeVersion: ?FeedVersionSummary) => (
  <Dropdown.Item
    eventKey={version.version}
    key={version.id}
    selected={Boolean(activeVersion && version.id === activeVersion.id)}
  >
    {version.version}. {version.name}{' '}
    <VersionRetrievalBadge version={version} />
  </Dropdown.Item>
)

export default function VersionSelectorDropdown (props: Props) {
  const {
    dropdownProps,
    extraOptions,
    header,
    itemFormatter,
    title,
    version,
    versions
  } = props

  const messages = getComponentMessages('VersionSelectorDropdown')

  const versionsSorted = versions
    ? versions.slice(0).reverse()
    : []
  return (
    <Dropdown {...dropdownProps} menuClassName='scrollable-dropdown' title={title}>
      {header && <Dropdown.Header>{header}</Dropdown.Header>}
      {versionsSorted.length > 0
        ? versionsSorted.map(v => itemFormatter(v, version))
        : <Dropdown.Item disabled>{messages('noVersions')}</Dropdown.Item>}

      {extraOptions && <Dropdown.Divider />}
      {extraOptions && extraOptions.map((option, i) => (
        <Dropdown.Item key={i} onClick={option.onClick}>{option.text}</Dropdown.Item>
      ))}
    </Dropdown>
  )
}

VersionSelectorDropdown.defaultProps = {
  dropdownProps: {
    onSelect: (key: number | string) => console.log(`selected ${key}`)
  },
  itemFormatter: DefaultItemFormatter
}
