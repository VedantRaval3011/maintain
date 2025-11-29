'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, MessageSquare, MapPin, Tag, User } from 'lucide-react';

interface Ticket {
  _id: string;
  ticketId: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  categoryId: { name: string; displayName: string };
  locationId: { name: string };
  agencyId?: { name: string };
  createdBySlackId: string;
  createdAt: string;
  updatedAt: string;
}

export default function TicketDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchTicket(params.id as string);
    }
  }, [params.id]);

  const fetchTicket = async (id: string) => {
    try {
      // We need a single ticket endpoint. 
      // Currently /api/tickets returns all. 
      // We should update /api/tickets to handle query param or create /api/tickets/[id]
      // For now, let's assume we can filter client side or add the endpoint.
      // Let's add the endpoint logic in the next step.
      const res = await fetch(`/api/tickets/${id}`);
      if (res.ok) {
          const data = await res.json();
          setTicket(data);
          setStatus(data.status);
      }
    } catch (error) {
      console.error('Failed to fetch ticket', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/tickets/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
        // Ideally show toast
      }
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!ticket) return <div>Ticket not found</div>;

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()} className="gap-2">
        <ArrowLeft size={16} /> Back to Tickets
      </Button>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{ticket.ticketId}</h1>
          <p className="text-gray-500">Created on {new Date(ticket.createdAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={status} onValueChange={updateStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="OPEN">Open</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">{ticket.description}</p>
            </CardContent>
          </Card>
          
          {/* Activity Log / Comments could go here */}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  <Tag size={16} /> Category
                </div>
                <span className="font-medium">{ticket.categoryId?.displayName || ticket.categoryId?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  <MapPin size={16} /> Location
                </div>
                <span className="font-medium">{ticket.locationId?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  <User size={16} /> Agency
                </div>
                <span className="font-medium">{ticket.agencyId?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  Priority
                </div>
                <Badge variant={ticket.priority === 'HIGH' ? 'destructive' : 'default'}>
                  {ticket.priority}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
