'use client';
import { FC, PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';
import { useSelectValueElementContext } from '../../contexts';

export const SelectOptionPortal: FC<PropsWithChildren> = ({ children }) => {
  const { valueElement } = useSelectValueElementContext()
  if (!valueElement) return null

  return createPortal(children, valueElement)
}
