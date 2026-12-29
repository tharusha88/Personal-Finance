import { useState } from 'react';
import { Button, Dialog, Field, FormError, SelectField } from '../components/ui';
import { apiRequest } from '../lib/api';

export function CustomerDialog({ customer, onClose, onDone }) {
  const [form, setForm] = useState({
    name: customer?.name || '',
    address_line1: customer?.address_line1 || '',
    address_line2: customer?.address_line2 || '',
    city: customer?.city || '',
    dob: customer?.dob || '',
    gender: customer?.gender || 'Male',
    total_orders: customer?.total_orders || 0,
    total_spent: customer?.total_spent || 0,
  });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm(prev => ({ ...prev, [key]: e.target.value })) });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter the customer's name.");
    setIsSaving(true);
    try {
      await apiRequest(customer ? `/api/customers/${customer.id}` : '/api/customers', {
        method: customer ? 'PUT' : 'POST',
        body: {
          ...form,
          address_line1: form.address_line1 || null,
          address_line2: form.address_line2 || null,
          city: form.city || null,
          dob: form.dob || null,
          total_orders: parseInt(form.total_orders, 10) || 0,
          total_spent: parseFloat(form.total_spent) || 0,
        },
      });
      onDone(customer ? 'Customer updated' : 'Customer added');
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <Dialog title={customer ? 'Edit customer' : 'Add customer'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" data-autofocus className="sm:col-span-2" {...bind('name')} />
        <Field label="Address line 1" placeholder="45/2, Orchid Lane" {...bind('address_line1')} />
        <Field label="Address line 2" placeholder="Peradeniya Rd" {...bind('address_line2')} />
        <Field label="City" placeholder="Kandy" {...bind('city')} />
        <SelectField label="Gender" options={['Male', 'Female', 'Other']} {...bind('gender')} />
        <Field label="Birthday (optional)" type="date" className="sm:col-span-2" {...bind('dob')} />
        <Field label="Orders so far" type="number" min="0" {...bind('total_orders')} />
        <Field label="Total spent (LKR)" type="number" min="0" step="any" {...bind('total_spent')} />
        <div className="space-y-4 sm:col-span-2">
          <FormError>{error}</FormError>
          <Button type="submit" disabled={isSaving} className="w-full">{isSaving ? 'Saving…' : customer ? 'Save changes' : 'Add customer'}</Button>
        </div>
      </form>
    </Dialog>
  );
}
