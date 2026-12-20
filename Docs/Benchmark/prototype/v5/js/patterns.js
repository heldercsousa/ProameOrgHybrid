// Names each built element after its catalog pattern (identity/catalog.html, data-pattern) so
// checks/catalog-checks.js can tell which pattern a screen uses. Attributes only: no look or
// behaviour change. Prototype only; the real app names patterns by using the catalog's Mud component.
// A pattern missing here is first decided and written into the catalog, then added to this map.
// The first matching row wins, so a container goes before the parts it reuses (.msel holds .check rows).
const MAP = [
  ['.qcard', 'question-card'],
  ['.tabs', 'tabs'],
  ['.switch', 'switch'],
  ['.acc', 'accordion'],
  ['.mode-opts, .opts[role=radiogroup]', 'radio-list'],
  ['.btn', 'button'],
  ['.chip', 'status-chip'],
  ['.group-note', 'group-note'],
  ['.group-err', 'group-error'],
  ['.opt-tag', 'field-label'],
  ['.help', 'field-helper'],
  ['.field:not(.photos)', 'text-field'],
  ['.adorn', 'field-icon'],
  ['.seg', 'single-choice'],
  ['.msel', 'multi-select'],
  ['.check', 'checkbox'],
  ['.tiles[data-kind="cards"]', 'choice-cards'],
  ['.note', 'alert'],
  ['.meter', 'capacity-meter'],
  ['.skel, .empty', 'load-state'],
  ['.bnav', 'bottom-nav'],
  ['.snack', 'snackbar'],
  ['.file-pick', 'pdf-upload'],
  ['.pub-top', 'top-bar'],
  ['.pub-foot', 'footer'],
  ['.sec-list', 'section-list'],
  ['.p-sticky, .ed-bar, .savebar', 'action-bar'],
  ['.mais-menu', 'more-menu'],
  ['.drawer', 'admin-drawer'],
  ['.filters', 'filter-chips'],
  ['.cat-list', 'category-list'],
  ['.moment', 'moment-card'],
  ['.item-card', 'item-card'],
  ['.jump:not(.jump--in)', 'see-all'], // .jump--in scrolls within the page: not a see-all
  ['.pg-sec', 'page-section'],
  ['.set-opt', 'color-set-picker'],
  ['.auth-card', 'login-card'],
];

function tag() {
  for (const [sel, slug] of MAP) {
    for (const n of document.querySelectorAll(sel)) if (!n.dataset.pattern) n.dataset.pattern = slug;
  }
}

tag();
// Class changes too: state patterns (group-error) appear by toggling a class.
new MutationObserver(tag).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
