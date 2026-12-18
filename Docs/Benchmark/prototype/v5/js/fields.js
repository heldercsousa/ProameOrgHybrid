// "Mostrar" / "Obrigatório" settings of the contact and collaboration forms.
// Stands in for the API's form settings. The consent checkbox is not here: it is always shown and required (LGPD).

const field = (required) => ({ show: true, required });

// The help type and "Outro / observações" are always on (at least one is required); only contact fields are configurable.
export const COLAB_FIELDS = { name: field(true), phone: field(true), email: field(false) };
export const CONTACT_FIELDS = { name: field(true), email: field(false), phone: field(false), message: field(true) };

export const NO_REPLY_WARNING = 'Sem telefone ou e-mail você não consegue responder.';

/** Complete settings from a saved (possibly partial or missing) object. A hidden field is never required. */
export function normalizeFields(saved, defaults) {
  return Object.fromEntries(Object.entries(defaults).map(([key, base]) => {
    const own = saved?.[key];
    const show = typeof own?.show === 'boolean' ? own.show : base.show;
    const required = typeof own?.required === 'boolean' ? own.required : base.required;
    return [key, { show, required: show && required }];
  }));
}

export const isRequired = (fields, key) => !!(fields?.[key]?.show && fields[key].required);

/** False when the team would have neither a phone nor an e-mail to answer. */
export const canReply = (fields) => !!(fields?.phone?.show || fields?.email?.show);
