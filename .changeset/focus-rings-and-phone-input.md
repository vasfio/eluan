---
"@eluan/core": patch
---

Keyboard focus rings that never showed, and a flat country select in PhoneInput.

- **Focus rings now show.** StyleX emits `:focus` after `:focus-visible` at the same specificity, so a `":focus": { outlineStyle: "none" }` reset hid the ring on keyboard focus. Removed from Badge (root and remove button), Banner dismiss, Footer social links, Header nav links, Media controls, NavigationDrawer items, NavigationMenu triggers and links, RadioGroup items, Select trigger, Sheet close and Stepper steps. TreeView keeps its ring and moves its outline reset into `:focus-visible`. A test guards against the reset coming back.
- **Rings added where there were none** (the browser's default ring, or nothing): AccordionTrigger, BreadcrumbLink, clickable Card, CodeBlock language and copy buttons, FileInput's Choose button, dropzone and remove buttons, the password reveal button in Input, Menubar triggers, toast action, cancel and close buttons, and RichText, which now rings the whole field (border and `--elevation-focus` halo) while the editor has focus. All use `--interactive-border-focus` (1px outline, 1px offset) or the field halo.
- **Calendar's month and year selects** keep the trigger's focus outline; `calendarCaption` no longer removes it.
- **FileInput's hidden native input** is out of the Tab order; the Choose button or dropzone is the Tab stop.
- **PhoneInput's country select is flat.** SelectTrigger `variant="countryCode"` is no longer a raised control: it takes the field's fill, border and inner shade, squared at the end, so the dial code and the number read as one field with a hairline between them. Focus rings it as a field. The default Select trigger is unchanged.
