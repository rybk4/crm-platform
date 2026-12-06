# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Inferred from the implemented workflows: staff and managers at appointment and service businesses who maintain clients, specialists, services, schedules, and business records. Specific role permissions and business positioning are not established by this visual brief.

## Product Purpose

An internal CRM connecting appointment scheduling with client and service records, operational reporting, and organization settings. The present brief changes the visual system across the existing CRM while preserving its supported functionality and real data.

## Operating Context

The frontend is an existing React/TypeScript application in `crm/`, backed by Django/DRF in `backend/`. The application supports Russian, English, and Kazakh. It has organization and branch context and sign-in for existing active users. Demo data is an optional development mode; it is not a substitute for the real API in normal use.

## Capabilities and Constraints

- Primary sidebar navigation: overview, appointment journal, clients, team (specialists), and services. Analytics, finance, loyalty, and campaigns are grouped under the expandable Business tools section.
- One account menu in the sidebar footer contains branch switching, organization settings, interface language, help/learning, subscription information when available, and sign-out. Secondary panels stay one level deep.
- Preserve existing backend integration, actual records, form validation, supported fields, and actions. A visual reference does not authorize replacing application data or deleting capabilities to match a screenshot.
- Client creation retains additional measurement and discount fields in its expandable advanced section.
- Analytics includes an overview based on actual summary data and a retained detailed-report tab. Counts and chart proportions reflect the current data and may differ from the reference.
- Established workflows also include organization/branch settings, appointments, deals/payments, campaigns, and loyalty. Do not infer new capabilities or claims from decorative reference content.

## Brand Commitments

The user made the running Ana Partners application at `localhost:5188` the binding visual reference for the entire CRM. That application remains read-only. A subsequent explicit user request authorizes redesigning the sidebar and its information architecture for clarity and usability; the rest of the CRM retains the reference system. The local implementation uses copied identity/icon assets at `crm/src/assets/ana-partners.svg` and `crm/src/assets/icons/ana/`; future visual work should follow the documented shared system in `DESIGN.md`.

## Evidence on Hand

- Repository overview: `README.md`; frontend configuration: `crm/package.json`.
- Navigation: `crm/src/modules/shell/navigation.ts` and shell components.
- Current visual tokens and common controls: `crm/src/ui/theme/appTheme.ts`, `crm/src/ui/UiProvider.tsx`, `crm/src/ui/controls.css`.
- Translations and feature code in `crm/src/lib/i18n/` and `crm/src/modules/` establish the implemented product scope.
- Reference and implementation captures were inspected in `/tmp/ana-visual-reference/` and `/tmp/crm-visual-review/` during this change. These temporary captures are review evidence, not a permanent asset dependency or proof of exact fidelity.

## Product Principles

- Preserve working operational flows and real business information through visual changes.
- Reuse one coherent visual system across primary and retained CRM modules.
- Keep the main daily tasks easy to find while retaining secondary modules.
- Preserve all three supported languages and meaningful record, loading, empty, and error states.
