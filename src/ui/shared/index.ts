/* Exportaciones unificadas de la capa UI compartida (ICS · APiC / CatSalut). */
export {
  $t as IcsLogo,
  en as LanguageToggle,
  zr as AppHeader,
  Br as LegacyGuideIconButton,
  Vr as LegacyGuideDrawer,
  Hr as LegacyTierFlowBar,
  Ur as LegacySectionAccordion,
  Wr as LegacyLiveSummarySidebar,
  Ep as LegacySubAccordion,
  Hp as InlineHelpDot,
} from './BrandAndHeader';

export {
  HelpPopover,
  HelpWrapper,
  type HelpEntry,
  type HelpPopoverProps,
  type HelpWrapperProps,
} from './HelpPopover';

export {
  GuideDrawer,
  GuideIconButton,
  type BilingualText,
  type ClinicalGuideItem,
  type GuideDrawerProps,
  type GuideIconButtonProps,
} from './GuideDrawer';

export {
  ClinicalModal,
  type ClinicalModalProps,
} from './ClinicalModal';

export {
  TierBarHeader,
  TierFlowBar,
  SectionAccordion,
  SubAccordion,
  LiveSummarySidebar,
  StratifiedLayout,
  ReportViewShell,
  type TierDefinition,
  type TierBarHeaderProps,
  type TierFlowBarProps,
  type AccordionStatus,
  type SectionAccordionProps,
  type SubAccordionProps,
  type CutoffAuditItem,
  type PendingReminderItem,
  type LiveSummarySidebarProps,
  type StratifiedLayoutProps,
  type ReportViewShellProps,
} from './StratifiedShell';

export {
  ClinicalBodyChart,
  BODY_CHART_LEGEND,
  type ClinicalBodyChartVariant,
  type BodyChartSymbolKind,
  type BodyChartViewSide,
  type BodyChartPoint,
  type BodyChartStroke,
  type BodyChartLegendItem,
  type ClinicalBodyChartProps,
} from './ClinicalBodyChart';

export {
  ExpressCifFilter1D,
  calcPeg3Summary,
  formatPeg3Short,
  type ExpressCifPathology,
  type Peg3Values,
  type Peg3Summary,
  type ExpressCifFilter1DProps,
} from './ExpressCifFilter1D';

export {
  EvaSliderCard,
  type EvaSliderCardProps,
} from './EvaSliderCard';

export {
  ReportPrintBanner,
  ReportActionBar,
  ReportSectionCard,
  ReportBaremsAudit,
  ReportVerdictBanner,
  ReportKeyValueGrid,
  ReportCifBlock,
  ReportChecklistCard,
  ReportPlanSafetyCard,
  ReportEcapPreview,
  type ReportAuditVerdictState,
  type ReportAuditRow,
  type ReportThresholdRow,
  type ReportSummaryCard,
  type ReportCifItem,
  type ReportActionBarFormatOption,
  type ReportPrintBannerProps,
  type ReportActionBarProps,
  type ReportSectionIconKind,
  type ReportSectionCardProps,
  type ReportBaremsAuditProps,
  type ReportVerdictBannerProps,
  type ReportKeyValueGridProps,
  type ReportCifBlockProps,
  type ReportChecklistCardProps,
  type ReportPlanSafetyCardProps,
  type ReportEcapPreviewProps,
} from './ReportSections';

export {
  NeuroRootsTable,
  type NeuroRootMrc,
  type NeuroRootSensory,
  type NeuroRootReflex,
  type NeuroRootValue,
  type NeuroRootRowDef,
  type NeuroRootsTableProps,
} from './NeuroRootsTable';

export {
  SharedEq5dCard,
  EQ5D_DIMENSIONS,
  EQ5D_LEVELS,
  calcEq5dSummary,
  type Eq5dCanonicalKey,
  type Eq5dDimensionDef,
  type Eq5dLevelDef,
  type Eq5dSummary,
  type SharedEq5dCardProps,
} from './SharedEq5dCard';

export {
  PatientModeShell,
  type PatientModeTabDef,
  type PatientModeShellProps,
} from './PatientModeShell';

export {
  PainDetectCard,
  OptionalScalesPanel,
  EMPTY_PAINDETECT_FORM,
  type PainDetectFormState,
  type PainDetectCardProps,
  type OptionalScaleInterpretation,
  type OptionalScaleDef,
  type OptionalScalesPanelProps,
} from './OptionalScalesPanel';

export {
  SharedTrafficLight24h,
  type SharedTrafficLightInput,
  type SharedTrafficLight24hProps,
} from './SharedTrafficLight24h';

export {
  SharedPrescriber4A,
  type PrescriberSessionOption,
  type SharedPrescriber4AProps,
} from './SharedPrescriber4A';
