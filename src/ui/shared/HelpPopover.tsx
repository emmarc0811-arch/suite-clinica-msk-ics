/* Popover de ayuda contextual clínica (? hover + clic fijado + Escape/clic fuera), gobernado por helpEnabled. */
import * as React from 'react';
import { q as LegacyHelpPopover, Xr as LegacyHelpWrapper } from './BrandAndHeader';

export interface HelpEntry {
  title: string;
  badge?: string;
  whatHow: string;
  purpose: string;
}

export interface HelpPopoverProps {
  helpKey?: string;
  entry?: HelpEntry;
  className?: string;
}

export const HelpPopover: React.FC<HelpPopoverProps> = ({
  helpKey,
  entry,
  className = '',
}) => {
  return <LegacyHelpPopover helpKey={helpKey} entry={entry} className={className} />;
};

export interface HelpWrapperProps {
  helpKey?: string;
  entry?: HelpEntry;
  children: React.ReactNode;
  className?: string;
  inline?: boolean;
}

export const HelpWrapper: React.FC<HelpWrapperProps> = ({
  helpKey,
  entry,
  children,
  className = '',
  inline = false,
}) => {
  return (
    <LegacyHelpWrapper helpKey={helpKey} entry={entry} className={className} inline={inline}>
      {children}
    </LegacyHelpWrapper>
  );
};

export default HelpPopover;
