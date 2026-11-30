import React from 'react'
import {act, fireEvent, render, waitFor} from '@testing-library/react'
import {vi} from 'vitest'

import EditorInput from '../EditorInput'

afterEach(() => vi.unstubAllGlobals())

function renderBrandingField (useS3Storage = true, component = 'agency') {
  vi.stubGlobal('DT_CONFIG', {
    ...window.DT_CONFIG,
    application: {data: {use_s3_storage: useS3Storage}}
  })
  const uploadBrandingAsset = vi.fn()
  const onChange = vi.fn()
  const {container, getByRole, queryByRole} = render(
    <EditorInput
      activeComponent={component}
      activeEntity={{id: 42}}
      approveGtfsDisabled={false}
      feedSource={{id: 'feed'}}
      currentValue='https://example.org/logo.jpg'
      field={{name: component + '_branding_url', inputType: 'URL'}}
      isNotValid={false}
      onChange={onChange}
      uploadBrandingAsset={uploadBrandingAsset} />
  )
  return {
    input: container.querySelector('input[type="file"]'),
    dropzone: queryByRole('button'),
    onChange,
    urlInput: getByRole('textbox'),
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

it.each(['agency', 'route'])('hides branding uploads without S3 and still edits the %s URL', component => {
  const {dropzone, input, onChange, urlInput} = renderBrandingField(false, component)
  expect(dropzone).toBeNull()
  expect(input).toBeNull()
  expect(urlInput.value).toBe('https://example.org/logo.jpg')

  fireEvent.change(urlInput, {target: {value: 'https://example.org/new-logo.jpg'}})
  expect(onChange).toHaveBeenCalledWith('https://example.org/new-logo.jpg')
})
