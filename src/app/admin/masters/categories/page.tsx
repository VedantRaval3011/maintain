'use client';

import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Edit, Trash } from 'lucide-react';

// Mock Switch component if not installed yet, or I can install it.
// Let's assume I'll install it or use a checkbox for now.
function SimpleSwitch({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (c: boolean) => void }) {
    return (
        <input type="checkbox" checked={checked} onChange={(e) => onCheckedChange(e.target.checked)} className="toggle" />
    );
}

interface Category {
  _id: string;
  name: string;
  displayName: string;
  keywords: string[];
  active: boolean;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Category>>({ active: true, keywords: [] });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    setIsDialogOpen(false);
    fetchCategories();
    setFormData({ active: true, keywords: [] });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Add Category</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Category</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Name (Internal)</Label>
                <Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Display Name</Label>
                <Input value={formData.displayName || ''} onChange={(e) => setFormData({ ...formData, displayName: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Keywords (comma separated)</Label>
                <Input 
                    value={formData.keywords?.join(', ') || ''} 
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value.split(',').map(k => k.trim()) })} 
                />
              </div>
              <div className="flex items-center gap-2">
                <Label>Active</Label>
                <SimpleSwitch checked={formData.active || false} onCheckedChange={(c) => setFormData({ ...formData, active: c })} />
              </div>
              <Button type="submit" className="w-full">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Display Name</TableHead>
              <TableHead>Keywords</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat._id}>
                <TableCell>{cat.name}</TableCell>
                <TableCell>{cat.displayName}</TableCell>
                <TableCell>{cat.keywords.join(', ')}</TableCell>
                <TableCell>{cat.active ? 'Active' : 'Inactive'}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon"><Edit size={16} /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
