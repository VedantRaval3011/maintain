import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import WorkflowRule from '@/models/WorkflowRule';

export async function GET(req: NextRequest) {
  await connectToDatabase();
  try {
    const rules = await WorkflowRule.find({}).populate('categoryId');
    return NextResponse.json(rules);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch workflow rules' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await connectToDatabase();
  try {
    const body = await req.json();
    const rule = await WorkflowRule.create(body);
    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create workflow rule' }, { status: 500 });
  }
}
