import React from 'react'
import {act, fireEvent, render, waitFor} from '@testing-library/react'
import {vi} from 'vitest'

import EditorInput from '../EditorInput'

function renderBrandingField () {
  const uploadBrandingAsset = vi.fn()
  const {container, getByRole} = render(
    <EditorInput
      activeComponent='agency'
      activeEntity={{id: 42}}
      approveGtfsDisabled={false}
      feedSource={{id: 'feed'}}
      field={{name: 'agency_branding_url', inputType: 'URL'}}
      isNotValid={false}
      uploadBrandingAsset={uploadBrandingAsset} />
  )
  return {
    input: container.querySelector('input[type="file"]'),
    dropzone: getByRole('button'),
    uploadBrandingAsset
  }
}

it('uploads one image from the branding file picker and ignores rejected files', async () => {
  const {input, uploadBrandingAsset} = renderBrandingField()
  expect(input.accept).toBe('image/*')
  expect(input.multiple).toBe(false)

  const text = new File(['text'], 'notes.txt', {type: 'text/plain'})
  await act(async () => fireEvent.change(input, {target: {files: [text]}}))
  expect(uploadBrandingAsset).not.toHaveBeenCalled()

  const image = new File(['image'], 'logo.png', {type: 'image/png'})
  fireEvent.change(input, {target: {files: [image]}})
  await waitFor(() => expect(uploadBrandingAsset).toHaveBeenCalledWith('feed', 42, 'agency', image))
  expect(uploadBrandingAsset).toHaveBeenCalledTimes(1)
})

it('uploads an image dropped onto the branding field', async () => {
  const {dropzone, uploadBrandingAsset} = renderBrandingField()
  const image = new File(['image'], 'logo.png', {type: 'image/png'})

  fireEvent.drop(dropzone, {
    dataTransfer: {
      files: [image],
      items: [{kind: 'file', type: image.type, getAsFile: () => image}],
      types: ['Files']
    }
  })

  await waitFor(() => expect(uploadBrandingAsset).toHaveBeenCalledWith('feed', 42, 'agency', image))
})
