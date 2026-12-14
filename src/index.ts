import { extname } from 'path'

import {
  Types,
  PluginValidateFn,
  PluginFunction,
  oldVisit,
} from '@graphql-codegen/plugin-helpers'
import { LoadedFragment } from '@graphql-codegen/visitor-plugin-common'
import { GraphQLSchema, concatAST, Kind, FragmentDefinitionNode } from 'graphql'

import { RawSWRPluginConfig } from './config'
import { SWRVisitor } from './visitor'

export const plugin: PluginFunction<RawSWRPluginConfig> = (
  schema: GraphQLSchema,
  documents: Types.DocumentFile[],
  config: RawSWRPluginConfig
) => {
  const allAst = concatAST(documents.map((v) => v.document))

  const allFragments: LoadedFragment[] = [
    // prettier-ignore
    ...(allAst.definitions.filter(
      (d) => d.kind === Kind.FRAGMENT_DEFINITION
    ) as FragmentDefinitionNode[]).map((fragmentDef) => ({
      node: fragmentDef,
      name: fragmentDef.name.value,
      onType: fragmentDef.typeCondition.name.value,
      isExternal: false,
    })),
    ...(config.externalFragments || []),
  ]

  const visitor = new SWRVisitor(schema, allFragments, config)
  oldVisit(allAst, { leave: visitor })
  return {
    prepend: visitor.getImports(),
    content: visitor.sdkContent,
  }
}

interface ValidationInfo {
  outputFile: string
  allPlugins?: Types.ConfiguredPlugin[]
  pluginContext?: Record<string, unknown>
}

type ValidateSWRPlugin = ((
  schema: GraphQLSchema,
  documents: readonly unknown[],
  config: RawSWRPluginConfig,
  info: ValidationInfo
) => Promise<void>) &
  PluginValidateFn<any>

export const validate: ValidateSWRPlugin = async (
  _schema: GraphQLSchema,
  _documents: readonly unknown[],
  _config: RawSWRPluginConfig,
  output: string | ValidationInfo
) => {
  const outputFile = typeof output === 'string' ? output : output.outputFile
  if (extname(outputFile) !== '.ts') {
    throw new Error(`Plugin "typescript-swr" requires extension to be ".ts"!`)
  }
}

export { SWRVisitor }
