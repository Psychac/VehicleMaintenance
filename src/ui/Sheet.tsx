import { createContext, useContext, useRef, type ReactNode } from 'react';
import { IconClose } from '../components/icons';
import { IconButton } from './Button';
import { loadMotion, useMotionParts } from './motionLoader';
import type { SheetProps } from './SheetImpl';

export type { SheetProps };

export interface SheetApi {
  titleId: string;
  /** Closes, or asks first when there is unsaved input. */
  requestClose: () => void;
  /** Unsaved input: dismissal asks "Discard changes?" instead of closing silently (S7). */
  setDirty: (form: string, dirty: boolean) => void;
}

export const SheetContext = createContext<SheetApi>({ titleId: '', requestClose: () => {}, setDirty: () => {} });
export const useSheet = () => useContext(SheetContext);

/**
 * Bottom sheet on phones, centred dialog from tablet width (see SheetImpl). The implementation and its
 * animation code live in the lazily loaded motion chunk; opening a sheet requests it immediately, and
 * it is normally already there (prefetched after first paint).
 */
export function Sheet(props: SheetProps) {
  const parts = useMotionParts();
  // Mount on first open only: a closed sheet that has never been shown costs nothing, which keeps
  // screens quick to appear. After that it stays mounted for its exit.
  const everOpened = useRef(false);
  if (props.open) {
    everOpened.current = true;
    void loadMotion();
  }
  if (!everOpened.current || !parts) return null;
  return <parts.SheetImpl {...props} />;
}

/** Top of a sheet: a title (or any control) and Close. Dragging it down dismisses the sheet. */
export function SheetHead({ title, children }: { title?: string; children?: ReactNode }) {
  const { titleId, requestClose } = useSheet();
  return (
    <header className="ui-sheet-header" data-drag-handle>
      <div className="ui-sheet-lead">
        {title && (
          <h2 className="ui-sheet-title" id={titleId}>
            {title}
          </h2>
        )}
        {children}
      </div>
      <IconButton label="Close" icon={<IconClose size={20} />} onClick={requestClose} />
    </header>
  );
}

/** The scrolling part. Its last few pixels fade so it is clear when there is more below. */
export function SheetBody({ children }: { children: ReactNode }) {
  return <div className="ui-sheet-body">{children}</div>;
}

/** Pinned under the scrolling part: the form's one main button. */
export function SheetFoot({ children }: { children: ReactNode }) {
  return <div className="ui-sheet-foot">{children}</div>;
}
