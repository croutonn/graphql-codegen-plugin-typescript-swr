import { buildSchema } from 'graphql'
import { describe, expect, it } from 'vitest'

import { validate } from '../src/index'

describe('validate', () => {
  const schema = buildSchema('type Query { status: String }')
  const extensionError =
    'Plugin "typescript-swr" requires extension to be ".ts"!'

  const codegenInfo = (outputFile: string) => ({
    outputFile,
    allPlugins: [],
    pluginContext: {},
  })

  it('accepts a legacy TypeScript output filename', async () => {
    await expect(
      validate(schema, [], {}, 'sdk.ts', [])
    ).resolves.toBeUndefined()
  })

  it('accepts a TypeScript output filename in the Codegen info object', async () => {
    await expect(
      validate(schema, [], {}, codegenInfo('sdk.ts'))
    ).resolves.toBeUndefined()
  })

  it('rejects a legacy non-TypeScript output filename', async () => {
    await expect(validate(schema, [], {}, 'sdk.js', [])).rejects.toThrow(
      extensionError
    )
  })

  it('rejects a non-TypeScript output filename in the Codegen info object', async () => {
    await expect(
      validate(schema, [], {}, codegenInfo('sdk.js'))
    ).rejects.toThrow(extensionError)
  })
})
