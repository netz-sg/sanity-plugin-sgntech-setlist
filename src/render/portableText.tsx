import type {SetlistValue} from '../lib/types'
import {Setlist, type SetlistProps} from './Setlist'

type SetlistRenderOptions = Omit<SetlistProps, 'value'>

/**
 * Portable Text block renderer for the `setlistBlock` object type.
 *
 * @public
 */
export function SetlistBlock(props: {
  value: SetlistValue
  options?: SetlistRenderOptions
}): React.JSX.Element | null {
  const {value, options} = props
  return <Setlist value={value} {...options} />
}

/**
 * Drop-in `components` fragment for `@portabletext/react`.
 *
 * @public
 */
export const setlistPortableTextComponents = {
  types: {
    setlistBlock: ({value}: {value: SetlistValue}) => <SetlistBlock value={value} />,
  },
}

/**
 * Same as {@link setlistPortableTextComponents}, but for a custom type name or
 * with fixed options — a date formatter and a concert resolver, typically.
 *
 * @public
 */
export function createSetlistPortableTextComponents(
  options?: SetlistRenderOptions & {typeName?: string},
): {types: Record<string, (props: {value: SetlistValue}) => React.JSX.Element | null>} {
  const {typeName = 'setlistBlock', ...rest} = options || {}
  return {
    types: {
      [typeName]: ({value}: {value: SetlistValue}) => <SetlistBlock value={value} options={rest} />,
    },
  }
}
