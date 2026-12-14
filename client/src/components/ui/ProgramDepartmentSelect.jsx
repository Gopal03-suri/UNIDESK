import { useEffect, useState } from 'react';
import { getDepartmentsByProgramApi } from '../../features/auth/authApi';

export const PROGRAMS = ['BTech', 'MTech', 'MCA', 'BCA', 'BBA', 'MBA', 'Diploma'];

const selectCls =
  'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:opacity-50';

export const ProgramDepartmentSelect = ({
  program,
  departmentId,
  onProgramChange,
  onDepartmentChange,
  programError,
  departmentError,
  required = false,
}) => {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!program) {
      setDepts([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getDepartmentsByProgramApi(program)
      .then((list) => {
        if (!cancelled) setDepts(list);
      })
      .catch(() => {
        if (!cancelled) setDepts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [program]);

  return (
    <div className="grid sm:grid-cols-2 gap-3.5">
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Program</label>
        <select
          value={program}
          required={required}
          onChange={(e) => {
            onProgramChange(e.target.value);
            onDepartmentChange('');
          }}
          className={selectCls}
        >
          <option value="">Select program...</option>
          {PROGRAMS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        {programError && <p className="text-xs text-red-500">{programError}</p>}
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Department</label>
        <select
          value={departmentId}
          required={required}
          disabled={!program || loading}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className={selectCls}
        >
          <option value="">{loading ? 'Loading...' : 'Select department...'}</option>
          {depts.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
        {departmentError && <p className="text-xs text-red-500">{departmentError}</p>}
      </div>
    </div>
  );
};
