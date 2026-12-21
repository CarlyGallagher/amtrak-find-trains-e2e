/** An accessibility rule the widget already fails, and on how many elements. */
export interface KnownAccessibilityIssue {
  /** Number of elements axe flags for this rule. */
  readonly elements: number;
  readonly summary: string;
}

/**
 * Accessibility violations already present in the Find Trains widget, found
 * with axe-core (WCAG 2.1 A/AA), keyed by axe rule id. The scan test fails if a
 * rule appears on more elements than listed (a new problem) or on fewer (fixed:
 * update this list).
 */
export const KNOWN_WIDGET_ACCESSIBILITY_ISSUES: Readonly<Record<string, KnownAccessibilityIssue>> =
  {
    'aria-allowed-attr': {
      elements: 5,
      summary: 'critical: dropdown buttons use ARIA attributes their role does not support',
    },
    'aria-required-children': {
      elements: 1,
      summary: 'critical: a tab container is missing its required tab children',
    },
    'color-contrast': {
      elements: 4,
      summary: 'serious: field labels have too little colour contrast',
    },
    'label-content-name-mismatch': {
      elements: 1,
      summary:
        'serious: the travelers button announces a name that does not match its visible text',
    },
    'nested-interactive': {
      elements: 2,
      summary: 'serious: Use Points and assistance checkboxes are nested in other controls',
    },
  };
