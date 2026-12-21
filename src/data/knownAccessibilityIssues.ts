/**
 * Accessibility violations already present in the Find Trains widget, found
 * with axe-core (WCAG 2.1 A/AA). The scan test fails only on issues NOT listed
 * here, so new problems are caught while existing ones are tracked.
 * Remove an entry once Amtrak fixes it.
 */
export const KNOWN_WIDGET_ACCESSIBILITY_ISSUES: Readonly<Record<string, string>> = {
  'aria-allowed-attr': 'critical: dropdown buttons use ARIA attributes their role does not support',
  'aria-required-children': 'critical: a tab container is missing its required tab children',
  'color-contrast': 'serious: some field labels have too little colour contrast',
  'label-content-name-mismatch':
    'serious: the travelers button announces a name that does not match its visible text',
  'nested-interactive':
    'serious: Use Points and assistance checkboxes are nested in other controls',
};
