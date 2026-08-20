'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';

import { useHud } from '@/components/hud/hud-context';

import { markCommandBarReady } from './command-bar-ready';

export interface CommandBarMountProps {
  bootStorageKey: string;
}

/**
 * Loads cmdk only after the operator asks for the command bar.
 *
 * The import is not cancelled when `commandOpen` flips: a second ⌘K before
 * the chunk arrives used to discard the load and leave the bar gone. Only
 * unmount abandons the in-flight import.
 */
export function CommandBarMount({ bootStorageKey }: CommandBarMountProps) {
  const { commandOpen } = useHud();
  const [CommandBar, setCommandBar] = useState<ComponentType<{
    bootStorageKey: string;
  }> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!commandOpen) return;

    void import(/* webpackPrefetch: false */ './CommandBar').then((module) => {
      if (!mountedRef.current) return;
      markCommandBarReady();
      setCommandBar(() => module.CommandBar);
    });
  }, [commandOpen]);

  if (CommandBar === null) return null;
  return <CommandBar bootStorageKey={bootStorageKey} />;
}
