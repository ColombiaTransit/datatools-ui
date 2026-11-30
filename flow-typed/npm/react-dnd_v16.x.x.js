// React DnD 16 APIs used by the pattern stop editor.
declare module "react-dnd" {
  declare type Identifier = string | symbol;
  declare type ConnectNode = (node: ?HTMLElement) => mixed;
  declare type DragSourceMonitor = { didDrop(): boolean };

  declare type DragSpec<Item> = {
    type: Identifier,
    canDrag?: () => boolean,
    item: () => Item,
    end?: (item: ?Item, monitor: DragSourceMonitor) => void
  };

  declare type DropSpec<Item> = {
    accept: Identifier | Array<Identifier>,
    hover?: (item: Item) => void,
    drop?: (item: Item) => void
  };

  declare export function useDrag<Item>(
    spec: () => DragSpec<Item>,
    dependencies?: Array<mixed>
  ): [mixed, ConnectNode, ConnectNode];

  declare export function useDrop<Item>(
    spec: () => DropSpec<Item>,
    dependencies?: Array<mixed>
  ): [mixed, ConnectNode];

  declare export class DndProvider extends React$Component<{
    backend: mixed,
    children?: React$Node
  }> {}
}
