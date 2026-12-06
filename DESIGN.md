---
name: Ana Partners CRM
description: A restrained operational workspace following the approved Ana Partners reference.
colors:
  primary: "#4285F4"
  primary-soft: "#EAF2FF"
  primary-border: "#A1C2FA"
  accent: "#3C7A6B"
  info: "#AF79FF"
  info-soft: "#F6EFFF"
  info-border: "#D6BBFF"
  success: "#72AC3C"
  success-soft: "#F1F8EB"
  success-border: "#B9D69E"
  warning: "#FBBC05"
  warning-soft: "#FFF8DF"
  warning-border: "#FDDE82"
  danger: "#EA4335"
  danger-soft: "#FFF1F0"
  danger-border: "#F5A19A"
  background: "#F2F2F7"
  surface: "#FFFFFF"
  border: "#D5D5D9"
  muted: "#8A8A8A"
  text: "#000000"
  sidebar-text: "#24334B"
  sidebar-muted: "#5F6C80"
  sidebar-border: "#E8EDF4"
  sidebar-active-text: "#1D4ED8"
typography:
  title:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "22px"
    letterSpacing: "0"
  body:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "1.5"
  control:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: "24px"
  breadcrumb:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "21px"
rounded:
  badge: "8px"
  avatar: "10px"
  visit: "12px"
  control: "16px"
  surface: "24px"
  pill: "999px"
spacing:
  space-2: "8px"
  space-4: "16px"
  space-5: "24px"
  page-top: "36px"
  page-inline: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "52px"
  button-quiet:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "52px"
  button-client-save:
    backgroundColor: "{colors.info}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    height: "52px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "14px 16px"
    height: "52px"
  list-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
    padding: "16px"
  navigation-item:
    textColor: "{colors.sidebar-active-text}"
    backgroundColor: "{colors.primary-soft}"
    padding: "10px 12px"
    height: "44px"
  service-chip:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.avatar}"
    padding: "10px"
  floating-drawer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
    width: "400px"
---

# Design System: Ana Partners CRM

## Overview

**Creative North Star: "Ana Partners reference"**

The approved Ana Partners application is the visual authority. This document records the implemented shared system, rather than claiming exact screenshot fidelity. Its character is quiet and functional: white rounded work surfaces on a pale gray canvas, black operational text, compact headings, and blue actions. Purple identifies client-related accents and the client save action; semantic colors retain their meaning across modules.

**Key Characteristics:**

- Rounded white surfaces with fine borders and minimal resting shadows.
- One local Inter family for navigation, records, forms, and headings.
- Consistent controls, list cards, and floating editing panels across the CRM.
- Actual record content and full supported workflows take precedence over matching reference sample data.

## Colors

### Primary

The clear blue primary marks ordinary actions, current navigation, input focus, and selected pagination. Its soft and border companions support hover and disabled states.

### Secondary

The muted green accent appears in service and organization avatars. The lavender info color appears in client avatars, client-related status treatments, the client save action, and the drawer scrim. Neither replaces the semantic palette.

### Tertiary

Success green, warning yellow, and danger red carry record and appointment states. Each has a soft fill and border companion. Preserve the existing status-to-tone mapping; do not recolor a state for decoration.

### Neutral

The pale gray background also fills controls and quiet chips. White surfaces contain the working area, navigation, cards, and floating panels. Fine neutral borders separate cards and sections. Black is the default text color; muted gray supports breadcrumbs and secondary details.

**The Shared Source Rule.** Read the active palette from `appTheme.ts` and its `UiProvider` variables. Root CSS contains fallback values; they are not the active authenticated workspace palette. Status colors are defined separately in `src/index.css`.

## Typography

Use the local Inter files in `crm/src/ui/fonts.css`, with Arial and sans-serif fallback. Regular, medium, and semibold files are supplied (400/500/600). Some retained shared components request intermediate weights; these are implementation exceptions, not additional installed font faces.

- **Title:** the compact title role heads the workspace and floating drawers.
- **Body:** regular operational labels and record text; dense card identities may use a shorter line height.
- **Control:** action labels use medium weight; field values use the same size with regular weight.
- **Breadcrumb:** muted context above the main heading.

Preserve sentence case and actual translations. Long names and translated labels must wrap or truncate according to the component, without obscuring access to the underlying record.

## Layout

The desktop shell reserves a sidebar track (310px), containing a white sidebar (300px) inset from the left and top (10px). The workspace has vertical inset (10px) and horizontal gutter (16px). Its white main surface uses the surface radius and desktop padding (36px top, 40px inline, 26px bottom).

Primary client, specialist, and service lists use two equal columns with the shared spacing rhythm. Cards have internal padding (16px); generic shared cards retain their own padding (18px 20px 20px). Toolbars may wrap at intermediate widths. The journal remains a scrollable time/specialist board; do not force it into a record-card layout.

At the shell breakpoint (860px), navigation becomes an overlay sidebar and the workspace uses inset (10px), with main padding (72px 20px 24px). At the narrow breakpoint (480px), main padding becomes (68px 16px 24px). Client/service lists become one column at (720px), specialists at (680px). Page header actions stack at (680px). The implemented minimum document width is (320px). Analytics panels stack according to their own layout; detailed-report KPIs use three columns on desktop and two at (680px). The overview legend uses three compact columns at the narrowest breakpoint; its revenue labels use a single wrapping column. Keep legends and segmented controls able to wrap.

Floating right drawers are inset (8px) on each edge, with maximum width `calc(100dvw - 16px)` and height `calc(100dvh - 16px)`. Header and footer remain visible while the body scrolls. Multi-column forms collapse inside this panel.

## Elevation & Depth

The main visual separation comes from the pale canvas, white surfaces, fine borders, and spacing. List cards and primary buttons have no resting shadow. Small popovers may use a structural shadow: action menus use `0 12px 32px color-mix(in srgb, var(--app-text) 14%, transparent)`.

Floating panels use a lavender scrim at 20% opacity and backdrop blur (4px). This treatment belongs to drawers; the mobile navigation backdrop uses black at 28% opacity. The theme wrapper transitions text and background color over (180ms ease); there is no established decorative motion grammar.

## Shapes

Large white containers, list cards, and floating drawers share generous surface corners. Inputs and action buttons share the smaller control corners. Avatars and service chips use compact soft corners; visit indicators use outlined rounded shapes. Generic status pills retain their fully rounded silhouette. Borders on list cards are fine (1px); controls are filled gray with a transparent outline at rest.

## Components

### Buttons

Ordinary contained actions are blue with white text; quiet actions use gray fill and blue text. Buttons have minimum height (52px), medium text, no uppercase transformation, and no elevation. The client-form save action is purple. Danger actions retain danger text on pale gray and a danger-soft hover fill. Disabled primary buttons use the primary-border fill. Quiet buttons hover to primary-soft; Material UI supplies contained interaction states.

### Inputs / Fields

Gray filled outlined controls share the control geometry and minimum height. Outlines become primary-border on hover and blue on focus (1px). Labeled fields reserve vertical space for the shrunken label; unlabeled fields use the input padding token. Retain MUI semantics, validation, disabled behavior, and existing labels rather than building visual-only replacements.

### Cards / Containers

List cards are white, finely bordered, and shadowless. Identities pair a compact avatar (32px square) with a name and muted secondary information. Actions remain at the trailing edge; client/service associations appear as gray chips and visit history as tone-colored outlines. Preserve overflow treatment and record actions.

### Chips

Service chips use pale fill and regular body text. Client badges are compact solid tone-colored labels; visit chips are outlined in their state tone. Shared status pills use semantic soft fill, semantic border, and matching text. These variants serve different information and are not interchangeable.

### Navigation

The sidebar is an explicitly approved refinement of the reference. Keep five everyday destinations directly visible: Overview, Appointment journal, Clients, Team, Services. Analytics, Finance, Loyalty, and Campaigns belong to the expandable Business tools group. Direct entry into a business route opens its group. The collapsed sidebar shows all destinations as named, titled icons.

Use one 20px outline icon family, 44px rows, 12px label gaps and rounded 12px active/hover surfaces. Active rows use the blue-soft background and the higher-contrast sidebar-active-text token; inactive labels use sidebar-muted. The earlier 4px leading marker is superseded within this surface. Keep visible keyboard focus and honor reduced-motion preferences.

Show organization/branch context once below the brand. One named account trigger in the footer replaces the duplicated user/organization/logout blocks. Its anchored, focus-managed popup offers branch switching, organization settings, language, help/learning, subscription state when present, and sign-out. Branch/language/help panels use one level with a back action. Load branch data only when its panel opens; show loading, saving, retry and empty states. Failed updates keep the panel available. Escape/outside dismissal restores focus to the account trigger.

On mobile use the shared left NavigationDrawer with a modal backdrop, focus containment, Escape dismissal and focus restoration. Keep its footer accessible while the navigation list scrolls; close both the popup and drawer after choosing a route. Sidebar-local colors improve text contrast without recoloring the remaining CRM.

### Floating editing panels

Use the shared floating drawer, a compact heading, scrollable form body, and footer actions. The footer buttons flex to available width and wrap when needed. Client creation keeps its compact primary fields and expandable advanced fields. Detail views and additional CRM modules must retain their actual tabs, forms, and supported actions while inheriting the shared visual language.

## Do's and Don'ts

### Do:

- **Do** use the active shared theme, local Inter, shared controls, and copied Ana assets.
- **Do** preserve real records, supported fields, actions, translations, and semantic status meanings.
- **Do** reuse rounded white surfaces and fine borders across retained CRM modules.
- **Do** preserve responsive wrapping, drawer scrolling, and keyboard-accessible controls.

### Don't:

- **Don't** edit the running reference application or make it an application dependency.
- **Don't** replace real analytics values or records with reference sample content.
- **Don't** remove fields, secondary modules, or working actions to match a static capture.
- **Don't** treat fallback root colors or a one-off module style as the shared visual authority.
