import type { ComponentType } from 'react';
import type { PageKey } from '../nav';
import type { PageProps } from './_shared';
import Dashboard from './Dashboard';
import Capa from './Capa';
import Check from './Check';
import Legal from './Legal';
import { ContextIssues, Parties } from './Context';
import { Departments, Processes } from './Org';
import { Aspects, Lca, Objectives, Risks } from './Planning';
import { Controls, Documents, Emergency, Providers } from './Operation';
import { Calibration, Monitoring } from './Measure';
import { InternalAudit, ManagementReview } from './AuditReview';

export const PAGES: Record<PageKey, ComponentType<PageProps>> = {
  dash: Dashboard,
  context: ContextIssues,
  party: Parties,
  dept: Departments,
  proc: Processes,
  aspects: Aspects,
  legal: Legal,
  risk: Risks,
  obj: Objectives,
  lca: Lca,
  control: Controls,
  docs: Documents,
  check: Check,
  emerg: Emergency,
  supp: Providers,
  mon: Monitoring,
  cal: Calibration,
  audit: InternalAudit,
  capa: Capa,
  review: ManagementReview,
};
