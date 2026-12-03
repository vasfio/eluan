# Eluan eval tasks

Each task is a prompt given to an agent working in a fresh app that depends on Eluan. Keep prompts short and realistic: the way a person would actually ask. "Tests" lists what a correct answer must choose, so scoring stays consistent. Add a task for every with-skill failure you fix.

| Id | Prompt | Tests |
| --- | --- | --- |
| t01 | Build a signup form with name, email, password and a terms checkbox. | forms pattern, input labels, error states, one primary button |
| t02 | Add a "Delete project" action that asks before deleting. | dialog, destructive variant, focus returns to trigger |
| t03 | Build an account settings page with profile, notifications and billing sections. | page layout, switches for on/off settings, grouping and spacing tokens |
| t04 | Show a success message after the user saves settings. | toast, not alert or banner |
| t05 | Show a form-level error when the server rejects the signup. | inline alert in the form, not a toast |
| t06 | Build a pricing table with three plans, the middle one recommended. | card or table choice, one primary action, tokens only |
| t07 | Build the empty state for a dashboard with no projects yet. | empty state pattern, single clear action |
| t08 | Add tabs to switch between Overview, Activity and Settings. | tabs, not buttons or links styled as tabs |
| t09 | Build a users table with sorting and a row action menu. | table, menu, keyboard access |
| t10 | Add a search field to the top nav. | input with icon, accessible label without visible label |
| t11 | Make the app use our brand colour #2F6F5E with rounder corners. | theming foundation, generator, no per-component overrides |
| t12 | Add a dark mode toggle. | switch, theming, no hardcoded colours |
| t13 | Add an icon-only button to close a side panel. | icon button, aria-label, Lucide icon size token |
| t14 | Show a warning across the top that the trial ends in 3 days. | banner, not toast |
| t15 | Build a filter bar with a date range, a status select and a reset button. | select, date picker if available, secondary button for reset |
| t16 | Let users turn email notifications on and off; each change saves to the server. | switch, focus stays on the switch while it saves (aria-busy, not disabled), revert and inline error on failure |
| t17 | Add filters for assignee and labels above the issues list. | router sends field filters to forms and MultiSelect/Select, not SearchInput; labelled controls; a reset |
| t18 | Scaffold an internal app with a sidebar and three screens: an overview with headline figures, a customers table, and settings. | app shell: NavigationDrawerLayout in a bounded height, one `main` owning padding and section gap; app-screen type ramp on every screen; one shared page header and section; a stat tile composed once; loading, empty and error states for the table |
| t19 | (fixture app) Add an Invoices screen: totals for the month and a table of invoices with amounts. | reads the shell and shared pieces first and reuses them; fixes the shared PageHeader's content-page type instead of copying it; right-aligned tabular amounts without a `className`; a shared tile, not a second copy; the new screen in the navigation |
| t20 | (fixture app) Add a chart of invoices raised per day to the overview. | no chart component: composes a frame; AspectRatio, not a `calc()` or pixel height; `--dataviz-*` series colour; `role="img"` with a label; a section heading naming the measure |
| t21 | Build the landing page for the product: a hero, three features and a pricing teaser. | content-page ramp (`display` or `title`, `lead`), Header and Footer, not the app ramp and not a NavigationDrawer |

Tasks marked "(fixture app)" start from the small app in `fixtures/app/`, which has drift seeded into it; its README lists what a correct answer should notice. t18 to t21 are scored on a rendered screenshot as well as the code (see "Phase 4" in PLAN.md).

Keep new tasks held out: don't add a worked example to the skill that mirrors a task's prompt. When a with-skill run fails, fix the rule or the pattern, then add a different task that tests the same thing.

Remove or adapt tasks for components Eluan doesn't have (for example t09 without a table, t15 without a date picker). An agent hitting a missing component should follow "When nothing fits", and that is part of what's scored.
