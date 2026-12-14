import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';

export const FormModal = ({ open, onClose, title, fields = [], initialValues = {}, submitLabel = 'Save', onSubmit, onValuesChange, children }) => {
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      const init = {};
      fields.forEach((f) => { init[f.name] = initialValues?.[f.name] ?? ''; });
      setValues(init);
    }
  }, [open]);

  const update = (name, val) => {
    const next = { ...values, [name]: val };
    setValues(next);
    onValuesChange?.(next, name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-0.5">
        {fields.map((f) => (
          <div key={f.name} className="space-y-1">
            {f.type === 'select' ? (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{f.label}</label>
                <select
                  value={values[f.name] ?? ''}
                  required={f.required}
                  onChange={(e) => update(f.name, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                >
                  {(f.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            ) : f.type === 'textarea' ? (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{f.label}</label>
                <textarea
                  rows={f.rows || 3}
                  value={values[f.name] ?? ''}
                  required={f.required}
                  placeholder={f.placeholder}
                  onChange={(e) => update(f.name, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                />
              </div>
            ) : (
              <Input
                label={f.label}
                type={f.type || 'text'}
                value={values[f.name] ?? ''}
                required={f.required}
                placeholder={f.placeholder}
                onChange={(e) => update(f.name, e.target.value)}
              />
            )}
          </div>
        ))}
        {children}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
};
