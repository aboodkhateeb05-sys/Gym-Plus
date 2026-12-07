import { useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../store/AuthContext';
import { useData } from '../store/DataContext';
import { useUi } from '../store/UiContext';
import { Button, Field, Input, Modal, PageHeader, Select, Table, Td, Th } from '../components/ui';
import type { UserEntity } from '../types';

export default function Employees() {
  const { db, run, saving } = useData();
  const { user } = useAuth();
  const { toast } = useUi();
  const { t } = useI18n();
  const [editing, setEditing] = useState<UserEntity | 'new' | null>(null);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('emp_title')}
        subtitle={t('emp_sub')}
        actions={<Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} />{t('add_emp')}</Button>}
      />
      <Table>
        <thead>
          <tr>
            <Th>{t('id')}</Th><Th>{t('full_name')}</Th><Th>{t('username_col')}</Th><Th>{t('role')}</Th><Th>{t('actions')}</Th>
          </tr>
        </thead>
        <tbody>
          {db.users.map((u) => (
            <tr key={u.id_user} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <Td className="font-mono text-xs">{u.id_user}</Td>
              <Td className="font-semibold">{u.name_full}</Td>
              <Td className="font-mono text-xs">{u.username}</Td>
              <Td>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.role === 'Admin' ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'}`}>
                  {u.role === 'Admin' ? t('admin') : t('receptionist')}
                </span>
              </Td>
              <Td><Button size="sm" onClick={() => setEditing(u)}><Pencil size={14} />{t('edit')}</Button> {u.id_user !== user?.id_user && <Button size="sm" variant="danger" disabled={saving} onClick={async () => {
                if (!window.confirm(t('confirm_delete'))) return;
                const result = await run('users/' + u.id_user, 'DELETE');
                if (!result.ok) toast('error', t(result.error));
                else toast('success', t('deleted'));
              }}>{t('delete_record')}</Button>}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {editing && <EmployeeForm key={editing === 'new' ? 'new' : editing.id_user} initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function EmployeeForm({ initial, onClose }: { initial: UserEntity | null; onClose: () => void }) {
  const { run, saving } = useData();
  const { t } = useI18n();
  const { toast } = useUi();
  const [name, setName] = useState(initial?.name_full ?? '');
  const [username, setUsername] = useState(initial?.username ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserEntity['role']>(initial?.role ?? 'User');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const fields = { name_full: name, username, role, ...(!initial || password ? { password } : {}) };
    const r = await run(initial ? 'users/' + initial.id_user : 'users', initial ? 'PATCH' : 'POST', fields);
    if (r.ok) { toast('success', t('saved')); onClose(); } else setError(t(r.error));
  };

  return (
    <Modal open title={initial ? t('edit_emp') : t('add_emp')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('full_name')}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('username_col')}><Input dir="ltr" value={username} onChange={(e) => setUsername(e.target.value)} /></Field>
          <Field label={t('password_col')}><Input type="password" autoComplete="new-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('role')}>
            <Select value={role} onChange={(e) => setRole(e.target.value as UserEntity['role'])}>
              <option value="User">{t('receptionist')}</option>
              <option value="Admin">{t('admin')}</option>
            </Select>
          </Field>
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>{t('cancel')}</Button>
          <Button type="submit" disabled={saving} variant="primary">{t('save')}</Button>
        </div>
      </form>
    </Modal>
  );
}
