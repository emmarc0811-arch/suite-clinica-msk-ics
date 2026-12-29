/* Cajón lateral derecho genérico de Guías Clínicas y Esquemas Visuales SVG (con buscador, chips por categoría, toggle CA/ES, Pausar/Reproducir y Escape). */
import * as React from 'react';
import { Br as LegacyGuideIconButton, Vr as LegacyGuideDrawer } from './BrandAndHeader';

export interface BilingualText {
  ca: string;
  es: string;
}

export interface ClinicalGuideItem {
  id: string;
  category: BilingualText;
  title: BilingualText;
  howTo: BilingualText;
  positiveVsFalse: BilingualText;
  cutoffs: BilingualText;
  clinicalImpact: BilingualText;
  visual?: {
    svg: string;
    svgCa?: string;
    svgEs?: string;
    caption: BilingualText;
  };
}

export interface GuideDrawerProps {
  open: boolean;
  onClose: () => void;
  guides: ClinicalGuideItem[];
  initialGuideId?: string | null;
  regionLabel?: string;
}

export const GuideDrawer: React.FC<GuideDrawerProps> = ({
  open,
  onClose,
  guides,
  initialGuideId,
  regionLabel,
}) => {
  return (
    <LegacyGuideDrawer
      open={open}
      onClose={onClose}
      guides={guides}
      initialGuideId={initialGuideId ?? undefined}
      regionLabel={regionLabel}
    />
  );
};

export interface GuideIconButtonProps {
  guideId: string;
  onOpenGuide: (guideId: string) => void;
  label?: string;
  title?: string;
}

export const GuideIconButton: React.FC<GuideIconButtonProps> = ({
  guideId,
  onOpenGuide,
  label,
  title,
}) => {
  return (
    <LegacyGuideIconButton
      guideId={guideId}
      onOpenGuide={onOpenGuide}
      label={label}
      title={title}
    />
  );
};

export default GuideDrawer;
